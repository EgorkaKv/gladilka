// vite.config.ts
import { defineConfig } from 'vite'

export default defineConfig({
    server: {
        allowedHosts: ['2440f55362e7.ngrok-free.app'],
        // опционально, если нужен HMR через https‑tunnel:
        // hmr: {
        //   clientPort: 443,
        // },
    },
})
