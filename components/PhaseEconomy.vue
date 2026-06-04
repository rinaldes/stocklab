<template>
  <div class="glass-panel p-10 flex flex-col items-center justify-center h-full animate-slide-up text-center">
    <div class="w-24 h-24 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-red-500/20 animate-pulse-slow">
      <svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
    </div>
    <h2 class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-rose-500 mb-4">Fase Ekonomi</h2>
    <p class="mb-10 text-slate-400 max-w-md text-lg">Buka kartu ekonomi untuk melihat pergerakan pasar saham ronde ini.</p>
    <button
      @click="prepareEconomy"
      class="bg-gradient-to-r from-red-600 to-rose-700 px-12 py-5 rounded-2xl font-bold text-xl shadow-lg shadow-red-900/30 hover:scale-105 hover:from-red-500 hover:to-rose-600 transition-all flex items-center gap-3"
    >
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
      BUKA KARTU EKONOMI
    </button>
  </div>
</template>

<script setup lang="ts">
import { useGame } from '~/composables/useGame'

const { prepareEconomy } = useGame()
</script>
