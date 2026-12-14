import os from 'node:os'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Store Vite's dep-optimization cache outside OneDrive to avoid Windows EPERM file-lock errors.
  cacheDir: path.join(os.tmpdir(), 'slotease-vite-cache'),
})
