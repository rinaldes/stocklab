import type * as Party from 'partykit/server'

// Host-authoritative relay for BULLRUN.
//
// This server owns *no* game logic. The room host runs the real game engine
// (composables/useGame.ts) in their browser and is the single source of truth.
// This server only:
//   - tracks who is in the room (presence) and assigns stable seats,
//   - elects a host (first to join; re-elected if the host drops),
//   - caches the latest GameState snapshot so joiners/reconnects render instantly,
//   - forwards player "intents" to the host and broadcasts host state to everyone.
//
// A seat == a player.id in the engine. The host builds the players array in seat
// order (humans first, bots appended), so a human in seat N controls player.id N.

const MAX_SEATS = 5

interface Member {
  clientId: string // persistent id from the browser (localStorage), survives reconnects
  name: string
  seat: number
  connId: string | null // current live connection, null while offline
  online: boolean
}

// Messages are JSON. `t` is the discriminator.
type ClientMsg =
  | { t: 'join'; clientId: string; name: string }
  | { t: 'rename'; name: string }
  | { t: 'start'; order?: string[] } // host only: signals lobby -> in-game, with final play order
  | { t: 'reset' } // host only: back to lobby
  | { t: 'state'; state: unknown } // host only: authoritative snapshot
  | { t: 'intent'; action: string; args: unknown[] } // non-host: a move to relay to host

export default class GameServer implements Party.Server {
  members = new Map<string, Member>() // keyed by clientId
  hostClientId: string | null = null
  snapshot: unknown = null
  started = false

  constructor(readonly room: Party.Room) {}

  // Map a live connection id back to the clientId that owns it.
  private clientIdForConn(connId: string): string | null {
    for (const m of this.members.values()) {
      if (m.connId === connId) return m.clientId
    }
    return null
  }

  private lowestFreeSeat(): number {
    const taken = new Set([...this.members.values()].map((m) => m.seat))
    for (let s = 0; s < MAX_SEATS; s++) if (!taken.has(s)) return s
    return -1
  }

  private orderedMembers(): Member[] {
    return [...this.members.values()].sort((a, b) => a.seat - b.seat)
  }

  private hostConn(): Party.Connection | null {
    if (!this.hostClientId) return null
    const host = this.members.get(this.hostClientId)
    if (!host || !host.connId) return null
    return this.room.getConnection(host.connId) ?? null
  }

  private broadcastLobby() {
    const payload = JSON.stringify({
      t: 'lobby',
      started: this.started,
      hostClientId: this.hostClientId,
      members: this.orderedMembers().map((m) => ({
        clientId: m.clientId,
        name: m.name,
        seat: m.seat,
        online: m.online,
        isHost: m.clientId === this.hostClientId,
      })),
    })
    this.room.broadcast(payload)
  }

  onConnect(_conn: Party.Connection) {
    // Wait for an explicit `join` (which carries the persistent clientId) before
    // creating a member. Nothing to do yet.
  }

  onMessage(raw: string, sender: Party.Connection) {
    let msg: ClientMsg
    try {
      msg = JSON.parse(raw)
    } catch {
      return
    }

    switch (msg.t) {
      case 'join': {
        let member = this.members.get(msg.clientId)
        if (member) {
          // Reconnect: reclaim the same seat.
          member.connId = sender.id
          member.online = true
          if (msg.name) member.name = msg.name
        } else {
          if (this.started) {
            // Game already running and this is a brand-new client → spectator-ish reject.
            sender.send(JSON.stringify({ t: 'error', message: 'Permainan sudah dimulai.' }))
            return
          }
          const seat = this.lowestFreeSeat()
          if (seat === -1) {
            sender.send(JSON.stringify({ t: 'error', message: 'Room penuh (maks 5 pemain).' }))
            return
          }
          member = {
            clientId: msg.clientId,
            name: msg.name || `Pemain ${seat + 1}`,
            seat,
            connId: sender.id,
            online: true,
          }
          this.members.set(msg.clientId, member)
        }

        // First member in the room becomes host.
        if (!this.hostClientId) this.hostClientId = msg.clientId

        sender.send(
          JSON.stringify({
            t: 'welcome',
            clientId: msg.clientId,
            seat: member.seat,
            isHost: msg.clientId === this.hostClientId,
            started: this.started,
          }),
        )
        // Give the (re)joiner the current board immediately, if a game is live.
        if (this.snapshot) sender.send(JSON.stringify({ t: 'state', state: this.snapshot }))
        this.broadcastLobby()
        return
      }

      case 'rename': {
        const cid = this.clientIdForConn(sender.id)
        const member = cid ? this.members.get(cid) : null
        if (member && !this.started) {
          member.name = msg.name
          this.broadcastLobby()
        }
        return
      }

      case 'start': {
        if (this.clientIdForConn(sender.id) !== this.hostClientId) return
        // Normalize seats to the host's play order so seat === player.id, closing
        // any gaps a pre-game leaver may have left behind.
        if (msg.order) {
          msg.order.forEach((cid, i) => {
            const m = this.members.get(cid)
            if (m) m.seat = i
          })
        }
        this.started = true
        this.broadcastLobby()
        return
      }

      case 'reset': {
        if (this.clientIdForConn(sender.id) !== this.hostClientId) return
        this.started = false
        this.snapshot = null
        this.broadcastLobby()
        return
      }

      case 'state': {
        // Only the host defines authoritative state.
        if (this.clientIdForConn(sender.id) !== this.hostClientId) return
        this.snapshot = msg.state
        // Fan out to everyone except the host (who already has it locally).
        this.room.broadcast(JSON.stringify({ t: 'state', state: msg.state }), [sender.id])
        return
      }

      case 'intent': {
        // A non-host player's move: forward to the host, tagged with the sender's seat
        // so the host can verify it's actually that player's turn.
        const cid = this.clientIdForConn(sender.id)
        const member = cid ? this.members.get(cid) : null
        if (!member) return
        const host = this.hostConn()
        if (!host) return
        host.send(
          JSON.stringify({ t: 'intent', from: member.seat, action: msg.action, args: msg.args }),
        )
        return
      }
    }
  }

  onClose(conn: Party.Connection) {
    const cid = this.clientIdForConn(conn.id)
    if (!cid) return
    const member = this.members.get(cid)
    if (!member) return

    member.online = false
    member.connId = null

    // If the game hasn't started, a leaver frees their seat entirely.
    if (!this.started) this.members.delete(cid)

    // Re-elect a host if the host is the one who left.
    if (cid === this.hostClientId) {
      const nextHost = this.orderedMembers().find((m) => m.online)
      this.hostClientId = nextHost ? nextHost.clientId : null
      if (nextHost && nextHost.connId) {
        const c = this.room.getConnection(nextHost.connId)
        c?.send(JSON.stringify({ t: 'promoted' }))
      }
    }

    this.broadcastLobby()
  }
}
