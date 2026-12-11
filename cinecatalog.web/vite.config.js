import { defineConfig } from 'vite';
import plugin from '@vitejs/plugin-react';

// https://vitejs.dev/config/
function blockPrivatePaths(server) {
    server.middlewares.use((req, res, next) => {
        let path;
        try { path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
        catch { res.writeHead(400).end(); return; }
        if (/(^|[/\\\\])(\.(?:env[^/]*|git|github|vs|vscode|codex|ssh|aws)(?:[/\\]|$)|logs(?:[/\\\\]|$)|secrets(?:[/\\\\]|$)|appsettings[^/]*\.json)/i.test(path)) {
            res.writeHead(404).end();
            return;
        }
        next();
    });
}

export default defineConfig({
    plugins: [plugin(), { name: 'deny-private-paths', configureServer: blockPrivatePaths, configurePreviewServer: blockPrivatePaths }],
    server: {
        port: 52011,
        watch: { ignored: ['**/.vs/**'] },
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
