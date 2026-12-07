// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://shunkaixu.com',
  output: 'static',
  // Write about.html (not about/index.html); Cloudflare serves it at /about.
  build: { format: 'file' }
});
