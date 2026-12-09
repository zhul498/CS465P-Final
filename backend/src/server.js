import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";

const PORT = process.env.PORT ?? 3000;

// Serve the built frontend when it exists (after `npm run build` at the repo root).
// In local dev it doesn't, and the Vite dev server proxies /api here instead.
const frontendDir = fileURLToPath(new URL("../../frontend/dist", import.meta.url));
const hasFrontend = fs.existsSync(path.join(frontendDir, "index.html"));

const app = createApp({ frontendDir: hasFrontend ? frontendDir : undefined });

app.listen(PORT, () => {
  console.log(`LiftLog listening on http://localhost:${PORT}`);
  if (!hasFrontend) console.log("No frontend/dist found, serving the API only");
});
