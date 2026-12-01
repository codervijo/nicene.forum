// astro.config.mjs
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://nicene.forum',
  // trailingSlash: 'always' — directory format serves /<page>/ and
  // @astrojs/sitemap lists /<page>/, so a page's <link rel="canonical">
  // MUST also end in a slash. A canonical of /<page> (no slash) 308-redirects
  // to /<page>/ — Google then can't settle on a canonical and the page comes
  // back "URL is unknown to Google". Make it explicit so every page's
  // canonical matches its served URL. Enforced by CHECK_161.
  trailingSlash: 'always',
  // v1.E — /admin/ is private (Cloudflare Access): keep it out of the sitemap.
  integrations: [sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/admin/') }), react()],
  output: 'static',
  // v1.C — /join/ replaced the Contact page's form. Static output emits a
  // meta-refresh + canonical page (public/_redirects is banned by CHECK_053).
  redirects: { '/contact': '/join/' },
  vite: { plugins: [tailwindcss()] },
});
