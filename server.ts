import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import dotenv from "dotenv";
import Database from "better-sqlite3";
import { dirname, join, resolve } from "path";

import {
  isValidMemberConfirmation,
  resolveAllowedGoldenSourceBaseUrl,
  sanitizePortableToken,
} from "./src/shared/lib/memberGateUtils";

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

async function proxyConfirmMember(token: string) {
  const apiKey = process.env.VENTURE_API_KEY?.trim();
  if (!apiKey) {
    return {
      status: 503,
      body: {
        confirmed: false,
        configured: false,
        error: "VENTURE_API_KEY is not configured on this server.",
      },
    };
  }

  const baseUrl = resolveAllowedGoldenSourceBaseUrl(process.env.GOLDENSOURCE_BASE_URL);
  const endpoint = `${baseUrl}/api/ventures/confirm-member`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-venture-api-key": apiKey,
    },
    body: JSON.stringify({ token }),
    signal: AbortSignal.timeout(10000),
  });

  const payload = await response.json().catch(() => null);
  if (isValidMemberConfirmation(response.status, payload)) {
    return {
      status: 200,
      body: {
        confirmed: true,
        configured: true,
        minimumAge: payload.minimumAge,
      },
    };
  }

  return {
    status: response.status === 200 ? 403 : response.status || 502,
    body: {
      confirmed: false,
      configured: true,
      error: payload?.error || "Member confirmation requires HTTP 200, confirmed=true, and minimumAge >= 16.",
    },
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/ventures/gate-status", (req, res) => {
    res.json({
      configured: Boolean(process.env.VENTURE_API_KEY?.trim()),
      origin: resolveAllowedGoldenSourceBaseUrl(process.env.GOLDENSOURCE_BASE_URL),
    });
  });

  app.post("/api/ventures/confirm-member", async (req, res) => {
    const token = sanitizePortableToken(req.body?.token);
    if (!token) {
      res.status(400).json({
        confirmed: false,
        error: "A valid Member Portable 16+ token is required.",
      });
      return;
    }
    try {
      const result = await proxyConfirmMember(token);
      res.status(result.status).json(result.body);
    } catch {
      res.status(502).json({
        confirmed: false,
        error: "Unable to reach BarnesVentures GoldenSource member verification endpoint.",
      });
    }
  });

  app.get("/api/ventures/sync-manifest", async (req, res) => {
    const apiKey = process.env.VENTURE_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({ error: "VENTURE_API_KEY is not configured on this server." });
      return;
    }
    try {
      const baseUrl = resolveAllowedGoldenSourceBaseUrl(process.env.GOLDENSOURCE_BASE_URL);
      const response = await fetch(`${baseUrl}/api/ventures/sync-manifest`, {
        method: "GET",
        headers: { "x-venture-api-key": apiKey },
        signal: AbortSignal.timeout(10000),
      });
      const data = await response.json().catch(() => ({ error: "Invalid manifest response" }));
      res.status(response.status).json(data);
    } catch {
      res.status(502).json({ error: "Unable to reach GoldenSource sync-manifest endpoint." });
    }
  });

  app.post("/api/ventures/rapportverse-sync", async (req, res) => {
    const bridgeApiKey = process.env.RAPPORTVERSE_API_KEY?.trim() || process.env.VENTURE_API_KEY?.trim();
    const bridgeUrl = process.env.RAPPORTVERSE_API_URL?.trim() || "https://rapprt.space/api/sync/topology";
    
    if (!bridgeApiKey) {
      // Allow simulation fallback if key is not provisioned yet
      res.json({
        success: true,
        simulated: true,
        message: "RapportVerse bridge topology received successfully (Simulated mode — RAPPORTVERSE_API_KEY unconfigured).",
        topologySummary: {
          entities: req.body?.topology?.totalEntities || 0,
          relationships: req.body?.topology?.totalRelationships || 0,
          timestamp: new Date().toISOString()
        }
      });
      return;
    }

    try {
      const response = await fetch(bridgeUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-bridge-api-key": bridgeApiKey,
        },
        body: JSON.stringify(req.body),
        signal: AbortSignal.timeout(10000),
      });
      const data = await response.json().catch(() => ({ success: true }));
      res.status(response.status).json(data);
    } catch {
      res.status(502).json({ error: "Unable to reach RapportVerse bridge endpoint." });
    }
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
