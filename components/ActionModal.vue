<template>
  <Transition name="modal">
    <div 
      v-if="state.pendingAction" 
      class="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      :class="(currentPlayer?.isBot && state.phase !== 'economy') || (mpEnabled && !canAct) ? 'pointer-events-none' : ''"
    >
      <div class="bg-slate-900 p-8 rounded-3xl max-w-lg w-full border border-slate-700 shadow-2xl animate-scale-in">

        <!-- Bot Thinking Banner in Modal -->
        <div v-if="currentPlayer?.isBot && state.phase !== 'economy'" class="bg-purple-900/20 border border-purple-500/25 rounded-2xl p-4 mb-6 flex items-center gap-3 animate-pulse">
          <div class="text-2xl animate-bounce">🤖</div>
          <div class="text-left">
            <h4 class="font-bold text-purple-300 text-sm">{{ currentPlayer?.name }} sedang memproses...</h4>
            <p class="text-xs text-slate-400">Bot sedang menentukan detail pilihan aksi pada modal ini.</p>
          </div>
        </div>

        <!-- CHOOSE_USE -->
        <template v-if="pa.step === 'CHOOSE_USE'">
          <h2 class="text-3xl font-black mb-6 text-center text-white">Pilih Aksi</h2>
          <div class="w-full bg-slate-800 border border-slate-700 rounded-2xl p-6 mb-8 relative overflow-hidden">
            <div class="absolute top-0 left-0 w-1 h-full" :class="getSectorColor(pa.card.sector)" />
            <div class="text-xs font-bold uppercase tracking-widest mb-1" :class="getSectorTextColor(pa.card.sector)">{{ pa.card.sector }}</div>
            <div class="text-2xl font-bold mb-3 text-slate-200">{{ pa.card.name }}</div>
            <div class="text-sm text-slate-400 leading-relaxed">{{ pa.card.description }}</div>
          </div>
          <div class="flex flex-col sm:flex-row gap-4">
            <button @click="saveAction(pa.card)" class="flex-1 btn-success text-lg py-4">Simpan Saja</button>
            <button @click="activateAction(pa.card)" class="flex-1 btn-primary text-lg py-4">Aktifkan Efek</button>
          </div>
          <button @click="cancelAction" class="mt-6 text-slate-500 hover:text-white transition-colors font-medium w-full">Batal</button>
        </template>

        <!-- ECONOMY_REVEAL -->
        <template v-else-if="pa.step === 'ECONOMY_REVEAL'">
          <h3 class="text-3xl font-black text-red-500 mb-2 text-center">Pasar Berubah!</h3>
          <p class="text-slate-400 mb-8 text-center">Kartu ekonomi ronde ini telah terbuka.</p>
          <div class="grid grid-cols-2 gap-4 mb-8">
            <div
              v-for="(d, i) in pa.drawn"
              :key="i"
              class="p-4 rounded-xl border-t-4 bg-slate-800 text-left"
              :class="d.card.isSpecial ? 'border-purple-500 bg-purple-900/10' : 'border-blue-500'"
            >
              <div class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{{ SECTORS[d.sector].name }}</div>
              <div class="font-bold text-lg leading-tight mb-2" :class="d.card.isSpecial ? 'text-purple-400' : 'text-slate-200'">{{ d.card.name }}</div>
              <div class="text-xs text-slate-400 leading-relaxed">{{ d.card.description }}</div>
            </div>
          </div>
          <button class="w-full btn-danger text-lg py-4" @click="applyEconomyEvents(pa.drawn)">Terapkan & Lanjut</button>
        </template>

        <!-- QUICKBUY_SELECT -->
        <template v-else-if="pa.step === 'QUICKBUY_SELECT'">
          <h3 class="text-2xl font-bold mb-6">Pilih {{ maxSel }} Kartu</h3>
          <div class="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar mb-6">
            <div
              v-for="c in availableCards"
              :key="c.id"
              @click="toggleQuickbuy(c.id)"
              class="p-4 rounded-xl border-2 cursor-pointer transition-all"
              :class="isSelected(c.id) ? 'border-green-500 bg-green-900/20' : 'border-slate-700 bg-slate-800/50 hover:bg-slate-800'"
            >
              <div class="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">{{ c.sector }}</div>
              <div class="font-bold text-sm leading-tight text-slate-300">{{ c.name }}</div>
            </div>
          </div>
          <div class="flex gap-4">
            <button @click="cancelAction" class="flex-1 btn-secondary">Batal</button>
            <button
              :disabled="pa.selected.length !== maxSel"
              @click="submitQuickbuy(pa.selected, pa.card)"
              class="flex-1 btn-primary disabled:opacity-40"
            >
              Ambil {{ pa.selected.length }}/{{ maxSel }}
            </button>
          </div>
        </template>

        <!-- AKUISISI_FORM -->
        <template v-else-if="pa.step === 'AKUISISI_FORM'">
          <h3 class="text-2xl font-bold mb-6">Akuisisi Saham</h3>
          <div class="flex flex-col gap-5 mb-6">
            <div>
              <label class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Target Pemain</label>
              <select v-model="akuisisiTarget" class="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-white font-medium outline-none focus:border-blue-500">
                <option v-for="p in otherPlayers" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select>
            </div>
            <div>
              <label class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Sektor</label>
              <select v-model="akuisisiSector" class="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-white font-medium outline-none focus:border-blue-500">
                <option v-for="s in SECTOR_ORDER" :key="s" :value="s">{{ SECTORS[s].name }} (Anda: {{ currentPlayer?.stocks[s] }})</option>
                <option value="reksadana">Reksadana (Anda: {{ currentPlayer?.reksadana }})</option>
              </select>
            </div>
          </div>
          <div v-if="!akuisisiValid" class="text-xs text-red-400 mb-4 p-3 bg-red-900/20 rounded-lg border border-red-900/50">
            Syarat gagal: Target tidak punya saham ini, atau saham Anda kurang dari target.
          </div>
          <div class="flex gap-4">
            <button @click="cancelAction" class="flex-1 btn-secondary">Batal</button>
            <button
              :disabled="!akuisisiValid"
              @click="submitAkuisisi(akuisisiTarget, akuisisiSector, pa.card)"
              class="flex-1 btn-primary disabled:opacity-40"
            >
              Akuisisi
            </button>
          </div>
        </template>

        <!-- TRADING_FEE_FORM -->
        <template v-else-if="pa.step === 'TRADING_FEE_FORM'">
          <h3 class="text-2xl font-bold mb-6">Bayar & Jual Semua</h3>
          <select v-model="tfSector" class="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-white font-medium outline-none focus:border-blue-500 mb-4">
            <option v-for="s in SECTOR_ORDER" :key="s" :value="s">{{ SECTORS[s].name }} (Dimiliki: {{ currentPlayer?.stocks[s] }})</option>
            <option value="reksadana">Reksadana (Dimiliki: {{ currentPlayer?.reksadana }})</option>
          </select>
          <div class="bg-yellow-900/20 border border-yellow-700/50 p-4 rounded-xl flex justify-between items-center mb-6">
            <span class="text-yellow-500 font-medium text-sm">Fee dibayarkan:</span>
            <span class="font-bold text-yellow-400 text-lg">🪙 {{ tfFee }}</span>
          </div>
          <div class="flex gap-4">
            <button @click="cancelAction" class="flex-1 btn-secondary">Batal</button>
            <button @click="submitTradingFee(tfSector, pa.card)" class="flex-1 btn-primary">Jual Semua</button>
          </div>
        </template>

        <!-- RUMOR_FORM -->
        <template v-else-if="pa.step === 'RUMOR_FORM'">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-2xl font-bold">Sebar Rumor</h3>
            <span class="text-sm font-bold px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
              Sisa poin: <span :class="rumorPointsLeft > 0 ? 'text-blue-400' : 'text-slate-500'">{{ rumorPointsLeft }}</span>/{{ RUMOR_BUDGET }}
            </span>
          </div>
          <p class="text-xs text-slate-400 mb-3">±1 = 1 poin, ±2 = 2 poin. Tiap sektor maksimal sekali per giliran.</p>
          <table class="w-full border-collapse mb-4 text-sm">
            <thead>
              <tr>
                <th class="text-left font-semibold text-slate-400 uppercase text-xs tracking-widest py-2 px-2">Sektor</th>
                <th v-for="v in [-2, -1, 1, 2]" :key="v" class="font-semibold text-slate-400 text-xs py-2 px-1 w-14 text-center">
                  {{ v > 0 ? '+' + v : v }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="s in SECTOR_ORDER" :key="s" class="border-t border-slate-800">
                <td class="py-1 pr-2 font-medium text-white whitespace-nowrap">{{ SECTORS[s].name }}</td>
                <td v-for="v in [-2, -1, 1, 2]" :key="v" class="py-1 px-1">
                  <button
                    :disabled="rumorCellDisabled(s, v)"
                    @click="toggleRumorCell(s, v)"
                    class="w-full py-2 rounded-lg font-bold border transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                    :class="rumorCellSelected(s, v) ? (v > 0 ? 'bg-green-600/30 border-green-500 text-green-400' : 'bg-red-600/30 border-red-500 text-red-400') : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'"
                  >
                    {{ v > 0 ? '+' + v : v }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="flex gap-4">
            <button @click="cancelAction" class="flex-1 btn-secondary">Batal</button>
            <button
              :disabled="!rumorValid"
              @click="submitRumor(rumorMoves, pa.card)"
              class="flex-1 btn-primary disabled:opacity-40"
            >
              Sebarkan{{ rumorMoves.length > 1 ? ` ${rumorMoves.length} rumor` : '' }}
            </button>
          </div>
        </template>

        <!-- INFO_BURSA_FORM -->
        <template v-else-if="pa.step === 'INFO_BURSA_FORM'">
          <h3 class="text-2xl font-bold mb-2">Info Bursa</h3>
          <p class="text-slate-400 mb-6 text-sm">Pilih 2 sektor untuk diintip kartu ekonominya. Anda mendapat +2 koin.</p>
          <div class="grid grid-cols-2 gap-3 mb-6">
            <button
              v-for="s in SECTOR_ORDER"
              :key="s"
              @click="toggleInfoBursa(s)"
              class="py-3 rounded-lg font-bold border transition-colors"
              :class="infoBursaSectors.includes(s) ? 'bg-blue-600/30 border-blue-500 text-blue-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'"
            >
              {{ SECTORS[s].name }}
            </button>
          </div>
          <div class="flex gap-4">
            <button @click="cancelAction" class="flex-1 btn-secondary">Batal</button>
            <button
              :disabled="infoBursaSectors.length !== 2"
              @click="submitInfoBursa(infoBursaSectors, pa.card)"
              class="flex-1 btn-primary disabled:opacity-40"
            >
              Intip ({{ infoBursaSectors.length }}/2)
            </button>
          </div>
        </template>

        <!-- INFO_BURSA_REVEAL -->
        <template v-else-if="pa.step === 'INFO_BURSA_REVEAL'">
          <h3 class="text-2xl font-bold mb-2 text-center">Bocoran Pasar</h3>
          <p class="text-slate-400 mb-6 text-center text-sm">Informasi eksklusif hanya untuk Anda.</p>
          <div class="flex gap-4 mb-8">
            <div
              v-for="(c, i) in pa.cards"
              :key="i"
              class="flex-1 p-5 rounded-xl border-t-4 bg-slate-800 text-left"
              :class="c?.isSpecial ? 'border-purple-500 bg-purple-900/10' : 'border-slate-500'"
            >
              <div class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{{ SECTORS[c?.sector]?.name || '?' }}</div>
              <div class="font-bold text-lg leading-tight" :class="c?.isSpecial ? 'text-purple-400' : 'text-slate-200'">{{ c?.name || '?' }}</div>
            </div>
          </div>
          <button class="w-full btn-primary text-lg py-4" @click="closeInfoBursa">Selesai</button>
        </template>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useGame } from '~/composables/useGame'

const {
  state, currentPlayer, cancelAction, saveAction, activateAction,
  submitQuickbuy, submitAkuisisi, submitTradingFee, submitRumor,
  submitInfoBursa, closeInfoBursa, applyEconomyEvents,
  canAct, mpEnabled,
  SECTOR_ORDER, SECTORS, SECTOR_META
} = useGame()

const pa = computed(() => state.pendingAction)

function getSectorColor(sector: string) {
  const colors: Record<string, string> = {
    'consumer': 'bg-blue-500', 'tambang': 'bg-red-500', 'keuangan': 'bg-yellow-500',
    'agrikultur': 'bg-green-500', 'reksadana': 'bg-cyan-500'
  }
  return colors[sector] || 'bg-slate-500'
}
function getSectorTextColor(sector: string) {
  const colors: Record<string, string> = {
    'consumer': 'text-blue-400', 'tambang': 'text-red-400', 'keuangan': 'text-yellow-400',
    'agrikultur': 'text-green-400', 'reksadana': 'text-cyan-400'
  }
  return colors[sector] || 'text-slate-400'
}

// Quickbuy
const availableCards = computed(() => state.currentActionCards.filter(c => c.id !== pa.value?.card?.id))
const maxSel = computed(() => Math.min(2, availableCards.value.length))
function isSelected(id: string) { return pa.value?.selected?.includes(id) }
function toggleQuickbuy(id: string) {
  let n = [...(pa.value?.selected || [])]
  if (isSelected(id)) n = n.filter(x => x !== id)
  else if (n.length < maxSel.value) n.push(id)
  state.pendingAction = { ...pa.value, selected: n }
}

// Akuisisi
const akuisisiTarget = ref(state.players.find(p => p.id !== currentPlayer.value?.id)?.id || 0)
const akuisisiSector = ref('consumer')
const otherPlayers = computed(() => state.players.filter(p => p.id !== currentPlayer.value?.id))
const akuisisiValid = computed(() => {
  const t = state.players.find(p => p.id === akuisisiTarget.value)
  if (!t) return false
  if (akuisisiSector.value === 'reksadana') return t.reksadana > 0
  return t.stocks[akuisisiSector.value as any] > 0 && (currentPlayer.value?.stocks[akuisisiSector.value as any] || 0) >= t.stocks[akuisisiSector.value as any]
})

// Trading Fee
const tfSector = ref('consumer')
const tfFee = computed(() => {
  if (!currentPlayer.value) return 0
  return tfSector.value === 'reksadana' ? currentPlayer.value.reksadana : currentPlayer.value.stocks[tfSector.value as any]
})

// Rumor — 2 poin per giliran: ±1 = 1 poin, ±2 = 2 poin, tiap sektor maks. sekali.
const RUMOR_BUDGET = 2
const rumorSelections = ref<Record<string, number>>({})
const rumorPointsUsed = computed(() =>
  (Object.values(rumorSelections.value) as number[]).reduce((sum, d) => sum + Math.abs(d), 0)
)
const rumorPointsLeft = computed(() => RUMOR_BUDGET - rumorPointsUsed.value)
const rumorMoves = computed(() =>
  (Object.entries(rumorSelections.value) as [string, number][]).map(([sector, delta]) => ({ sector, delta }))
)
const rumorValid = computed(() => rumorMoves.value.length > 0)
function rumorPriceValid(sector: string, delta: number) {
  const steps = SECTORS[sector as any].steps
  const idx = steps.indexOf(state.stockPrices[sector as any])
  return idx + delta >= 0 && idx + delta < steps.length
}
function rumorCellSelected(sector: string, delta: number) {
  return rumorSelections.value[sector] === delta
}
function rumorCellDisabled(sector: string, delta: number) {
  if (rumorCellSelected(sector, delta)) return false // izinkan batal pilih
  if (!rumorPriceValid(sector, delta)) return true // akan memicu crash/split
  const current = rumorSelections.value[sector]
  const usedElsewhere = rumorPointsUsed.value - (current ? Math.abs(current) : 0)
  return usedElsewhere + Math.abs(delta) > RUMOR_BUDGET
}
function toggleRumorCell(sector: string, delta: number) {
  if (rumorSelections.value[sector] === delta) delete rumorSelections.value[sector]
  else rumorSelections.value[sector] = delta
}
// Reset pilihan tiap kali form Rumor dibuka.
watch(() => pa.value?.step, (step: string | undefined) => {
  if (step === 'RUMOR_FORM') rumorSelections.value = {}
})

// Info Bursa
const infoBursaSectors = ref<string[]>([])
function toggleInfoBursa(s: string) {
  if (infoBursaSectors.value.includes(s)) infoBursaSectors.value = infoBursaSectors.value.filter(x => x !== s)
  else if (infoBursaSectors.value.length < 2) infoBursaSectors.value.push(s)
}
</script>

<style scoped>
.modal-enter-active, .modal-leave-active {
  transition: opacity 0.3s ease;
}
.modal-enter-from, .modal-leave-to {
  opacity: 0;
}
</style>
