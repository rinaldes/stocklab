<template>
  <div
    class="glass-panel p-5 transition-all duration-300"
    :class="isTurn ? 'border-green-500/40 border-glow-green scale-[1.02]' : 'opacity-90 hover:opacity-100'"
  >
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-3">
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg shrink-0"
          :class="isTurn ? 'bg-green-500 text-slate-900 shadow-lg shadow-green-500/30' : 'bg-slate-800 text-slate-500'"
        >
          {{ player.orderCard }}
        </div>
        <div>
          <div class="font-bold text-lg text-slate-200 flex items-center gap-1.5">
            {{ player.name }}
            <span v-if="player.isBot" class="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/30 uppercase tracking-widest font-black">Bot</span>
          </div>
          <div v-if="isTurn" class="text-xs text-green-400 font-bold uppercase tracking-wider flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Giliran
          </div>
        </div>
      </div>
      <div
        class="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 px-4 py-2 rounded-xl transition-colors"
        :class="isTurn ? 'cursor-pointer hover:bg-yellow-500/20 select-none' : ''"
        @click="isTurn && (revealCoins = !revealCoins)"
      >
        <span class="text-lg">🪙</span>
        <span class="font-black text-xl text-yellow-400">{{ isTurn && revealCoins ? player.coins : '?' }}</span>
      </div>
    </div>

    <!-- Stock Grid -->
    <div class="grid grid-cols-5 gap-2">
      <div
        v-for="s in stockList"
        :key="s.k"
        class="flex flex-col items-center py-2.5 rounded-xl border transition-colors"
        :class="s.light + ' ' + s.border"
      >
        <span class="text-[10px] font-bold uppercase tracking-wider mb-1" :class="s.text">{{ s.label }}</span>
        <span class="font-black text-xl text-slate-200">{{ player.stocks[s.k as Sector] }}</span>
      </div>
      <div class="flex flex-col items-center py-2.5 rounded-xl border border-cyan-500/20 bg-cyan-500/10">
        <span class="text-[10px] font-bold text-cyan-400 uppercase tracking-wider mb-1">REKS</span>
        <span class="font-black text-xl text-slate-200">{{ player.reksadana }}</span>
      </div>
    </div>

    <!-- Actions -->
    <div class="mt-4 flex gap-2">
      <button
        v-if="isTurn && state.phase !== 'bidding' && state.phase !== 'economy'"
        @click="takeDebt(player.id)"
        class="flex-1 text-xs py-2.5 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/10 transition-colors font-bold uppercase tracking-wider"
      >
        💳 Pinjam 10 Koin
      </button>
      <div
        v-if="player.debt > 0"
        class="flex-1 flex items-center justify-center text-xs text-red-400 font-bold bg-red-900/20 border border-red-900/30 rounded-lg py-2.5 uppercase tracking-wider"
      >
        Utang: {{ player.debt }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useGame, type Sector } from '~/composables/useGame'

const props = defineProps<{
  player: any
  index: number
}>()

const { state, takeDebt, SECTOR_ORDER, SECTORS, SECTOR_META } = useGame()

const isTurn = computed(() => state.currentPlayerIndex === props.index && state.phase !== 'economy' && state.phase !== 'setup')

const revealCoins = ref(false)

// Re-hide coins whenever it stops being this player's turn
watch(isTurn, (turn: boolean) => {
  if (!turn) revealCoins.value = false
})

const stockList = computed(() =>
  SECTOR_ORDER.map(s => ({
    k: s,
    label: SECTORS[s].name.slice(0, 4).toUpperCase(),
    ...SECTOR_META[s]
  }))
)
</script>
