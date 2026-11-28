import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Absolute URL voor Open Graph (WhatsApp wil een volledige link). Overschrijf met SITE_URL bij een ander adres.
const SITE_URL = (process.env.SITE_URL ?? 'https://jalvdbroek-ship-it.github.io/groningen-adventure/').replace(/\/?$/, '/');

const siteUrl = (): Plugin => ({
  name: 'site-url',
  transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
});

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), siteUrl()],
  build: { target: 'es2020', sourcemap: false },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
});
