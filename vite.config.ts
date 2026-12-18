import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "VITE_");

  return {
    base: env.VITE_BASE_PATH || "/",
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const modulePath = id.replace(/\\/g, "/");

            if (modulePath.includes("/node_modules/three/")) {
              return "three-core";
            }

            if (
              modulePath.includes("@react-three") ||
              modulePath.includes("three-stdlib") ||
              modulePath.includes("camera-controls") ||
              modulePath.includes("mesh-bvh")
            ) {
              return "three-tools";
            }
          },
        },
      },
    },
  };
});
