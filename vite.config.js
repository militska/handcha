import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: {
    rolldownOptions: {
      input: { demo: 'index.html', handcha: 'handcha.js' },
      output: { entryFileNames: '[name].js' },
    },
  },
})
