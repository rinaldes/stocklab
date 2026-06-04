<template>
  <div class="glass-panel p-8 h-full flex flex-col animate-slide-up">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-slate-200 flex items-center gap-2">
        <svg class="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        Fase Jual
      </h2>
      <div class="bg-slate-800 px-5 py-2 rounded-xl font-bold text-yellow-400 border border-yellow-500/20 flex items-center gap-2">
        <span class="text-lg">🪙</span>
        {{ currentPlayer?.coins }}
      </div>
    </div>

    <div v-if="currentPlayer?.isBot" class="bg-purple-900/20 border border-purple-500/25 rounded-2xl p-5 mb-6 flex items-center gap-4 animate-pulse">
      <div class="text-3xl animate-bounce">🤖</div>
      <div>
        <h3 class="font-bold text-purple-300">{{ currentPlayer?.name }} sedang berpikir...</h3>
        <p class="text-xs text-slate-400">Bot sedang menimbang apakah perlu menjual saham untuk mendapatkan koin.</p>
      </div>
    </div>

    <div :class="currentPlayer?.isBot ? 'pointer-events-none opacity-40' : ''" class="flex-1 flex flex-col">
      <div class="flex flex-col md:flex-row gap-4 mb-6">
        <div class="flex-1">
          <label class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Pilih Sektor</label>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
          <button
            v-for="s in SECTOR_ORDER"
            :key="s"
            @click="selectedSector = s"
            class="p-3 rounded-xl border text-left transition-all"
            :class="selectedSector === s ? SECTOR_META[s].light + ' ' + SECTOR_META[s].border + ' ' + SECTOR_META[s].text : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'"
          >
            <div class="text-xs font-bold uppercase">{{ SECTORS[s].name }}</div>
            <div class="text-lg font-black">{{ currentPlayer?.stocks[s] }}</div>
          </button>
          <button
            @click="selectedSector = 'reksadana'"
            class="p-3 rounded-xl border text-left transition-all"
            :class="selectedSector === 'reksadana' ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'"
          >
            <div class="text-xs font-bold uppercase">Reksadana</div>
            <div class="text-lg font-black">{{ currentPlayer?.reksadana }}</div>
          </button>
        </div>
      </div>
    </div>

    <div class="flex items-center gap-4 mb-6 bg-slate-800/50 p-4 rounded-xl border border-slate-700">
      <div class="flex-1">
        <label class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Jumlah</label>
        <div class="flex items-center gap-3">
          <button @click="amount = Math.max(0, amount - 1)" class="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center hover:bg-slate-600 transition-colors text-white font-bold">-</button>
          <input
            type="number"
            min="0"
            :max="maxAmount"
            v-model.number="amount"
            class="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-center font-bold text-xl text-white outline-none focus:border-blue-500"
          />
          <button @click="amount = Math.min(maxAmount, amount + 1)" class="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center hover:bg-slate-600 transition-colors text-white font-bold">+</button>
        </div>
      </div>
      <div class="text-right">
        <div class="text-xs text-slate-500 mb-1">Total Penjualan</div>
        <div class="text-2xl font-black text-emerald-400">{{ totalValue }} 🪙</div>
      </div>
    </div>

    <div class="flex gap-4 mt-auto">
      <button
        :disabled="amount === 0"
        @click="sell"
        class="btn-success flex-1 text-lg py-4 disabled:opacity-40"
      >
        Jual Saham
      </button>
      <button
        @click="passSell"
        class="btn-secondary flex-1 text-lg py-4"
      >
        Lewati
      </button>
    </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useGame } from '~/composables/useGame'

const { state, currentPlayer, sellStock, passSell, reksadanaPrice, SECTOR_ORDER, SECTORS, SECTOR_META } = useGame()

const selectedSector = ref('consumer')
const amount = ref(0)

const maxAmount = computed(() => {
  if (!currentPlayer.value) return 0
  return selectedSector.value === 'reksadana'
    ? currentPlayer.value.reksadana
    : currentPlayer.value.stocks[selectedSector.value as any]
})

const totalValue = computed(() => {
  if (!currentPlayer.value) return 0
  const price = selectedSector.value === 'reksadana'
    ? reksadanaPrice.value
    : state.stockPrices[selectedSector.value as any]
  return amount.value * price
})

watch(selectedSector, () => { amount.value = 0 })

function sell() {
  if (amount.value > 0) {
    sellStock(selectedSector.value, amount.value)
    amount.value = 0
  }
}
</script>
