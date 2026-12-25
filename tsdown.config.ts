import { defineConfig } from 'tsdown'

export default defineConfig({
  clean: true,
  deps: { onlyBundle: ['oxlint-plugin-kit'] },
  dts: { sideEffects: false },
  entry: ['src/index.ts', 'src/oxlint.ts'],
  platform: 'node',
  target: 'node22',
  treeshake: {
    moduleSideEffects: false,
  },
})
