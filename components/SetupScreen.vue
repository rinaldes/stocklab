<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
    <!-- Animated background elements -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-20 left-20 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-float" />
      <div class="absolute bottom-20 right-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-float" style="animation-delay: 2s" />
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-3xl" />
    </div>

    <div class="relative z-10 text-center mb-10">
      <h1 class="text-7xl font-black mb-4 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400 tracking-tight">
        STOCKLAB
      </h1>
      <p class="text-slate-400 text-lg font-medium">Simulasi Pasar Saham Multiplayer</p>
    </div>

    <div class="glass-panel p-8 max-w-md w-full relative z-10 shadow-2xl">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-bold text-slate-200">Daftar Pemain</h2>
        <span class="text-sm font-bold text-slate-500 bg-slate-800 px-3 py-1 rounded-full">{{ names.length }}/5</span>
      </div>

      <TransitionGroup name="list" tag="div" class="flex flex-col gap-3 mb-4">
        <div v-for="(name, i) in names" :key="i" class="flex items-center gap-3 group">
          <div class="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-slate-400 text-sm shrink-0">
            {{ i + 1 }}
          </div>
          <input
            v-model="names[i]"
            class="flex-1 bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 focus:bg-slate-800 transition-all"
            placeholder="Nama pemain"
          />
          <button
            v-if="names.length > 2"
            @click="removePlayer(i)"
            class="w-10 h-10 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shrink-0"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
      </TransitionGroup>

      <button
        v-if="names.length < 5"
        @click="addPlayer"
        class="w-full py-3 border border-dashed border-slate-700 rounded-xl text-slate-500 hover:text-slate-300 hover:border-slate-500 hover:bg-slate-800/50 transition-all font-medium flex items-center justify-center gap-2"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
        Tambah Pemain
      </button>

      <button
        :disabled="names.length < 2"
        @click="$emit('start', names)"
        class="w-full mt-6 btn-success text-lg py-4 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        MULAI PERMAINAN
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineEmits(['start'])

const names = ref(['Pemain 1', 'Pemain 2', 'Pemain 3'])

function addPlayer() {
  if (names.value.length < 5) {
    names.value.push(`Pemain ${names.value.length + 1}`)
  }
}

function removePlayer(idx: number) {
  if (names.value.length > 2) {
    names.value.splice(idx, 1)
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
