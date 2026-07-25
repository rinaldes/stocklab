import { reactive, computed, watch } from 'vue'

// --- TYPES & CONSTANTS ---
export type Sector = 'consumer' | 'tambang' | 'keuangan' | 'agrikultur'
export const SECTOR_ORDER: Sector[] = ['consumer', 'tambang', 'keuangan', 'agrikultur']

export interface SectorDef {
  key: Sector
  name: string
  color: string
  text: string
  steps: number[]
  defaultPrice: number
}

export const SECTORS: Record<Sector, SectorDef> = {
  consumer: { key: 'consumer', name: 'Consumer', color: 'bg-blue-600', text: 'text-white', steps: [1, 2, 3, 4, 5, 6, 7, 8], defaultPrice: 5 },
  tambang: { key: 'tambang', name: 'Tambang', color: 'bg-red-600', text: 'text-white', steps: [2, 3, 5, 6, 8, 9], defaultPrice: 5 },
  keuangan: { key: 'keuangan', name: 'Keuangan', color: 'bg-yellow-500', text: 'text-black', steps: [1, 3, 4, 5, 6, 7, 9], defaultPrice: 5 },
  agrikultur: { key: 'agrikultur', name: 'Agrikultur', color: 'bg-green-600', text: 'text-white', steps: [1, 2, 4, 5, 6, 8, 9], defaultPrice: 5 },
}

export const SECTOR_META: Record<Sector, { bg: string; border: string; text: string; glow: string; light: string; icon: string }> = {
  consumer: { bg: 'bg-blue-600', border: 'border-blue-500', text: 'text-blue-400', glow: 'shadow-blue-500/20', light: 'bg-blue-500/10', icon: '🛒' },
  tambang: { bg: 'bg-red-600', border: 'border-red-500', text: 'text-red-400', glow: 'shadow-red-500/20', light: 'bg-red-500/10', icon: '⛏️' },
  keuangan: { bg: 'bg-yellow-500', border: 'border-yellow-400', text: 'text-yellow-400', glow: 'shadow-yellow-500/20', light: 'bg-yellow-500/10', icon: '🏦' },
  agrikultur: { bg: 'bg-green-600', border: 'border-green-500', text: 'text-green-400', glow: 'shadow-green-500/20', light: 'bg-green-500/10', icon: '🌾' },
}

export interface Player {
  id: number
  name: string
  coins: number
  orderCard: number
  debt: number
  stocks: Record<Sector, number>
  reksadana: number
  isBot?: boolean
}

export interface GameState {
  phase: string
  round: number
  currentPlayerIndex: number
  players: Player[]
  sectorLayout: Sector[]
  stockPrices: Record<Sector, number>
  splitTokens: Record<Sector, number>
  economicDecks: Record<Sector, any[]>
  actionDeck: any[]
  currentActionCards: any[]
  bidding: Record<number, number>
  actionSkips: Record<number, boolean>
  pendingAction: any
  log: string[]
}

let _cardId = 0
const uid = () => `c_${++_cardId}`

const SPECIAL_ECONOMIC_CARDS = [
  { type: 'resesi', name: 'Resesi', description: 'Terapkan efek ini sebelum kartu lainnya. Semua saham di atas harga awal turun 1 poin.' },
  { type: 'world_oil', name: 'World Oil Regulation', description: 'Tukar posisi kartu ini dengan kartu ekonomi di sektor Tambang. Saham Tambang naik 1 poin.' },
  { type: 'pajak_jalan', name: 'Pajak Jalan', description: 'Semua pemain membayar koin sesuai nomor urutan yang dimiliki.' },
  { type: 'restrukturisasi', name: 'Restrukturisasi Ekonomi', description: 'Kembalikan semua harga saham ke harga awal. Batalkan efek kartu lain.' },
  { type: 'extra_fee', name: 'Extra Fee', description: 'Semua pemain membayar 1 koin per kartu saham sektor ini yang dimiliki.' },
  { type: 'tax_amnesty', name: 'Tax Amnesty', description: 'Saham sektor ini naik 1 poin. Semua saham sektor lain naik 1 poin.' },
  { type: 'buyback', name: 'Buyback', description: 'Saham naik 1 poin. Semua pemilik harus menjualnya sekarang, lalu harga kembali ke awal.' },
  { type: 'penerbitan_saham', name: 'Penerbitan Saham Baru', description: 'Saham turun 1 poin. Semua pemilik mendapat 1 saham tambahan.' },
  { type: 'merger', name: 'Merger', description: 'Saham sektor ini dipengaruhi oleh kartu ekonomi di sebelah kanannya.' },
  { type: 'stimulus_ekonomi', name: 'Stimulus Ekonomi', description: 'Terapkan efek ini setelah kartu lainnya. Semua saham di bawah harga awal naik 1 poin.' },
]

