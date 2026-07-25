import { reactive, ref, computed } from 'vue'
import { useGame } from '~/composables/useGame'

// Client-side room/networking layer for online BULLRUN. Owns the PartySocket
// connection and bridges server messages into the game engine (useGame):
//   - 'state'  -> applyRemoteState  (render the host's authoritative board)
//   - 'intent' -> handleHostIntent  (host replays a relayed move)
//   - 'promoted' -> setHost(true)   (host dropped; we take over)
// Presence/seat bookkeeping is kept here for the lobby UI.

export interface RoomMember {
  clientId: string
  name: string
  seat: number
  online: boolean
  isHost: boolean
}

type Status = 'idle' | 'connecting' | 'connected' | 'error'

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no ambiguous 0/O/1/I

function randomCode(len = 4) {
  let s = ''
  for (let i = 0; i < len; i++) s += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
  return s
}

// A stable per-browser id so reconnects reclaim the same seat.
function getClientId() {
  if (typeof localStorage === 'undefined') return `c_${Math.random().toString(36).slice(2)}`
  let id = localStorage.getItem('bullrun_client_id')
  if (!id) {
    id = `c_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
    localStorage.setItem('bullrun_client_id', id)
  }
  return id
}

let _instance: ReturnType<typeof createRoom> | null = null

function createRoom() {
  const game = useGame()

  const status = ref<Status>('idle')
  const errorMsg = ref('')
  const roomCode = ref('')
  const myName = ref('')
  const mySeat = ref(-1)
  const amHost = ref(false)
  const started = ref(false)
  const members = reactive<RoomMember[]>([])
  const clientId = getClientId()

  let socket: any = null

  function send(msg: any) {
    socket?.send(JSON.stringify(msg))
  }

  async function connect(code: string, name: string) {
    disconnect()
    roomCode.value = code.toUpperCase()
    myName.value = name.trim() || 'Pemain'
    status.value = 'connecting'
    errorMsg.value = ''

    // Dynamic import keeps the browser-only WebSocket client out of SSR.
    const { default: PartySocket } = await import('partysocket')
    const cfg = useRuntimeConfig()
    const host = (cfg.public.partyHost as string) || 'localhost:1999'

    // `main` is the party name for the `main:` script in partykit.json.
    socket = new PartySocket({ host, room: roomCode.value.toLowerCase(), party: 'main' })
    socket.addEventListener('open', () => {
      status.value = 'connected'
      send({ t: 'join', clientId, name: myName.value })
    })
    socket.addEventListener('error', () => {
      status.value = 'error'
      if (!errorMsg.value) errorMsg.value = 'Koneksi ke server gagal.'
    })
    socket.addEventListener('message', (ev: MessageEvent) => onMessage(ev.data))
  }

  function bridgeMultiplayer(isHost: boolean, seat: number) {
    game.enableMultiplayer({ isHost, mySeat: seat, send })
  }

  function onMessage(raw: string) {
    let msg: any
    try {
      msg = JSON.parse(raw)
    } catch {
      return
    }

    switch (msg.t) {
      case 'welcome':
        mySeat.value = msg.seat
        amHost.value = msg.isHost
        started.value = msg.started
        bridgeMultiplayer(msg.isHost, msg.seat)
        break

      case 'lobby': {
        members.splice(0, members.length, ...msg.members)
        started.value = msg.started
        const me = msg.members.find((m: RoomMember) => m.clientId === clientId)
        if (me) {
          mySeat.value = me.seat
          amHost.value = me.isHost
          bridgeMultiplayer(me.isHost, me.seat)
        }
        break
      }

      case 'state':
        game.applyRemoteState(msg.state)
        break

      case 'intent':
        game.handleHostIntent(msg.from, msg.action, msg.args)
        break

      case 'promoted':
        amHost.value = true
        game.setHost(true)
        break

      case 'error':
        errorMsg.value = msg.message || 'Terjadi kesalahan.'
        status.value = 'error'
        break
    }
  }

  function disconnect() {
    if (socket) {
      try {
        socket.close()
      } catch {
        /* ignore */
      }
      socket = null
    }
  }

  // --- public actions ---
  function createNewRoom(name: string) {
    return connect(randomCode(), name)
  }
  function joinRoom(code: string, name: string) {
    return connect(code, name)
  }
  function updateName(name: string) {
    myName.value = name
    send({ t: 'rename', name })
  }
  function startOnlineGame() {
    if (!amHost.value) return
    const ordered = [...members].sort((a, b) => a.seat - b.seat)
    if (ordered.length < 2) return
    // Tell the server the definitive play order (seat == player.id), then start
    // the engine locally; the deep watcher broadcasts the initial board.
    send({ t: 'start', order: ordered.map((m) => m.clientId) })
    game.startGame(ordered.map((m) => ({ name: m.name, isBot: false })))
  }
  function leaveRoom() {
    disconnect()
    game.disableMultiplayer()
    status.value = 'idle'
    errorMsg.value = ''
    roomCode.value = ''
    myName.value = ''
    mySeat.value = -1
    amHost.value = false
    started.value = false
    members.splice(0, members.length)
  }

  const connected = computed(() => status.value === 'connected')
  const canStart = computed(() => amHost.value && members.filter((m) => m.online).length >= 2)

  return {
    status,
    errorMsg,
    roomCode,
    myName,
    mySeat,
    amHost,
    started,
    members,
    clientId,
    connected,
    canStart,
    createNewRoom,
    joinRoom,
    updateName,
    startOnlineGame,
    leaveRoom,
  }
}

export const useRoom = () => {
  if (!_instance) _instance = createRoom()
  return _instance
}
