import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { API } from "./src/api.js";

export const CSP = [
  "default-src 'self'",
  `connect-src ${Object.values(API).map(url => new URL(url).origin).join(" ")}`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'"
].join("; ");

// Build only: the dev server needs inline scripts and styles for hot reload.
const cspMeta = {
  name: "csp-meta",
  apply: "build",
  transformIndexHtml: () => [
    {
      tag: "meta",
      attrs: { "http-equiv": "Content-Security-Policy", content: CSP },
      injectTo: "head-prepend"
    }
  ]
};

export default defineConfig({
  plugins: [react(), cspMeta],
  server: { port: 3000 },
  // Create React App wrote to build/; anything serving that folder keeps working.
  build: { outDir: "build" },
  test: {
    environment: "jsdom",
    // A device zone far from the fixture location catches code that reads
    // location times with the device clock.
    env: { TZ: "America/New_York" },
    unstubGlobals: true,
    coverage: { include: ["src/**/*.{js,jsx}"], exclude: ["src/index.jsx", "src/test/**", "src/**/*.test.*"] }
  }
});