const NORMAL_ECONOMIC = [
  { type: 'sideways', name: 'Sideways', description: 'Saham sektor ini tidak bergerak.', count: 3, color: 'blue' },
  { type: 'naik', name: 'Naik', description: 'Saham sektor ini naik 1 poin.', count: 5, color: 'green' },
  { type: 'dividen', name: 'Dividen', description: 'Semua pemain mendapat 1 koin per lembar saham ini.', count: 5, color: 'blue' },
  { type: 'melaju', name: 'Melaju', description: 'Saham sektor ini naik 2 poin.', count: 3, color: 'green' },
  { type: 'terjun', name: 'Terjun', description: 'Saham sektor ini turun 2 poin.', count: 4, color: 'red' },
  { type: 'anjlok', name: 'Anjlok', description: 'Saham sektor ini turun 1 poin.', count: 5, color: 'red' },
  { type: 'boom', name: 'Boom', description: 'Saham sektor ini naik 3 poin.', count: 1, color: 'green' },
]

function shuffle(array: any[]) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function buildEconomicDecks() {
  const specials = shuffle(SPECIAL_ECONOMIC_CARDS.map(s => ({ id: uid(), ...s, isSpecial: true, color: 'purple' })))
  const normals: any[] = []
  NORMAL_ECONOMIC.forEach(n => {
    for (let i = 0; i < n.count; i++) normals.push({ id: uid(), ...n, isSpecial: false })
  })
  const allNormals = shuffle(normals)

  const decks: Record<Sector, any[]> = { consumer: [], tambang: [], keuangan: [], agrikultur: [] }
  const specialCounts = shuffle([3, 3, 2, 2])

  SECTOR_ORDER.forEach((sec, i) => {
    const sCards = specials.splice(0, specialCounts[i]).map(c => ({ ...c, sector: sec }))
    const nCards = allNormals.splice(0, 6 - specialCounts[i]).map(c => ({ ...c, sector: sec }))
    decks[sec] = shuffle([...sCards, ...nCards])
  })
  return decks
}

function buildActionDeck() {
  const cards: any[] = []
  const add = (type: string, name: string, sector: string, desc: string, count: number) => {
    for (let i = 0; i < count; i++) cards.push({ id: uid(), type, name, sector, description: desc })
  }

  SECTOR_ORDER.forEach(sec => add('quickbuy', 'Quick Buy', sec, 'Ambil & simpan 2 kartu sekaligus. Giliran berakhir.', 1))
  add('quickbuy', 'Quick Buy', 'reksadana', 'Ambil & simpan 2 kartu sekaligus. Giliran berakhir.', 4)

  SECTOR_ORDER.forEach(sec => add('akuisisi', 'Akuisisi', sec, 'Ambil 1 saham pemain lain. Syarat: Anda punya >= saham tersebut.', 2))
  add('akuisisi', 'Akuisisi', 'reksadana', 'Ambil 1 reksa dana pemain lain.', 2)

  SECTOR_ORDER.forEach(sec => add('trading_fee', 'Trading Fee', sec, 'Bayar 1 koin/lembar, lalu jual semua saham ini.', 2))
  add('trading_fee', 'Trading Fee', 'reksadana', 'Bayar 1 koin/lembar, lalu jual semua reksa dana.', 4)

  SECTOR_ORDER.forEach(sec => add('rumor', 'Rumor', sec, 'Naik/turun saham ini s/d 2 poin (tanpa crash/split).', 3))
  add('rumor', 'Rumor', 'reksadana', 'Naik/turun reksa dana s/d 2 poin.', 2)

  SECTOR_ORDER.forEach(sec => add('info_bursa', 'Info Bursa', sec, 'Lihat kartu ekonomi teratas dari 2 saham, dapat +2 koin.', 4))
  return shuffle(cards)
}

// --- SINGLETON INSTANCE ---
let gameInstance: ReturnType<typeof createGame> | null = null

