import { defineConfig } from 'vite';
import plugin from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [plugin()],
    server: {
        port: 52011,
        fs: {
            strict: true,
            deny: ['.env', '.env.*', '*.{crt,pem,key,pfx}', '**/{.git,.vs,.github,.codex,secrets,Logs}/**'],
        },
        proxy: {
            '/api': {
                target: 'https://localhost:7205',
                changeOrigin: true,
                secure: false,
            },
        },
    },
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './src/test/setup.js',
    }
})
