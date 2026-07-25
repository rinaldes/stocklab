
import type { DefineComponent, SlotsType } from 'vue'
type IslandComponent<T> = DefineComponent<{}, {refresh: () => Promise<void>}, {}, {}, {}, {}, {}, {}, {}, {}, {}, {}, SlotsType<{ fallback: { error: unknown } }>> & T

type HydrationStrategies = {
  hydrateOnVisible?: IntersectionObserverInit | true
  hydrateOnIdle?: number | true
  hydrateOnInteraction?: keyof HTMLElementEventMap | Array<keyof HTMLElementEventMap> | true
  hydrateOnMediaQuery?: string
  hydrateAfter?: number
  hydrateWhen?: boolean
  hydrateNever?: true
}
type LazyComponent<T> = DefineComponent<HydrationStrategies, {}, {}, {}, {}, {}, {}, { hydrated: () => void }> & T

interface _GlobalComponents {
  ActionModal: typeof import("../../components/ActionModal.vue")['default']
  EndScreen: typeof import("../../components/EndScreen.vue")['default']
  GameLog: typeof import("../../components/GameLog.vue")['default']
  LobbyScreen: typeof import("../../components/LobbyScreen.vue")['default']
  PhaseAction: typeof import("../../components/PhaseAction.vue")['default']
  PhaseBidding: typeof import("../../components/PhaseBidding.vue")['default']
  PhaseEconomy: typeof import("../../components/PhaseEconomy.vue")['default']
  PhaseSell: typeof import("../../components/PhaseSell.vue")['default']
  PlayerCard: typeof import("../../components/PlayerCard.vue")['default']
  SectorCard: typeof import("../../components/SectorCard.vue")['default']
  SetupScreen: typeof import("../../components/SetupScreen.vue")['default']
  NuxtWelcome: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/welcome.vue")['default']
  NuxtLayout: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-layout")['default']
  NuxtErrorBoundary: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']
  ClientOnly: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/client-only")['default']
  DevOnly: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/dev-only")['default']
  ServerPlaceholder: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/server-placeholder")['default']
  NuxtLink: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-link")['default']
  NuxtLoadingIndicator: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']
  NuxtTime: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']
  NuxtRouteAnnouncer: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']
  NuxtImg: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']
  NuxtPicture: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']
  NuxtPage: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/pages/runtime/page-placeholder")['default']
  NoScript: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['NoScript']
  Link: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Link']
  Base: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Base']
  Title: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Title']
  Meta: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Meta']
  Style: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Style']
  Head: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Head']
  Html: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Html']
  Body: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Body']
  NuxtIsland: typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-island")['default']
  LazyActionModal: LazyComponent<typeof import("../../components/ActionModal.vue")['default']>
  LazyEndScreen: LazyComponent<typeof import("../../components/EndScreen.vue")['default']>
  LazyGameLog: LazyComponent<typeof import("../../components/GameLog.vue")['default']>
  LazyLobbyScreen: LazyComponent<typeof import("../../components/LobbyScreen.vue")['default']>
  LazyPhaseAction: LazyComponent<typeof import("../../components/PhaseAction.vue")['default']>
  LazyPhaseBidding: LazyComponent<typeof import("../../components/PhaseBidding.vue")['default']>
  LazyPhaseEconomy: LazyComponent<typeof import("../../components/PhaseEconomy.vue")['default']>
  LazyPhaseSell: LazyComponent<typeof import("../../components/PhaseSell.vue")['default']>
  LazyPlayerCard: LazyComponent<typeof import("../../components/PlayerCard.vue")['default']>
  LazySectorCard: LazyComponent<typeof import("../../components/SectorCard.vue")['default']>
  LazySetupScreen: LazyComponent<typeof import("../../components/SetupScreen.vue")['default']>
  LazyNuxtWelcome: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/welcome.vue")['default']>
  LazyNuxtLayout: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-layout")['default']>
  LazyNuxtErrorBoundary: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-error-boundary.vue")['default']>
  LazyClientOnly: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/client-only")['default']>
  LazyDevOnly: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/dev-only")['default']>
  LazyServerPlaceholder: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/server-placeholder")['default']>
  LazyNuxtLink: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-link")['default']>
  LazyNuxtLoadingIndicator: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-loading-indicator")['default']>
  LazyNuxtTime: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-time.vue")['default']>
  LazyNuxtRouteAnnouncer: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-route-announcer")['default']>
  LazyNuxtImg: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtImg']>
  LazyNuxtPicture: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-stubs")['NuxtPicture']>
  LazyNuxtPage: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/pages/runtime/page-placeholder")['default']>
  LazyNoScript: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['NoScript']>
  LazyLink: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Link']>
  LazyBase: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Base']>
  LazyTitle: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Title']>
  LazyMeta: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Meta']>
  LazyStyle: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Style']>
  LazyHead: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Head']>
  LazyHtml: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Html']>
  LazyBody: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/head/runtime/components")['Body']>
  LazyNuxtIsland: LazyComponent<typeof import("../../node_modules/.pnpm/nuxt@3.21.7_@parcel+watcher@2.5.6_@vitejs+devtools@0.4.8_crossws@0.4.10_srvx@0.11.16__s_6a7b26cba8386f1f6513b670cb07bbc1/node_modules/nuxt/dist/app/components/nuxt-island")['default']>
}

declare module 'vue' {
  export interface GlobalComponents extends _GlobalComponents { }
}

export {}