function createGame() {
  const state = reactive<GameState>({
    phase: 'setup',
    round: 1,
    currentPlayerIndex: 0,
    players: [],
    sectorLayout: [...SECTOR_ORDER],
    stockPrices: { consumer: 5, tambang: 5, keuangan: 5, agrikultur: 5 },
    splitTokens: { consumer: 0, tambang: 0, keuangan: 0, agrikultur: 0 },
    economicDecks: { consumer: [], tambang: [], keuangan: [], agrikultur: [] },
    actionDeck: [],
    currentActionCards: [],
    bidding: {},
    actionSkips: {},
    pendingAction: null,
    log: []
  })

  const currentPlayer = computed(() => state.players[state.currentPlayerIndex] || null)
  const reksadanaPrice = computed(() => Math.floor((state.stockPrices.tambang + state.stockPrices.keuangan) / 2))

  // --- MULTIPLAYER (host-authoritative) ---
  // Online, the room host runs this engine and is the single source of truth.
  // Non-host clients relay their moves as "intents"; the host validates + applies
  // them and broadcasts the whole state. Solo/hot-seat leaves `mp.enabled = false`
  // so every action just runs locally exactly as before.
  const mp = reactive({ enabled: false, isHost: false, mySeat: -1 })
  let _send: ((msg: any) => void) | null = null

  // Actions only the host may trigger (game start + economy resolution).
  const HOST_ONLY = new Set(['startGame', 'prepareEconomy', 'applyEconomyEvents'])
  // Actions valid only for the player whose turn it currently is.
  const TURN_ACTIONS = new Set([
    'submitBid', 'takeDebt', 'selectAction', 'cancelAction', 'saveAction',
    'activateAction', 'submitQuickbuy', 'submitAkuisisi', 'submitTradingFee',
    'submitRumor', 'submitInfoBursa', 'closeInfoBursa', 'sellStock', 'passSell',
    'updatePending',
  ])

  function snapshotState() {
    // GameState is pure JSON data, so a structural clone detaches it from the
    // reactive proxy and is safe to send over the wire.
    return JSON.parse(JSON.stringify(state))
  }
  function broadcastState() {
    _send?.({ t: 'state', state: snapshotState() })
  }
  function applyRemoteState(snap: any) {
    // Replace top-level keys wholesale; assigning plain values into the reactive
    // root re-wraps them, so the board stays reactive.
    for (const k of Object.keys(snap)) (state as any)[k] = snap[k]
  }

  // Whether *this* client may act right now (drives UI gating).
  const canAct = computed(() => {
    if (!mp.enabled) return true // hot-seat: the one screen may always act
    if (state.phase === 'economy') return mp.isHost
    const cur = currentPlayer.value
    if (!cur || cur.isBot) return false // bot turns are driven by the host
    return cur.id === mp.mySeat
  })
  const mpEnabled = computed(() => mp.enabled)
  const isHost = computed(() => mp.isHost)
  const mySeat = computed(() => mp.mySeat)

  function enableMultiplayer(opts: { isHost: boolean; mySeat: number; send: (m: any) => void }) {
    mp.enabled = true
    mp.isHost = opts.isHost
    mp.mySeat = opts.mySeat
    _send = opts.send
  }
  function setHost(next: boolean) {
    mp.isHost = next
    if (next) broadcastState() // a freshly promoted host re-asserts the truth
  }
  function disableMultiplayer() {
    mp.enabled = false
    mp.isHost = false
    mp.mySeat = -1
    _send = null
  }

  function startGame(playersSetup: { name: string, isBot?: boolean }[] | string[]) {
    _cardId = 0
    state.phase = 'bidding'
    state.round = 1
    state.currentPlayerIndex = 0
    state.players = playersSetup.map((p, i) => {
      const isObj = typeof p === 'object' && p !== null
      const name = isObj ? p.name : p
      const isBot = isObj ? !!p.isBot : false
      return {
        id: i, name, coins: 15, orderCard: i + 1, debt: 0,
        stocks: { consumer: 0, tambang: 0, keuangan: 0, agrikultur: 0 },
        reksadana: 0,
        isBot
      }
    })
    state.sectorLayout = shuffle(SECTOR_ORDER)
    state.stockPrices = { consumer: 5, tambang: 5, keuangan: 5, agrikultur: 5 }
    state.splitTokens = { consumer: 0, tambang: 0, keuangan: 0, agrikultur: 0 }
    state.economicDecks = buildEconomicDecks()
    state.actionDeck = buildActionDeck()
    state.currentActionCards = state.actionDeck.splice(0, state.players.length * 2)
    state.bidding = {}
    state.actionSkips = {}
    state.pendingAction = null
    state.log = ['🎮 Permainan dimulai! Masuk ke Fase Bidding.']
  }

  function advanceActionTurn() {
    if (state.currentActionCards.length === 0) {
      state.phase = 'sell'
      state.currentPlayerIndex = 0
      state.log.push('🏪 Fase Aksi selesai. Masuk ke Fase Jual.')
      return
    }
    // Rotate to the next player, skipping anyone who used Quick Buy this round.
    // Quick Buy grabs 2 cards in a single turn, so that player forfeits their second turn.
    for (let i = 0; i < state.players.length; i++) {
      state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length
      const next = state.players[state.currentPlayerIndex]
      if (state.actionSkips[next.id]) {
        state.actionSkips[next.id] = false
        state.log.push(`⏭️ ${next.name} melewati giliran kedua (Quick Buy).`)
        continue
      }
      return
    }
    // Every remaining player has already used their turns → Fase Aksi is done.
    state.phase = 'sell'
    state.currentPlayerIndex = 0
    state.log.push('🏪 Fase Aksi selesai. Masuk ke Fase Jual.')
  }

  function advanceSellTurn() {
    if (state.currentPlayerIndex >= state.players.length - 1) {
      state.phase = 'economy'
      state.log.push('📈 Fase Jual selesai. Masuk ke Fase Ekonomi.')
    } else {
      state.currentPlayerIndex++
    }
  }

  function applyPriceChange(sector: Sector, delta: number) {
    const steps = SECTORS[sector].steps
    let idx = steps.indexOf(state.stockPrices[sector])
    let remaining = Math.abs(delta)
    const dir = delta > 0 ? 1 : -1

    while (remaining > 0) {
      idx += dir
      if (idx < 0) {
        state.log.push(`💀 CRASH ${SECTORS[sector].name}! Semua kartu kembali ke bank.`)
        state.players.forEach(p => p.stocks[sector] = 0)
        state.stockPrices[sector] = 5
        idx = steps.indexOf(5)
      } else if (idx >= steps.length) {
        state.log.push(`✂️ SPLIT ${SECTORS[sector].name}! Semua saham digandakan.`)
        state.players.forEach(p => { p.stocks[sector] *= 2 })
        state.splitTokens[sector] = (state.splitTokens[sector] || 0) + 1
        state.stockPrices[sector] = 5
        idx = steps.indexOf(5)
      } else {
        state.stockPrices[sector] = steps[idx]
      }
      remaining--
    }
  }

  function applyEcoEffect(sector: Sector, card: any) {
    state.log.push(`▶️ ${SECTORS[sector].name}: ${card.name}`)
    switch (card.type) {
      case 'naik': applyPriceChange(sector, 1); break
      case 'melaju': applyPriceChange(sector, 2); break
      case 'boom': applyPriceChange(sector, 3); break
      case 'anjlok': applyPriceChange(sector, -1); break
      case 'terjun': applyPriceChange(sector, -2); break
      case 'dividen':
        state.players.forEach(p => { p.coins += p.stocks[sector] })
        break
      case 'extra_fee':
        state.players.forEach(p => { p.coins = Math.max(0, p.coins - p.stocks[sector]) })
        break
      case 'tax_amnesty':
        applyPriceChange(sector, 1)
        SECTOR_ORDER.forEach(sec => { if (sec !== sector) applyPriceChange(sec, 1) })
        break
      case 'buyback':
        applyPriceChange(sector, 1)
        state.players.forEach(p => {
          p.coins += p.stocks[sector] * state.stockPrices[sector]
          p.stocks[sector] = 0
        })
        state.stockPrices[sector] = 5
        break
      case 'penerbitan_saham':
        applyPriceChange(sector, -1)
        state.players.forEach(p => { if (p.stocks[sector] > 0) p.stocks[sector] += 1 })
        break
      case 'pajak_jalan':
        state.players.forEach(p => { p.coins = Math.max(0, p.coins - p.orderCard) })
        break
      default: break
    }
  }

  function applyEconomyEvents(drawn: any[]) {
    state.pendingAction = null

    const oilIdx = drawn.findIndex(d => d.card.type === 'world_oil')
    if (oilIdx !== -1) {
      const tIdx = drawn.findIndex(d => d.sector === 'tambang')
      if (tIdx !== -1) {
        const temp = drawn[tIdx].card
        drawn[tIdx].card = drawn[oilIdx].card
        drawn[oilIdx].card = temp
        state.log.push(`🛢️ World Oil: Mengambil alih efek kartu sektor Tambang.`)
        applyPriceChange('tambang', 1)
      }
    }

    if (drawn.some(d => d.card.type === 'resesi')) {
      state.log.push('🔴 Resesi! Semua saham > 5 turun 1 poin.')
      SECTOR_ORDER.forEach(sec => { if (state.stockPrices[sec] > 5) applyPriceChange(sec, -1) })
    }

    const rests = drawn.find(d => d.card.type === 'restrukturisasi')
    if (rests) {
      state.log.push('⚖️ Restrukturisasi! Semua harga kembali ke 5 (Batal efek lain).')
      SECTOR_ORDER.forEach(sec => state.stockPrices[sec] = 5)
    } else {
      const merger = drawn.find(d => d.card.type === 'merger')
      if (merger) {
        const mIdx = SECTOR_ORDER.indexOf(merger.sector)
        const nIdx = mIdx === 3 ? 2 : mIdx + 1
        const nCard = drawn.find(d => d.sector === SECTOR_ORDER[nIdx])?.card
        if (nCard) {
          state.log.push(`🔀 Merger: Sektor ${merger.sector} meniru efek ${nCard.name}.`)
          applyEcoEffect(merger.sector, nCard)
        }
      }
      drawn.forEach(d => {
        if (!['resesi', 'restrukturisasi', 'merger', 'stimulus_ekonomi'].includes(d.card.type)) {
          applyEcoEffect(d.sector, d.card)
        }
      })
    }

    if (drawn.some(d => d.card.type === 'stimulus_ekonomi')) {
      state.log.push('🟢 Stimulus! Semua saham < 5 naik 1 poin.')
      SECTOR_ORDER.forEach(sec => { if (state.stockPrices[sec] < 5) applyPriceChange(sec, 1) })
    }

    const totalCards = SECTOR_ORDER.reduce((acc, sec) => acc + state.economicDecks[sec].length, 0)
    if (totalCards === 0) {
      state.phase = 'end'
    } else {
      state.phase = 'bidding'
      state.round++
      state.bidding = {}
      state.currentPlayerIndex = 0
      state.currentActionCards = state.actionDeck.splice(0, state.players.length * 2)
    }
  }

  // --- ACTIONS ---
  function submitBid(playerId: number, amount: number) {
    state.bidding[playerId] = amount
    const nextIdx = state.currentPlayerIndex + 1

    if (nextIdx >= state.players.length) {
      const sorted = [...state.players].sort((a, b) => {
        const bidA = state.bidding[a.id] || 0
        const bidB = state.bidding[b.id] || 0
        if (bidB !== bidA) return bidB - bidA
        return a.orderCard - b.orderCard
      })

      sorted.forEach((p, i) => {
        const sp = state.players.find(x => x.id === p.id)!
        sp.coins = Math.max(0, sp.coins - (state.bidding[p.id] || 0))
        sp.orderCard = i + 1
      })

      state.players = [...state.players].sort((a, b) => a.orderCard - b.orderCard)
      state.phase = 'action'
      state.actionSkips = {}
      state.currentPlayerIndex = 0
      state.log.push(`📋 Bidding selesai. ${sorted[0].name} menjadi urutan 1.`)
    } else {
      state.currentPlayerIndex = nextIdx
    }
  }

  function takeDebt(playerId: number) {
    const p = state.players.find(p => p.id === playerId)!
    p.coins += 10
    p.debt += 1
    state.log.push(`💳 ${p.name} mengambil Utang (+10 koin).`)
  }

  function selectAction(card: any) {
    state.pendingAction = { step: 'CHOOSE_USE', card }
  }

  function cancelAction() {
    state.pendingAction = null
  }

  function updatePending(payload: any) {
    state.pendingAction = payload
  }

  function saveAction(card: any) {
    const p = state.players[state.currentPlayerIndex]
    if (card.sector === 'reksadana') p.reksadana++
    else p.stocks[card.sector]++
    state.currentActionCards = state.currentActionCards.filter(c => c.id !== card.id)
    state.log.push(`📦 ${p.name} menyimpan saham ${card.sector}.`)
    state.pendingAction = null
    advanceActionTurn()
  }

  function activateAction(card: any) {
    const stepMap: Record<string, string> = {
      'quickbuy': 'QUICKBUY_SELECT',
      'akuisisi': 'AKUISISI_FORM',
      'trading_fee': 'TRADING_FEE_FORM',
      'rumor': 'RUMOR_FORM',
      'info_bursa': 'INFO_BURSA_FORM'
    }
    state.pendingAction = { step: stepMap[card.type], card, selected: [] }
  }

  function submitQuickbuy(selected: string[], card: any) {
    const p = state.players[state.currentPlayerIndex]
    selected.forEach(cid => {
      const c = state.currentActionCards.find(c => c.id === cid)
      if (c) {
        if (c.sector === 'reksadana') p.reksadana++
        else p.stocks[c.sector]++
        state.currentActionCards = state.currentActionCards.filter(x => x.id !== cid)
      }
    })
    state.currentActionCards = state.currentActionCards.filter(c => c.id !== card.id)
    // Quick Buy uses up both of this player's action turns, so skip their second turn.
    state.actionSkips[p.id] = true
    state.log.push(`⚡ ${p.name} Quick Buy: mengambil ${selected.length} saham (giliran kedua dilewati).`)
    state.pendingAction = null
    advanceActionTurn()
  }

  function submitAkuisisi(targetId: number, sector: string, card: any) {
    const p = state.players[state.currentPlayerIndex]
    const t = state.players.find(x => x.id === targetId)!

    if (sector === 'reksadana') {
      t.reksadana--
      p.reksadana++
      t.coins += Math.floor(reksadanaPrice.value / 2)
    } else {
      t.stocks[sector as Sector]--
      p.stocks[sector as Sector]++
      t.coins += Math.floor(state.stockPrices[sector as Sector] / 2)
    }
    state.currentActionCards = state.currentActionCards.filter(c => c.id !== card.id)
    state.log.push(`🤝 ${p.name} mengakuisisi ${sector} milik ${t.name}.`)
    state.pendingAction = null
    advanceActionTurn()
  }

  function submitTradingFee(sector: string, card: any) {
    const p = state.players[state.currentPlayerIndex]
    const count = sector === 'reksadana' ? p.reksadana : p.stocks[sector as Sector]

    p.coins = Math.max(0, p.coins - count)
    p.coins += count * (sector === 'reksadana' ? reksadanaPrice.value : state.stockPrices[sector as Sector])

    if (sector === 'reksadana') p.reksadana = 0
    else p.stocks[sector as Sector] = 0

    state.currentActionCards = state.currentActionCards.filter(c => c.id !== card.id)
    state.log.push(`💸 ${p.name} Trading Fee: Jual semua ${sector}.`)
    state.pendingAction = null
    advanceActionTurn()
  }

  function submitRumor(moves: { sector: string, delta: number }[], card: any) {
    const parts: string[] = []
    moves.forEach(({ sector, delta }) => {
      const steps = SECTORS[sector as Sector].steps
      const newIdx = steps.indexOf(state.stockPrices[sector as Sector]) + delta
      state.stockPrices[sector as Sector] = steps[newIdx]
      parts.push(`${SECTORS[sector as Sector].name} → ${steps[newIdx]}`)
    })
    state.currentActionCards = state.currentActionCards.filter(c => c.id !== card.id)
    state.log.push(`📢 ${state.players[state.currentPlayerIndex].name} Rumor: ${parts.join(', ')}.`)
    state.pendingAction = null
    advanceActionTurn()
  }

  function submitInfoBursa(sectors: string[], card: any) {
    state.players[state.currentPlayerIndex].coins += 2
    state.currentActionCards = state.currentActionCards.filter(c => c.id !== card.id)
    state.log.push(`🔍 ${state.players[state.currentPlayerIndex].name} Info Bursa: +2 koin dan bocoran kartu.`)
    state.pendingAction = {
      step: 'INFO_BURSA_REVEAL',
      cards: sectors.map(sec => state.economicDecks[sec as Sector][0])
    }
  }

  function closeInfoBursa() {
    state.pendingAction = null
    advanceActionTurn()
  }

  function sellStock(sector: string, amount: number) {
    const p = state.players[state.currentPlayerIndex]
    if (sector === 'reksadana') {
      p.reksadana -= amount
      p.coins += amount * reksadanaPrice.value
    } else {
      p.stocks[sector as Sector] -= amount
      p.coins += amount * state.stockPrices[sector as Sector]
    }
    state.log.push(`💰 ${p.name} menjual ${amount} ${sector}.`)
    advanceSellTurn()
  }

  function passSell() {
    state.log.push(`⏭️ ${state.players[state.currentPlayerIndex].name} tidak menjual saham.`)
    advanceSellTurn()
  }

  function prepareEconomy() {
    const drawn: any[] = []
    SECTOR_ORDER.forEach(sec => {
      if (state.economicDecks[sec].length > 0) {
        drawn.push({ sector: sec, card: state.economicDecks[sec].shift() })
      }
    })
    state.pendingAction = { step: 'ECONOMY_REVEAL', drawn }
  }

  let botRunning = false
  async function handleBotTurn() {
    // Online, only the host drives bots (and only the host owns the truth).
    if (mp.enabled && !mp.isHost) return
    if (botRunning) return
    const p = currentPlayer.value
    if (!p || !p.isBot || state.phase === 'setup' || state.phase === 'end' || state.phase === 'economy') return

    botRunning = true
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // If bot has < 3 coins, automatically take debt up to a reasonable limit
      if (p.coins < 3 && p.debt < 3) {
        takeDebt(p.id)
        await new Promise(resolve => setTimeout(resolve, 1000))
        // Re-verify that state is still valid and player hasn't changed
        if (currentPlayer.value?.id !== p.id || state.phase === 'setup' || state.phase === 'end' || state.phase === 'economy') {
          return
        }
      }

      if (state.phase === 'bidding') {
        const maxBid = Math.max(0, p.coins)
        const bid = maxBid > 0 ? Math.floor(Math.random() * Math.min(3, maxBid)) + 1 : 0
        submitBid(p.id, bid)
      } else if (state.phase === 'action') {
        if (!state.pendingAction) {
          if (state.currentActionCards.length === 0) return
          const card = state.currentActionCards[Math.floor(Math.random() * state.currentActionCards.length)]
          selectAction(card)
        } else {
          const pa = state.pendingAction
          if (pa.step === 'CHOOSE_USE') {
            const card = pa.card
            const isActionCard = ['quickbuy', 'akuisisi', 'trading_fee', 'rumor', 'info_bursa'].includes(card.type)
            if (isActionCard && Math.random() < 0.85) {
              activateAction(card)
            } else {
              saveAction(card)
            }
          } else if (pa.step === 'QUICKBUY_SELECT') {
            const card = pa.card
            const avail = state.currentActionCards.filter(c => c.id !== card.id)
            const maxSel = Math.min(2, avail.length)
            const selected = shuffle(avail).slice(0, maxSel).map(c => c.id)
            submitQuickbuy(selected, card)
          } else if (pa.step === 'AKUISISI_FORM') {
            const card = pa.card
            const validOptions: { targetId: number, sector: string }[] = []
            const others = state.players.filter(x => x.id !== p.id)
            
            const sectorsToCheck = [...SECTOR_ORDER, 'reksadana']
            others.forEach(t => {
              sectorsToCheck.forEach(sec => {
                let isValid = false
                if (sec === 'reksadana') {
                  isValid = t.reksadana > 0
                } else {
                  isValid = t.stocks[sec as Sector] > 0 && p.stocks[sec as Sector] >= t.stocks[sec as Sector]
                }
                if (isValid) {
                  validOptions.push({ targetId: t.id, sector: sec })
                }
              })
            })

            if (validOptions.length > 0) {
              const choice = validOptions[Math.floor(Math.random() * validOptions.length)]
              submitAkuisisi(choice.targetId, choice.sector, card)
            } else {
              state.log.push(`🤖 [Bot] ${p.name} tidak menemukan target akuisisi valid, menyimpan saham.`)
              saveAction(card)
            }
          } else if (pa.step === 'TRADING_FEE_FORM') {
            const card = pa.card
            let bestSector = 'reksadana'
            let maxHoldings = p.reksadana
            SECTOR_ORDER.forEach(sec => {
              if (p.stocks[sec] > maxHoldings) {
                maxHoldings = p.stocks[sec]
                bestSector = sec
              }
            })
            if (maxHoldings > 0) {
              submitTradingFee(bestSector, card)
            } else {
              saveAction(card)
            }
          } else if (pa.step === 'RUMOR_FORM') {
            const card = pa.card
            const validRumors: { sector: Sector, delta: number }[] = []
            SECTOR_ORDER.forEach(sec => {
              const steps = SECTORS[sec].steps
              const idx = steps.indexOf(state.stockPrices[sec])
              for (const v of [-2, -1, 1, 2]) {
                if (idx + v >= 0 && idx + v < steps.length) {
                  validRumors.push({ sector: sec, delta: v })
                }
              }
            })
            if (validRumors.length > 0) {
              const moves: { sector: Sector, delta: number }[] = []
              const usedSectors = new Set<Sector>()
              let budget = 2
              for (const r of shuffle([...validRumors])) {
                if (usedSectors.has(r.sector) || Math.abs(r.delta) > budget) continue
                moves.push(r)
                usedSectors.add(r.sector)
                budget -= Math.abs(r.delta)
                if (budget <= 0) break
              }
              submitRumor(moves, card)
            } else {
              saveAction(card)
            }
          } else if (pa.step === 'INFO_BURSA_FORM') {
            const card = pa.card
            const secs = shuffle([...SECTOR_ORDER]).slice(0, 2)
            submitInfoBursa(secs, card)
          } else if (pa.step === 'INFO_BURSA_REVEAL') {
            closeInfoBursa()
          }
        }
      } else if (state.phase === 'sell') {
        const sellCandidates: { sector: string, amount: number, value: number }[] = []
        SECTOR_ORDER.forEach(sec => {
          const qty = p.stocks[sec]
          if (qty > 0 && (state.stockPrices[sec] >= 7 || p.debt > 0)) {
            sellCandidates.push({ sector: sec, amount: qty, value: qty * state.stockPrices[sec] })
          }
        })
        if (p.reksadana > 0 && (reksadanaPrice.value >= 7 || p.debt > 0)) {
          sellCandidates.push({ sector: 'reksadana', amount: p.reksadana, value: p.reksadana * reksadanaPrice.value })
        }

        if (sellCandidates.length > 0) {
          const choice = sellCandidates.sort((a, b) => b.value - a.value)[0]
          sellStock(choice.sector, choice.amount)
        } else {
          passSell()
        }
      }
    } catch (e) {
      console.error('Error running bot turn:', e)
    } finally {
      botRunning = false
    }
  }

  watch(
    [() => state.currentPlayerIndex, () => state.phase, () => state.pendingAction],
    () => {
      handleBotTurn()
    },
    { immediate: true }
  )

  // Raw (local-only) actions, keyed by name so the host can replay relayed intents.
  const rawActions: Record<string, (...a: any[]) => any> = {
    startGame, submitBid, takeDebt, selectAction, cancelAction, updatePending,
    saveAction, activateAction, submitQuickbuy, submitAkuisisi, submitTradingFee,
    submitRumor, submitInfoBursa, closeInfoBursa, sellStock, passSell,
    prepareEconomy, applyEconomyEvents,
  }

  // Host: apply a validated intent relayed from a non-host player.
  // `from` is the sender's seat, which equals their player.id.
  function handleHostIntent(from: number, action: string, args: any[]) {
    if (!mp.isHost) return
    if (HOST_ONLY.has(action)) return // clients may never start / resolve economy
    if (TURN_ACTIONS.has(action)) {
      const cur = currentPlayer.value
      if (!cur || cur.isBot || cur.id !== from) return // not this player's turn
    }
    if (action === 'takeDebt' && args[0] !== from) return // may only borrow for yourself
    const fn = rawActions[action]
    if (typeof fn === 'function') fn(...args) // deep watcher below broadcasts the result
  }

  // Wrap each action: on a non-host client relay it as an intent; otherwise run it
  // locally (solo, or host — where the deep watcher broadcasts the new state).
  function makeNetworked(name: string, fn: (...a: any[]) => any) {
    return (...args: any[]) => {
      if (mp.enabled && !mp.isHost) {
        if (HOST_ONLY.has(name)) return
        _send?.({ t: 'intent', action: name, args })
        return
      }
      return fn(...args)
    }
  }
  const net: Record<string, (...a: any[]) => any> = {}
  for (const [name, fn] of Object.entries(rawActions)) net[name] = makeNetworked(name, fn)

  // Host: rebroadcast the full board after any mutation. Vue coalesces multiple
  // synchronous mutations within a tick into one flush, so this sends once per move.
  watch(
    state,
    () => {
      if (mp.enabled && mp.isHost) broadcastState()
    },
    { deep: true, flush: 'post' }
  )

  return {
    state,
    currentPlayer,
    reksadanaPrice,
    ...net,
    // multiplayer surface (consumed by useRoom + UI gating)
    canAct,
    mpEnabled,
    isHost,
    mySeat,
    enableMultiplayer,
    disableMultiplayer,
    setHost,
    applyRemoteState,
    handleHostIntent,
    broadcastState,
    SECTOR_ORDER,
    SECTORS,
    SECTOR_META,
  }
}

export const useGame = () => {
  if (!gameInstance) {
    gameInstance = createGame()
  }
  return gameInstance
}
