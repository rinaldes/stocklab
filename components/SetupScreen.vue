<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
    <!-- Animated background elements -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-20 left-20 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-float" />
      <div class="absolute bottom-20 right-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-float" style="animation-delay: 2s" />
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-3xl" />
    </div>

    <div class="relative z-10 text-center mb-10 justify-center">
      <div class="w-full flex justify-center">
        <img src="/image/logo2.PNG" alt="Logo" class="w-48 h-48 mb-4">
      </div>
     
    </div>

    <div class="glass-panel p-8 max-w-md w-full relative z-10 shadow-2xl">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-bold text-slate-200">Daftar Pemain</h2>
        <span class="text-sm font-bold text-slate-500 bg-slate-800 px-3 py-1 rounded-full">{{ players.length }}/5</span>
      </div>

      <TransitionGroup name="list" tag="div" class="flex flex-col gap-3 mb-4">
        <div v-for="(p, i) in players" :key="i" class="flex items-center gap-2.5 group">
          <div class="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-slate-400 text-sm shrink-0">
            {{ i + 1 }}
          </div>
          <input
            v-model="p.name"
            class="flex-1 min-w-0 bg-slate-800/50 border border-slate-700 rounded-xl px-4 h-12 text-white outline-none focus:border-blue-500 focus:bg-slate-800 transition-all"
            placeholder="Nama pemain"
          />
          <button
            @click="p.isBot = !p.isBot"
            class="h-12 px-3.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 shrink-0"
            :class="p.isBot ? 'bg-purple-500/20 border-purple-500 text-purple-300' : 'bg-slate-800/30 border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500'"
            title="Toggle Bot"
          >
            <span>🤖</span>
            <span>Bot</span>
          </button>
          <button
            v-if="players.length > 2"
            @click="removePlayer(i)"
            class="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shrink-0"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
      </TransitionGroup>

      <button
        v-if="players.length < 5"
        @click="addPlayer"
        class="w-full py-3 border border-dashed border-slate-700 rounded-xl text-slate-500 hover:text-slate-300 hover:border-slate-500 hover:bg-slate-800/50 transition-all font-medium flex items-center justify-center gap-2"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
        Tambah Pemain
      </button>

      <button
        :disabled="players.length < 2"
        @click="$emit('start', players)"
        class="w-full mt-6 btn-success text-lg py-4 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        MULAI PERMAINAN
      </button>

      <button
        @click="$emit('online')"
        class="w-full mt-3 py-3.5 rounded-xl border border-blue-500/40 text-blue-300 font-bold hover:bg-blue-500/10 transition-colors flex items-center justify-center gap-2"
      >
        <span>🌐</span> Main Online (Buat / Gabung Room)
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineEmits(['start', 'online'])

interface PlayerSetup {
  name: string
  isBot: boolean
}

const players = ref<PlayerSetup[]>([
  { name: 'Pemain 1', isBot: false },
  { name: 'Pemain 2', isBot: false },
  { name: 'Pemain 3', isBot: true }
])

function addPlayer() {
  if (players.value.length < 5) {
    players.value.push({
      name: `Pemain ${players.value.length + 1}`,
      isBot: false
    })
  }
}

function removePlayer(idx: number) {
  if (players.value.length > 2) {
    players.value.splice(idx, 1)
  }
}
</script>

<style scoped>
.list-enter-active, .list-leave-active {
  transition: all 0.3s ease;
}
.list-enter-from, .list-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
