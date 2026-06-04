<template>
  <div class="glass-panel p-5 flex flex-col relative overflow-hidden group transition-all duration-500 hover:border-slate-700">
    <!-- Sector accent line -->
    <div class="absolute top-0 left-0 w-full h-1" :class="meta.bg" />

    <div class="flex justify-between items-start mb-4">
      <div class="flex items-center gap-2">
        <span class="text-2xl">{{ meta.icon }}</span>
        <h3 class="font-bold text-lg uppercase tracking-wider text-slate-200">{{ def.name }}</h3>
      </div>
      <div v-if="state.splitTokens[sec] > 0" class="bg-yellow-400/20 text-yellow-400 text-xs px-2 py-1 rounded-lg font-bold border border-yellow-400/30">
        SPLIT x{{ state.splitTokens[sec] }}
      </div>
    </div>

    <!-- Price Track -->
    <div class="flex items-center justify-between mb-6 relative">
      <div class="absolute top-1/2 left-0 w-full h-0.5 bg-slate-800 -translate-y-1/2" />
      <div class="flex items-center gap-1 relative z-10 w-full justify-between">
        <div
          v-for="step in def.steps"
          :key="step"
          class="price-dot"
          :class="step === state.stockPrices[sec] ? 'price-dot-active' : 'price-dot-inactive'"
        >
          {{ step }}
        </div>
      </div>
    </div>

    <div class="mt-auto flex items-center justify-between text-xs">
      <span class="text-slate-500 font-medium">Kartu Ekonomi</span>
      <span class="font-mono bg-slate-800 px-3 py-1.5 rounded-lg text-slate-300 border border-slate-700">
        {{ state.economicDecks[sec].length }} sisa
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGame } from '~/composables/useGame'

const props = defineProps<{ sec: string }>()
const { state, SECTORS, SECTOR_META } = useGame()

const sec = props.sec as any
const def = SECTORS[sec]
const meta = SECTOR_META[sec]
</script>
