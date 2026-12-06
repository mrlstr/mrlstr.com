// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://mrlstr.com',
  base: '/docs',
  outDir: './dist/docs',
  integrations: [starlight({
    title: 'Mr. Lister',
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
