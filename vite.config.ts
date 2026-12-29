import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Relative paths let the build run from any folder, including a GitHub Pages project site.
export default defineConfig({ base: "./", plugins: [react()] });
