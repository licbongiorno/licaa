// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Dominio canónico: PUBLIC_SITE_URL manda; si falta, se usa el dominio de producción de Vercel.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:4321');

const local = (/** @type {string} */ pkg, /** @type {string} */ file) =>
  `./node_modules/@fontsource-variable/${pkg}/files/${file}`;

export default defineConfig({
  site,
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (page) => !page.includes('/privacidad/') })],
  build: { inlineStylesheets: 'always' },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Cormorant Garamond',
      cssVariable: '--font-serif',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          { weight: '300 700', style: 'normal', src: [local('cormorant-garamond', 'cormorant-garamond-latin-wght-normal.woff2')] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'DM Sans',
      cssVariable: '--font-sans',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { weight: '100 1000', style: 'normal', src: [local('dm-sans', 'dm-sans-latin-wght-normal.woff2')] },
        ],
      },
    },
  ],
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        'frame-src https://www.google.com',
        'form-action https://wa.me https://api.whatsapp.com',
        "base-uri 'self'",
        "object-src 'none'",
      ],
    },
  },
});
