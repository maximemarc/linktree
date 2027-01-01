import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Deux constructions séparées, une par port du serveur : dist/publique ne contient aucun code
// d'administration, donc le port public n'a rien à en servir (voir server/serveur.ts).
const constructions = {
  publique: { root: 'publique', base: '/', api: 'http://localhost:8080' },
  admin: { root: 'admin', base: '/admin/', api: 'http://localhost:8081' },
};

export default defineConfig(({ mode }) => {
  const nom = mode === 'admin' ? 'admin' : 'publique';
  const { root, base, api } = constructions[nom];
  return {
    root,
    base,
    publicDir: '../statique',
    plugins: [react(), tailwindcss()],
    // Aucun fichier intégré en data: dans le CSS ou le JS : la CSP n'autorise que « self ».
    build: { target: 'es2023', outDir: `../dist/${nom}`, emptyOutDir: true, assetsInlineLimit: 0 },
    server: { proxy: { '/api': api, '/avatar': api } },
  };
});
