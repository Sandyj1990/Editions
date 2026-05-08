import express, { Request, Response } from "express";
import path from "path";
import fs from "fs";

const router = express.Router();

/**
 * Self-hosted Editions static file server.
 *
 * Previously this router proxied requests to:
 *   https://jiocommerce-v2.webflow.io
 *
 * Now it serves static snapshots from the local `public/editions/` directory,
 * which contains the full HTML, CSS, JS, and asset files exported from Webflow.
 *
 * Directory layout expected (relative to project root):
 *   public/
 *     editions/
 *       2024/
 *         index.html
 *         assets/  (CSS, JS, images, fonts)
 *       2025/
 *         index.html
 *         assets/
 *         market-smarter/index.html
 *         create-without-limits/index.html
 *         move-efficiently/index.html
 *         build-and-scale/index.html
 *         gen-ai/index.html
 *         sell-everywhere/index.html
 *       2026/
 *         index.html
 *         assets/
 *
 * SELF_HOSTED_BASE_URL should be set to the public URL where these files are served.
 * Examples:
 *   - Local dev:  http://localhost:3000/editions
 *   - CDN:        https://cdn.jiocommerce.io/editions
 *   - GitHub Pages: https://sandyj1990.github.io/Editions
 */

// ─── Configuration ────────────────────────────────────────────────────────────

/**
 * Base URL of the self-hosted editions.
 * Update this to your CDN / hosting URL once deployed.
 */
const SELF_HOSTED_BASE_URL =
  process.env.EDITIONS_BASE_URL ||
  "https://sandyj1990.github.io/Editions";

/**
 * Local filesystem path to the static editions directory.
 * Adjust if your project layout differs.
 */
const STATIC_EDITIONS_DIR = path.resolve(
  __dirname,
  "../../public/editions"
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Map the incoming request path to a local file path.
 * /editions/2024          → 2024/index.html
 * /editions/2025          → 2025/index.html
 * /editions/2025/gen-ai   → 2025/gen-ai/index.html
 * /editions/2026          → 2026/index.html
 * /editions/2024/assets/… → 2024/assets/…
 */
function resolveLocalPath(reqPath: string): string {
  // Strip leading /editions prefix
  const stripped = reqPath.replace(/^\/editions\/?/, "");

  if (!stripped || stripped === "/") {
    // Redirect to 2026 by default when hitting /editions
    return "";
  }

  const candidate = path.join(STATIC_EDITIONS_DIR, stripped);

  // If the path is a directory, serve its index.html
  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    return path.join(candidate, "index.html");
  }

  // If the path already points to a file, serve it directly
  if (fs.existsSync(candidate)) {
    return candidate;
  }

  // Try appending index.html
  const withIndex = candidate + "/index.html";
  if (fs.existsSync(withIndex)) {
    return withIndex;
  }

  return candidate; // Let the 404 handler deal with it
}

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * Serve the 2024 edition.
 * Route: GET /editions/2024[/*]
 */
router.get("/editions/2024", (_req: Request, res: Response) => {
  const filePath = path.join(STATIC_EDITIONS_DIR, "2024", "index.html");
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send("Edition 2024 not found. Please ensure static files are deployed.");
  }
});

/**
 * Serve the 2025 edition and its sub-pages.
 * Route: GET /editions/2025[/*]
 */
router.get("/editions/2025", (_req: Request, res: Response) => {
  const filePath = path.join(STATIC_EDITIONS_DIR, "2025", "index.html");
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send("Edition 2025 not found. Please ensure static files are deployed.");
  }
});

router.get("/editions/2025/:subpage", (req: Request, res: Response) => {
  const { subpage } = req.params;
  const filePath = path.join(STATIC_EDITIONS_DIR, "2025", subpage, "index.html");
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send(`Edition 2025 sub-page '${subpage}' not found.`);
  }
});

/**
 * Serve the 2026 edition.
 * Route: GET /editions/2026[/*]
 * Note: On Webflow this was at /editions/edition-2026 — the proxy now normalises
 * the URL so users always access it via /editions/2026.
 */
router.get("/editions/2026", (_req: Request, res: Response) => {
  const filePath = path.join(STATIC_EDITIONS_DIR, "2026", "index.html");
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send("Edition 2026 not found. Please ensure static files are deployed.");
  }
});

/**
 * Serve static assets (CSS, JS, images, fonts) for all editions.
 * Route: GET /editions/:year/assets/*
 */
router.use("/editions/:year/assets", (req: Request, res: Response) => {
  const { year } = req.params;
  const assetPath = req.path; // path after /assets
  const filePath = path.join(STATIC_EDITIONS_DIR, year, "assets", assetPath);
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send(`Asset not found: ${filePath}`);
  }
});

/**
 * Redirect /editions → /editions/2026 (most recent edition).
 */
router.get("/editions", (_req: Request, res: Response) => {
  res.redirect(301, "/editions/2026");
});

export { SELF_HOSTED_BASE_URL };
export default router;
