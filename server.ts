import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import dotenv from "dotenv";
import Database from "better-sqlite3";
import { dirname, join, resolve } from "path";

dotenv.config();

// Use process.cwd() for root-level path resolution to avoid ESM/CJS import.meta issues
const rootDir = process.cwd();

const db = new Database("oden.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT,
    data TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/docs/changelog", (req, res) => {
    const changelogPath = join(rootDir, "Docs", "CHANGELOG.md");
    if (fs.existsSync(changelogPath)) {
      const content = fs.readFileSync(changelogPath, "utf-8");
      res.json({ content });
    } else {
      res.status(404).json({ error: "Changelog not found" });
    }
  });

  app.get("/api/docs/roadmap", (req, res) => {
    const roadmapPath = join(rootDir, "Docs", "INDEX_ROADMAP.md");
    if (fs.existsSync(roadmapPath)) {
      const content = fs.readFileSync(roadmapPath, "utf-8");
      res.json({ content });
    } else {
      res.status(404).json({ error: "Roadmap not found" });
    }
  });

  app.get("/api/project/:id", (req, res) => {
    const row = db.prepare("SELECT data FROM projects WHERE id = ?").get(req.params.id) as { data: string } | undefined;
    if (row) {
      res.json(JSON.parse(row.data));
    } else {
      res.status(404).json({ error: "Project not found" });
    }
  });

  app.post("/api/project/:id", (req, res) => {
    const { id } = req.params;
    const data = JSON.stringify(req.body);
    db.prepare("INSERT OR REPLACE INTO projects (id, name, data, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)")
      .run(id, req.body.caseName || "Untitled Investigation", data);
    res.json({ status: "saved" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(join(rootDir, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(join(rootDir, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
