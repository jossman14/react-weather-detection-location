import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
  // Create React App wrote to build/; anything serving that folder keeps working.
  build: { outDir: "build" },
  test: {
    environment: "jsdom",
    // A device zone far from the fixture location catches code that reads
    // location times with the device clock.
    env: { TZ: "America/New_York" },
    unstubGlobals: true
  }
});
