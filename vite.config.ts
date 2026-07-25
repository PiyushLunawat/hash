import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { fileURLToPath, URL } from "node:url";
import { resolve } from "path";
import { visualizer } from "rollup-plugin-visualizer";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      // Include the real PNG icons so they get copied and precached
      includeAssets: ["favicon.ico", "favicon.png", "icon-192.png", "icon-512.png"],
      manifest: {
        name: "Hash",
        short_name: "Hash",
        description: "Hash — notes & drafts",
        theme_color: "#171717",
        background_color: "#171717",
        display: "standalone",
        start_url: "/drafts",
        scope: "/",
        icons: [
          {
            // Standard icon (any purpose)
            src: "icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            // Maskable icon for adaptive icon support
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
          {
            // Also provide 512 as "any" so Chrome desktop install works
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
        ],
      },
      workbox: {
        // Only precache build output, not dev-dist noise
        globPatterns: ["**/*.{js,css,html,png,ico,woff2}"],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === "image",
            handler: "CacheFirst",
            options: {
              cacheName: "images-cache",
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.startsWith("/api"),
            handler: "NetworkFirst",
            options: {
              cacheName: "api-cache",
              networkTimeoutSeconds: 10,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 5,
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
        // Use "browser" type so the dev SW actually intercepts navigations
        type: "module",
      },
    }),
    // Only open visualizer during an explicit build, not on every dev start
    ...(process.env.ANALYZE === "true"
      ? [visualizer({ open: true, filename: "stats.html" })]
      : []),
  ],
  server: {
    port: 3000,
    host: true,
    open: true,
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
  resolve: {
    alias: {
      "@components": resolve(__dirname, "src/components"),
      "@utils": resolve(__dirname, "src/utils"),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/")
          ) {
            return "vendor";
          }
        },
      },
    },
  },
  optimizeDeps: {
    include: ["lodash-es", "moment"],
  },
});
