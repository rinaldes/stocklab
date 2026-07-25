<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
    <!-- Animated background -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-20 left-20 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-float" />
      <div class="absolute bottom-20 right-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-float" style="animation-delay: 2s" />
    </div>

    <div class="relative z-10 text-center mb-8">
      <div class="font-black text-3xl text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500 tracking-wider">BULLRUN ONLINE</div>
      <p class="text-slate-500 text-sm mt-1">Main bareng teman secara real-time</p>
    </div>

    <!-- ENTRY: create or join -->
    <div v-if="!room.connected.value" class="glass-panel p-8 max-w-md w-full relative z-10 shadow-2xl">
      <label class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Nama Kamu</label>
      <input
        v-model="name"
        maxlength="16"
        class="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 h-12 text-white outline-none focus:border-blue-500 focus:bg-slate-800 transition-all mb-6"
        placeholder="Nama pemain"
        @keyup.enter="doCreate"
      />

      <button
        :disabled="!name.trim() || busy"
        @click="doCreate"
        class="w-full btn-success text-lg py-4 disabled:opacity-40 disabled:cursor-not-allowed mb-6"
      >
        {{ busy ? 'Menghubungkan…' : 'Buat Room Baru' }}
      </button>

      <div class="flex items-center gap-3 mb-6">
        <div class="h-px bg-slate-700 flex-1" />
        <span class="text-xs text-slate-500 font-bold uppercase">atau</span>
        <div class="h-px bg-slate-700 flex-1" />
      </div>

      <label class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Kode Room</label>
      <div class="flex gap-2">
        <input
          v-model="joinCode"
          maxlength="6"
          class="flex-1 min-w-0 bg-slate-800/50 border border-slate-700 rounded-xl px-4 h-12 text-white outline-none focus:border-blue-500 focus:bg-slate-800 transition-all uppercase tracking-[0.3em] font-bold text-center"
          placeholder="XXXX"
          @keyup.enter="doJoin"
        />
        <button
          :disabled="!name.trim() || joinCode.trim().length < 4 || busy"
          @click="doJoin"
          class="btn-primary px-6 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
        >
          Gabung
        </button>
      </div>

      <p v-if="room.errorMsg.value" class="text-red-400 text-sm mt-4 text-center">{{ room.errorMsg.value }}</p>

      <button @click="$emit('back')" class="mt-6 text-slate-500 hover:text-white transition-colors font-medium w-full text-sm">
        ← Kembali ke mode lokal
      </button>
    </div>

    <!-- WAITING ROOM -->
    <div v-else class="glass-panel p-8 max-w-md w-full relative z-10 shadow-2xl">
      <div class="text-center mb-6">
        <div class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Kode Room</div>
        <button
          @click="copyCode"
          class="group inline-flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-2xl px-6 py-4 hover:border-blue-500 transition-colors"
          title="Salin kode"
        >
          <span class="text-4xl font-black tracking-[0.35em] text-white">{{ room.roomCode.value }}</span>
          <span class="text-xs text-slate-400 group-hover:text-blue-400">{{ copied ? '✓ Disalin' : '📋 Salin' }}</span>
        </button>
        <p class="text-slate-500 text-xs mt-3">Bagikan kode ini ke teman untuk bergabung.</p>
      </div>

      <div class="flex items-center justify-between mb-3">
        <h3 class="text-sm font-bold text-slate-300 uppercase tracking-wider">Pemain</h3>
        <span class="text-xs font-bold text-slate-500 bg-slate-800 px-3 py-1 rounded-full">{{ onlineCount }}/5</span>
      </div>

      <div class="flex flex-col gap-2 mb-6">
        <div
          v-for="m in sortedMembers"
          :key="m.clientId"
          class="flex items-center gap-3 bg-slate-800/50 border border-slate-700 rounded-xl px-4 h-12"
          :class="{ 'opacity-40': !m.online }"
        >
          <span class="w-2.5 h-2.5 rounded-full shrink-0" :class="m.online ? 'bg-emerald-400' : 'bg-slate-600'" />
          <span class="font-medium text-white truncate">{{ m.name }}</span>
          <span v-if="m.clientId === room.clientId" class="text-[10px] font-bold text-blue-400">(kamu)</span>
          <span v-if="m.isHost" class="ml-auto text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full">HOST</span>
        </div>
      </div>

      <template v-if="room.amHost.value">
        <button
          :disabled="!room.canStart.value"
          @click="room.startOnlineGame()"
          class="w-full btn-success text-lg py-4 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          MULAI PERMAINAN
        </button>
        <p v-if="!room.canStart.value" class="text-slate-500 text-xs text-center mt-2">Butuh minimal 2 pemain untuk mulai.</p>
      </template>
      <div v-else class="text-center py-4 text-slate-400 text-sm animate-pulse">
        Menunggu host memulai permainan…
      </div>

      <button @click="leave" class="mt-4 text-slate-500 hover:text-red-400 transition-colors font-medium w-full text-sm">
        Keluar dari room
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoom } from '~/composables/useRoom'

const emit = defineEmits(['back'])
const room = useRoom()

const name = ref(room.myName.value || '')
const joinCode = ref('')
const busy = computed(() => room.status.value === 'connecting')
const copied = ref(false)

const sortedMembers = computed(() => [...room.members].sort((a, b) => a.seat - b.seat))
const onlineCount = computed(() => room.members.filter((m) => m.online).length)

async function doCreate() {
  if (!name.value.trim()) return
  await room.createNewRoom(name.value.trim())
}
async function doJoin() {
  if (!name.value.trim() || joinCode.value.trim().length < 4) return
  await room.joinRoom(joinCode.value.trim(), name.value.trim())
}
function copyCode() {
  navigator.clipboard?.writeText(room.roomCode.value).then(() => {
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  })
}
function leave() {
  room.leaveRoom()
  emit('back')
}
</script>
