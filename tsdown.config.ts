import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  copy: ['src/styles.css'],
  // Consumers can use the player without a public directory or file loader.
  loader: { '.webp': 'dataurl', '.mp4': 'dataurl', '.mp3': 'dataurl' },
})
