import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: [
      "./components/__tests__/setup.ts",
    ],
    server: {
      deps: {
        // Prevents the GpuList test suite from throwing a TypeError
        inline: ["react-loader-spinner", "styled-components"],
      },
    },
    coverage: {
      provider: "v8",
    },
  },
});
