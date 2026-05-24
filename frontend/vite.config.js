import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
    process: JSON.stringify({})
  },
  build: {
    lib: {
      entry: "src/widget.jsx",
      name: "ShippingWidget",
      fileName: "widget",
      formats: ["iife"]
    }
  }
});