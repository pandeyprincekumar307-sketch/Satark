import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { buildProductionCsp } from './src/lib/csp.js';

// Inline plugin injecting strict CSP meta tag exclusively into build output
function cspPlugin() {
  return {
    name: 'satark-csp-injector',
    apply: 'build',
    transformIndexHtml(html) {
      const cspDirectives = buildProductionCsp();
      const metaTag = `\n    <meta http-equiv="Content-Security-Policy" content="${cspDirectives}" />`;
      return html.replace('</head>', `${metaTag}\n  </head>`);
    }
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    cspPlugin()
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: 'vendor', test: /node_modules/ }] }
      }
    }
  },
  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true
  },
  preview: {
    host: 'localhost',
    port: 5173,
    strictPort: true
  }
});
