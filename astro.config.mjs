// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import sitemap from "@astrojs/sitemap";

import preact from "@astrojs/preact";

// https://astro.build/config
export default defineConfig({
  site: "https://example.com",
  output: "server",
  trailingSlash: "never",

  adapter: cloudflare(),

  integrations: [sitemap(), preact({ compat: true })],
  vite: {
    css: {
      preprocessorOptions: {
        sass: {
          loadPaths: ["src/styles"],
          additionalData: `@use "abstracts" as *;\n`
        },
      },
    },
  },
});