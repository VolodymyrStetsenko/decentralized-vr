import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 3000,
    https: false
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          networking: ['libp2p', '@libp2p/webrtc', '@libp2p/websockets']
        }
      }
    }
  },
  optimizeDeps: {
    include: ['three', 'libp2p']
  }
});

