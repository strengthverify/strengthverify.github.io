import {defineConfig} from 'vite'

export default defineConfig({
  build: {
    assetsInlineLimit: 0,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {name: 'charts', test: /node_modules\/(recharts|d3-[^/]+)\//},
            {name: 'react', test: /node_modules\/(react|react-dom|scheduler)\//},
          ],
        },
      },
    },
  },
})
