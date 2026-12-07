import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },

  build: {
    // Three.js is ~527 kB minified and only loads on demand via the lazy 3D
    // diorama, so it is exempt from the default 500 kB limit. The entry is
    // ~65 kB, so this does not mask a fat entry bundle.
    chunkSizeWarningLimit: 540,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;

          if (id.includes("/three/") || id.includes("\\three\\")) {
            return "three";
          }

          if (id.includes("@xyflow")) return "flow";

          if (id.includes("recharts") || id.includes("d3-")) return "charts";

          if (
            id.includes("react-syntax-highlighter") ||
            id.includes("refractor") ||
            id.includes("highlight.js")
          ) {
            return "syntax";
          }

          if (
            id.includes("/react/") ||
            id.includes("react-dom") ||
            id.includes("react-router") ||
            id.includes("scheduler")
          ) {
            return "react";
          }

          if (
            id.includes("@tanstack") ||
            id.includes("axios") ||
            id.includes("/zod/") ||
            id.includes("date-fns")
          ) {
            return "data";
          }

          if (
            id.includes("framer-motion") ||
            id.includes("lucide-react") ||
            id.includes("sonner") ||
            id.includes("react-icons")
          ) {
            return "ui";
          }

          return undefined;
        },
      },
    },
  },
});