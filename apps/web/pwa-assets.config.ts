import { defineConfig, minimal2023Preset as preset } from '@vite-pwa/assets-generator/config'

// `pnpm --filter @levelup/web icons` : à relancer seulement si le favicon change.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...preset,
    maskable: { ...preset.maskable, resizeOptions: { background: '#16132b' } },
    apple: { ...preset.apple, resizeOptions: { background: '#16132b' } },
  },
  images: ['public/favicon.svg'],
})
