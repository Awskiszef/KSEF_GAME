import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  root: ".",
  publicDir: "public",
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        spotifyCallback: resolve(__dirname, "spotify-callback.html"),
      },
    },
  },
  server: {
    port: 8000,
    open: true,
  },
});
