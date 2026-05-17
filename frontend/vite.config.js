import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        proxy: { '/api': 'http://localhost:8088', '/hubs': { target: 'http://localhost:8088', ws: true } }
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks: { vendor: ['react', 'react-dom', 'react-router-dom'] }
            }
        }
    }
});
