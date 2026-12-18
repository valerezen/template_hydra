import { defineConfig } from "vite";

export default defineConfig({
  define: {
    global: "window",
  },
  plugins: [
    {
      name: "full-reload-on-js",
      hotUpdate({ file }) {
        if (file.endsWith(".js")) {
          this.environment.hot.send({ type: "full-reload" });
          return [];
        }
      },
    },
  ],
});
