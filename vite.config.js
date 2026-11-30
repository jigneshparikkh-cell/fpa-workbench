import {defineConfig} from "vite";

export default defineConfig({
  build: {
    // The formula engine (~780 KB) and the Excel export library (~930 KB) are
    // large on purpose and load on demand, so don't warn about them.
    chunkSizeWarningLimit: 1000
  }
});
