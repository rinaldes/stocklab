<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
    <!-- Background effects -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-10 left-1/4 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl animate-float" />
      <div class="absolute bottom-10 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-float" style="animation-delay: 3s" />
    </div>

    <h1 class="text-5xl md:text-7xl font-black mb-12 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-600 relative z-10">
      HASIL AKHIR
    </h1>

    <div class="glass-panel p-8 max-w-2xl w-full shadow-2xl relative z-10 overflow-hidden">
      <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-400 to-amber-600" />

      <div class="flex flex-col gap-3">
        <div
          v-for="(s, i) in scores"
          :key="s.id"
          class="flex justify-between items-center p-5 rounded-2xl transition-all"
          :class="i === 0 ? 'bg-gradient-to-r from-yellow-500/20 to-amber-600/20 border border-yellow-500/50 scale-105 shadow-lg' : 'bg-slate-800/50 border border-slate-800'"
        >
          <div class="flex items-center gap-4">
            <div
              class="w-12 h-12 rounded-full flex items-center justify-center font-black text-xl"
              :class="i === 0 ? 'bg-yellow-500 text-yellow-900 shadow-lg shadow-yellow-500/30' : 'bg-slate-700 text-slate-400'"
            >
              {{ i + 1 }}
            </div>
            <div>
              <div class="text-2xl font-bold" :class="i === 0 ? 'text-yellow-400' : 'text-slate-200'">{{ s.name }}</div>
              <div class="text-xs text-slate-500 mt-1">
                🪙 {{ s.coins }} | Saham: {{ totalStocks(s) }} | Reksadana: {{ s.reksadana }}
                <span v-if="s.debt > 0" class="text-red-400 ml-2">Utang: {{ s.debt }}</span>
              </div>
            </div>
          </div>
          <div class="text-right">
            <div class="text-3xl font-black" :class="i === 0 ? 'text-yellow-400' : 'text-slate-300'">{{ s.score }}</div>
            <div class="text-xs text-slate-500">Koin</div>
          </div>
        </div>
      </div>
    </div>

    <button
      @click="reload"
      class="mt-12 text-slate-400 hover:text-white transition-colors font-medium flex items-center gap-2 relative z-10"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
      Main Ulang
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGame } from '~/composables/useGame'

const { state, reksadanaPrice, SECTOR_ORDER } = useGame()

const scores = computed(() => {
  return state.players.map(p => {
    let sc = p.coins + p.reksadana * reksadanaPrice.value - p.debt * 13
    SECTOR_ORDER.forEach(sec => sc += p.stocks[sec] * state.stockPrices[sec])
    return { ...p, score: sc }
  }).sort((a, b) => b.score - a.score || a.orderCard - b.orderCard)
})

function totalStocks(p: any) {
  return SECTOR_ORDER.reduce((acc, sec) => acc + p.stocks[sec], 0)
}

function reload() {
  window.location.reload()
}
</script>
