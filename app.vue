<template>
  <div class="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
    <Transition name="fade" mode="out-in">
      <LobbyScreen v-if="state.phase === 'setup' && onlineMode" @back="exitOnline" />

      <SetupScreen v-else-if="state.phase === 'setup'" @start="startGame" @online="onlineMode = true" />

      <EndScreen v-else-if="state.phase === 'end'" />

      <div v-else class="min-h-screen flex flex-col">
        <!-- Header -->
        <header class="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 p-4 sticky top-0 z-20">
          <div class="max-w-[1600px] mx-auto flex flex-col md:flex-row md:justify-end items-center gap-4 relative">
            <div class="font-black text-2xl text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500 tracking-wider flex items-center gap-3 md:absolute md:left-1/2 md:-translate-x-1/2">
              <img src="/image/logo.png" alt="Bull Run logo" class="w-9 h-9 object-contain" />
              <span>BULLRUN</span>
              <span class="text-sm text-slate-500 font-bold bg-slate-800 px-3 py-1 rounded-full border border-slate-700">Ronde {{ state.round }}</span>
            </div>

            <!-- Phase Stepper -->
            <div class="flex items-center gap-1 text-xs font-bold uppercase tracking-wider bg-slate-950 px-4 py-2 rounded-xl border border-slate-800">
              <div class="flex items-center gap-2" :class="state.phase === 'bidding' ? 'text-blue-400' : 'text-slate-600'">
                <span class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] border" :class="state.phase === 'bidding' ? 'border-blue-400 bg-blue-400/10' : 'border-slate-700'">1</span>
                Bidding
              </div>
              <svg class="w-4 h-4 text-slate-700 mx-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
              <div class="flex items-center gap-2" :class="state.phase === 'action' ? 'text-blue-400' : 'text-slate-600'">
                <span class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] border" :class="state.phase === 'action' ? 'border-blue-400 bg-blue-400/10' : 'border-slate-700'">2</span>
                Aksi
              </div>
              <svg class="w-4 h-4 text-slate-700 mx-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
              <div class="flex items-center gap-2" :class="state.phase === 'sell' ? 'text-blue-400' : 'text-slate-600'">
                <span class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] border" :class="state.phase === 'sell' ? 'border-blue-400 bg-blue-400/10' : 'border-slate-700'">3</span>
                Jual
              </div>
              <svg class="w-4 h-4 text-slate-700 mx-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
              <div class="flex items-center gap-2" :class="state.phase === 'economy' ? 'text-blue-400' : 'text-slate-600'">
                <span class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] border" :class="state.phase === 'economy' ? 'border-blue-400 bg-blue-400/10' : 'border-slate-700'">4</span>
                Ekonomi
              </div>
            </div>
          </div>
        </header>

        <!-- Online status / turn banner -->
        <div
          v-if="mpEnabled"
          class="border-b px-4 py-2.5 text-sm font-bold flex items-center justify-center gap-3 relative"
          :class="canAct ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-900/60 border-slate-800 text-slate-400'"
        >
          <span class="absolute left-4 text-xs font-mono text-slate-500 hidden sm:block">Room {{ room.roomCode.value }}</span>
          <template v-if="canAct">🎯 Giliran kamu — silakan bergerak!</template>
          <template v-else><span class="animate-pulse">⏳ Menunggu giliran {{ turnName }}…</span></template>
          <button @click="exitOnline" class="absolute right-4 text-xs text-slate-500 hover:text-red-400 transition-colors font-medium">Keluar</button>
        </div>

        <!-- Main Content -->
        <main class="flex-1 flex flex-col xl:flex-row p-4 gap-6 overflow-hidden max-w-[1600px] w-full mx-auto">
          <!-- Left Panel -->
          <div class="w-full xl:w-8/12 flex flex-col gap-6">
            <!-- Sector Board -->
            <div class="grid grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-4">
              <SectorCard :sec="state.sectorLayout[0]" />
              <SectorCard :sec="state.sectorLayout[1]" />

              <!-- Reksadana Center Card -->
              <div class="col-span-2 lg:col-span-1 glass-panel p-4 flex flex-col items-center justify-center text-center relative overflow-hidden group">
                <div class="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div class="w-12 h-12 rounded-full bg-cyan-500/20 flex items-center justify-center mb-3">
                  <svg class="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                </div>
                <h3 class="font-bold text-sm uppercase tracking-widest text-cyan-400 mb-2">Reksa Dana</h3>
                <div class="text-5xl font-black text-white mb-1">{{ reksadanaPrice }}</div>
                <div class="text-[10px] text-cyan-400/70 font-medium">(Tambang + Keuangan) / 2</div>
              </div>

              <SectorCard :sec="state.sectorLayout[2]" />
              <SectorCard :sec="state.sectorLayout[3]" />
            </div>

            <!-- Phase Content -->
            <div class="flex-1 min-h-[300px] transition-opacity" :class="gate">
              <Transition name="slide-up" mode="out-in">
                <PhaseBidding v-if="state.phase === 'bidding'" />
                <PhaseAction v-else-if="state.phase === 'action'" />
                <PhaseSell v-else-if="state.phase === 'sell'" />
                <PhaseEconomy v-else-if="state.phase === 'economy'" />
              </Transition>
            </div>
          </div>

          <!-- Right Panel -->
          <div class="w-full xl:w-4/12 flex flex-col gap-6">
            <div class="flex flex-col gap-3 transition-opacity" :class="gate">
              <PlayerCard
                v-for="(p, i) in state.players"
                :key="p.id"
                :player="p"
                :index="i"
              />
            </div>
            <GameLog />
          </div>
        </main>

        <ActionModal />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, computed } from 'vue'
import { useGame } from '~/composables/useGame'
import { useRoom } from '~/composables/useRoom'

const { state, startGame, reksadanaPrice, canAct, mpEnabled, currentPlayer } = useGame()
const room = useRoom()

// Toggles the lobby (online) vs. the local hot-seat setup screen.
const onlineMode = ref(false)
function exitOnline() {
  room.leaveRoom()
  onlineMode.value = false
}

// Whose turn is it, and may this client interact right now?
const turnName = computed(() => currentPlayer.value?.name || '')
const gate = computed(() => (mpEnabled.value && !canAct.value ? 'pointer-events-none opacity-60 select-none' : ''))

// Warn before a refresh/close would wipe an in-progress game.
// The game lives only in memory, so reloading resets it. Browsers show
// their own native "Reload site?" dialog — cancelling it aborts the refresh.
function handleBeforeUnload(e: BeforeUnloadEvent) {
  if (state.phase !== 'setup' && state.phase !== 'end') {
    e.preventDefault()
    e.returnValue = ''
  }
}

onMounted(() => window.addEventListener('beforeunload', handleBeforeUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', handleBeforeUnload))
</script>

<style>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.4s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active, .slide-up-leave-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.slide-up-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}
</style>
