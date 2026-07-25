<template>
  <div class="glass-panel p-5 flex-1 flex flex-col min-h-[250px]">
    <h3 class="font-bold text-slate-500 mb-3 uppercase text-xs tracking-widest border-b border-slate-800 pb-2 flex items-center gap-2">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
      Log Peristiwa
    </h3>
    <div ref="scrollContainer" class="overflow-y-auto flex-1 flex flex-col gap-2 pr-2 custom-scrollbar">
      <TransitionGroup name="log">
        <div
          v-for="(log, i) in state.log"
          :key="i"
          class="text-sm py-2 px-3 rounded-lg transition-colors hover:bg-slate-800/50"
          :class="getLogColor(log)"
        >
          {{ log }}
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useGame } from '~/composables/useGame'

const { state } = useGame()
const scrollContainer = ref<HTMLElement>()

function getLogColor(log: string) {
  if (log.includes('💀') || log.includes('🔴') || log.includes('CRASH')) return 'text-red-400 bg-red-500/5'
  if (log.includes('✂️') || log.includes('SPLIT')) return 'text-yellow-400 bg-yellow-500/5'
  if (log.includes('🟢') || log.includes('💰') || log.includes('📈')) return 'text-green-400 bg-green-500/5'
  if (log.includes('💳') || log.includes('💸')) return 'text-orange-400 bg-orange-500/5'
  if (log.includes('⚡') || log.includes('🤝')) return 'text-blue-400 bg-blue-500/5'
  return 'text-slate-400'
}

watch(() => state.log.length, async () => {
  await nextTick()
  const el = scrollContainer.value
  if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
})
</script>

<style scoped>
.log-enter-active, .log-leave-active {
  transition: all 0.3s ease;
}
.log-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
