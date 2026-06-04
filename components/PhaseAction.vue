<template>
  <div class="glass-panel p-6 h-fit flex flex-col animate-slide-up">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-slate-200 flex items-center gap-2">
        <svg class="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
        Fase Aksi
      </h2>
      <div class="bg-slate-800 px-5 py-2.5 rounded-xl text-green-400 font-bold border border-green-500/20 shadow-inner flex items-center gap-3">
        <span class="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        Giliran: {{ currentPlayer?.name }}
      </div>
    </div>

    <div v-if="currentPlayer?.isBot" class="bg-purple-900/20 border border-purple-500/25 rounded-2xl p-5 mb-6 flex items-center gap-4 animate-pulse">
      <div class="text-3xl animate-bounce">🤖</div>
      <div>
        <h3 class="font-bold text-purple-300">{{ currentPlayer?.name }} sedang berpikir...</h3>
        <p class="text-xs text-slate-400">Bot sedang memilih kartu aksi terbaik dan mengevaluasi taktik.</p>
      </div>
    </div>

    <div 
      class="flex gap-4 overflow-x-auto pb-4 custom-scrollbar flex-1 items-start relative"
      :class="currentPlayer?.isBot ? 'pointer-events-none opacity-50' : ''"
    >
      <div
        v-for="card in state.currentActionCards"
        :key="card.id"
        @click="selectAction(card)"
        class="action-card mt-2 shrink-0 w-[180px] h-[260px]"
      >
        <div class="absolute top-0 left-0 w-full h-1" :class="getSectorColor(card.sector)" />
        <div class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">{{ card.sector }}</div>
        <div class="font-bold text-lg leading-tight pb-3 border-b border-slate-700 mb-3 text-slate-200">{{ card.name }}</div>
        <div class="text-xs text-slate-400 leading-relaxed flex-1 overflow-y-auto custom-scrollbar">{{ card.description }}</div>
        <div class="mt-3 flex items-center gap-1 text-[10px] text-slate-600 font-bold uppercase">
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"/></svg>
          Klik untuk pilih
        </div>
      </div>
    </div>

    <div class="mt-4 text-center text-sm text-slate-500">
      {{ state.currentActionCards.length }} kartu tersisa di meja
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGame } from '~/composables/useGame'

const { state, currentPlayer, selectAction } = useGame()

function getSectorColor(sector: string) {
  const colors: Record<string, string> = {
    'consumer': 'bg-blue-500',
    'tambang': 'bg-red-500',
    'keuangan': 'bg-yellow-500',
    'agrikultur': 'bg-green-500',
    'reksadana': 'bg-cyan-500'
  }
  return colors[sector] || 'bg-slate-500'
}
</script>
