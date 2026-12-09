import path from "node:path";
import express from "express";
import cors from "cors";
import workouts from "./routes/workouts.js";
import exercises from "./routes/exercises.js";
import sets from "./routes/sets.js";

// Build the Express app. If frontendDir (the built frontend, frontend/dist) is given,
// the same app also serves the React site, so the whole thing runs on one URL.
export function createApp({ frontendDir } = {}) {
  const app = express();

  app.use(cors()); // Vite dev server runs on a different port
  app.use(express.json());

  app.get("/api/health", (req, res) => res.json({ ok: true }));
  app.use("/api/workouts", workouts);
  app.use("/api/exercises", exercises);
  app.use("/api", sets); // POST /api/workouts/:id/sets, PUT and DELETE /api/sets/:id

  // Unknown API routes stay JSON 404s instead of falling through to the site.
  app.use("/api", (req, res) => res.status(404).json({ error: "not found" }));

  if (frontendDir) {
    app.use(express.static(frontendDir));

    // Any other page load gets index.html so a refresh on a client route still works.
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      res.sendFile(path.join(frontendDir, "index.html"));
    });
  }

  app.use((req, res) => res.status(404).json({ error: "not found" }));

  // Keep errors as { error } JSON (e.g. malformed request JSON, database errors).
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const status = err.status ?? err.statusCode ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? "internal server error" : err.message });
  });

  return app;
}
