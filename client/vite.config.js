import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
var dirname = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(dirname, "./src"),
        },
    },
    server: {
        port: 5173,
        // Forward /api/* to the Express proxy server during development.
        proxy: {
            "/api": {
                target: "http://localhost:5174",
                changeOrigin: true,
            },
        },
    },
});
