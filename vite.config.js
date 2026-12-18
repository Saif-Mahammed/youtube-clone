import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { requestYoutube } from "./server/youtube.js";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  process.env.RAPID_API_KEY ||=
    env.RAPID_API_KEY || env.REACT_APP_RAPID_API_KEY;
  return {
    plugins: [
      react(),
      {
        name: "local-video-api",
        configureServer(server) {
          server.middlewares.use("/api/youtube", async (req, res) => {
            if (req.method !== "GET") {
              res.statusCode = 405;
              return res.end();
            }
            const params = Object.fromEntries(
              new URL(req.url, "http://localhost").searchParams,
            );
            const { resource, ...values } = params;
            const result = await requestYoutube(resource, values);
            res.statusCode = result.status;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(result.body));
          });
        },
      },
    ],
  };
});
