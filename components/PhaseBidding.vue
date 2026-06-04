<template>
  <div class="glass-panel p-10 flex flex-col items-center justify-center h-full animate-slide-up">
    <div v-if="player?.isBot" class="text-center py-6">
      <div class="w-20 h-20 bg-purple-500/10 border-2 border-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
        <span class="text-4xl animate-bounce">🤖</span>
      </div>
      <h2 class="text-3xl mb-2 text-purple-300"><span class="font-bold">{{ player.name }}</span> (Bot)</h2>
      <p class="text-slate-400 mb-8 max-w-md">Sedang menganalisis pasar saham dan menentukan koin lelang...</p>
    </div>

    <div v-else-if="!ready" class="text-center">
      <div class="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
        <span class="text-4xl">👤</span>
      </div>
      <h2 class="text-3xl mb-2 text-slate-200">Giliran <span class="font-bold text-white">{{ player.name }}</span></h2>
      <p class="text-slate-500 mb-8 max-w-md">Silakan oper perangkat ke {{ player.name }} untuk melakukan bidding rahasia.</p>
      <button class="btn-primary px-8 py-3 text-lg" @click="ready = true">
        Saya {{ player.name }}
      </button>
    </div>

    <div v-else class="w-full max-w-md text-center">
      <h2 class="text-2xl mb-2 text-slate-300">Lelang Urutan</h2>
      <p class="text-slate-400 mb-8">Koin tersedia: <span class="font-bold text-yellow-400 text-xl">{{ player.coins }} 🪙</span></p>

      <div class="relative mb-8">
        <input
          type="range"
          :min="Math.min(1, maxBid)"
          :max="maxBid"
          v-model.number="bid"
          class="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
        <div class="flex justify-between text-xs text-slate-600 mt-2 font-mono">
          <span>1</span>
          <span>{{ Math.floor(maxBid / 2) }}</span>
          <span>{{ maxBid }}</span>
        </div>
      </div>

      <div class="text-7xl font-black mb-10 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
        {{ bid }}
        <span class="text-xl text-slate-600 font-medium">Koin</span>
      </div>

      <button
        class="btn-success text-xl py-4 px-12 w-full"
        @click="submit"
      >
        Konfirmasi Bid
      </button>
    </div>

    <!-- Action Cards Preview -->
    <div class="w-full mt-10 pt-8 border-t border-slate-800">
      <h3 class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Preview Kartu Aksi Ronde Ini</h3>
      <div class="flex gap-3 overflow-x-auto pb-2 custom-scrollbar justify-center">
        <div
          v-for="card in state.currentActionCards"
          :key="card.id"
          class="action-card shrink-0 w-[140px] h-[200px] pointer-events-none opacity-60 relative text-left"
        >
          <div class="absolute top-0 left-0 w-full h-1" :class="getSectorColor(card.sector)" />
          <div class="text-[8px] font-bold text-slate-500 uppercase tracking-widest mb-1">{{ card.sector }}</div>
          <div class="font-bold text-sm leading-tight pb-1.5 border-b border-slate-700 mb-1.5 text-slate-200">{{ card.name }}</div>
          <div class="text-[10px] text-slate-400 leading-normal overflow-y-auto max-h-20 custom-scrollbar">{{ card.description }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGame } from '~/composables/useGame'

const { state, currentPlayer, submitBid } = useGame()

const player = computed(() => currentPlayer.value)
const ready = ref(false)
const bid = ref(1)

const maxBid = computed(() => Math.max(0, player.value?.coins || 0))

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

function submit() {
  if (player.value) {
    submitBid(player.value.id, bid.value)
    ready.value = false
    bid.value = 1
  }
}
</script>
