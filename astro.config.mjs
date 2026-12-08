import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ashishshroti14.github.io',
  output: 'static',
  build: {
    format: 'directory',
  },
  markdown: {
    shikiConfig: {
      theme: 'github-light',
    },
  },
});
