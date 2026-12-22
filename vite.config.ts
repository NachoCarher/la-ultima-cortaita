import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Genera `sw.js` en cada build a partir de src/pwa/sw.template.js, con la lista de ficheros
 * a guardar para jugar sin conexión (lo del bundle más lo de public/) y una versión que cambia
 * cuando cambia cualquiera de ellos. Rutas relativas: vale para GitHub Pages en una subcarpeta.
 */
function serviceWorker(): Plugin {
  return {
    name: 'luc-service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const pub = readdirSync('public', { withFileTypes: true })
        .filter((d) => d.isFile() && !d.name.startsWith('.') && d.name !== 'tarjeta.png') // la tarjeta es para quien comparte el enlace
        .map((d) => d.name);
      // fuentes: solo woff2 de alfabeto latino; el resto lo pide el navegador si hace falta y el SW lo guarda entonces
      const essential = (f: string) => !/\.woff2?$/.test(f) || (f.endsWith('.woff2') && /-latin(-ext)?-/.test(f));
      const files = [...Object.keys(bundle), ...pub].filter((f) => f !== 'index.html' && f !== 'sw.js' && essential(f)).sort();
      const hash = createHash('sha256');
      for (const f of Object.keys(bundle).sort()) {
        const out = bundle[f];
        hash.update(f).update(out.type === 'chunk' ? out.code : out.source);
      }
      for (const f of pub) hash.update(f).update(readFileSync(`public/${f}`));
      // el index.html puede cambiar sin que cambie ningún chunk (metas, título)
      hash.update(readFileSync('index.html'));
      const template = readFileSync('src/pwa/sw.template.js', 'utf8');
      hash.update(template);
      const version = hash.digest('hex').slice(0, 12);
      const precache = JSON.stringify(['./', ...files.map((f) => `./${f}`)]);
      if (!template.includes("'__VERSION__'") || !template.includes('= __PRECACHE__;')) throw new Error('sw.template.js: faltan los huecos de VERSION o PRECACHE');
      const source = template.replace("'__VERSION__'", `'${version}'`).replace('= __PRECACHE__;', `= ${precache};`);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

/** Versión de la app para los avisos de fallo: la del package.json y el commit, si hay git. */
function appVersion() {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
  try {
    return `${version}+${execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()}`;
  } catch {
    return version;
  }
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(appVersion()),
    __VERSION__: JSON.stringify((JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version),
  },
  base: './', // rutas relativas: funciona en GitHub Pages sea cual sea el nombre del repo
  plugins: [react(), tailwindcss(), serviceWorker()],
  test: {
    include: ['tests/**/*.test.ts'],
  },
} as any);
