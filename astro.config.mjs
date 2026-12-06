// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://mrlstr.com',
  base: '/docs',
  outDir: './dist/docs',
  integrations: [starlight({
    title: 'Mr. Lister',
    favicon: '/favicon-32.png',
    // A reversed wordmark is a brand backlog item. Keep the raster legible on a cream tile.
    logo: {
      light: './public/brand/wordmark-bubble.png',
      dark: './public/brand/wordmark-bubble.png',
      alt: 'Mr. Lister',
      replacesTitle: true,
    },
    description: 'Documentation for Mr. Lister, currently in development.',
    components: { Head: './src/components/DocsHead.astro' },
    customCss: ['./src/styles/docs.css'],
    social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/mrlstr/mrlstr' }],
    sidebar: [
      { label: 'Documentation', slug: '' },
      { label: 'App overview', slug: 'readme' },
      { label: 'Shared language', slug: 'glossary' },
      { label: 'Architecture', items: [{ autogenerate: { directory: 'adr' } }] },
      { label: 'Notes', items: [{ autogenerate: { directory: 'notes' } }] },
      { label: 'Back to Mr. Lister', link: 'https://mrlstr.com/' },
    ],
  })],
});
