export default defineNuxtConfig({
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      // PartyKit host for online multiplayer. Local dev defaults to `partykit dev`
      // on :1999; set NUXT_PUBLIC_PARTY_HOST to your deployed *.partykit.dev host.
      partyHost: process.env.NUXT_PUBLIC_PARTY_HOST || 'localhost:1999',
    },
  },
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
})