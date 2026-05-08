# JioCommerce Editions — Self-Hosted Static Snapshot

This repository contains the **complete static snapshots** of the JioCommerce Editions pages (2024, 2025, 2026), exported from Webflow before the subscription shutdown. It also contains the updated `editionsProxyRouter.ts` that serves these files locally instead of proxying to Webflow.

---

## Repository Structure

```
Editions/
├── 2024/
│   ├── index.html              ← Editions 2024 main page
│   └── assets/                 ← All CSS, JS, images, fonts for 2024
│
├── 2025/
│   ├── index.html              ← Editions 2025 main page
│   ├── assets/                 ← All CSS, JS, images, fonts for 2025
│   ├── market-smarter/
│   ├── create-without-limits/
│   ├── move-efficiently/
│   ├── build-and-scale/
│   ├── gen-ai/
│   └── sell-everywhere/
│
├── 2026/
│   ├── index.html              ← Editions 2026 main page
│   └── assets/                 ← All CSS, JS, images, fonts for 2026
│
└── server/
    └── routers/
        └── editionsProxyRouter.ts   ← Updated proxy router (self-hosted)
```

---

## What Changed

### Before (Webflow proxy)

The `editionsProxyRouter.ts` previously fetched live HTML from:

```
https://jiocommerce-v2.webflow.io
```

It injected a `<base href="...webflow.io/">` tag so all CSS/JS/images loaded from Webflow's CDN on every request.

### After (Self-hosted)

The router now:
1. Serves static HTML files directly from the local `public/editions/` directory
2. Serves all assets (CSS, JS, images, fonts) from the same local directory
3. Normalises the 2026 URL: `/editions/edition-2026` → `/editions/2026`
4. Redirects `/editions` → `/editions/2026` (most recent edition)

---

## Deployment Instructions

### Step 1 — Copy static files into your project

Copy the `2024/`, `2025/`, and `2026/` directories into your project's `public/editions/` folder:

```bash
cp -r 2024 2025 2026 /path/to/jcp-website/public/editions/
```

### Step 2 — Replace the proxy router

Copy the updated router into your project:

```bash
cp server/routers/editionsProxyRouter.ts /path/to/jcp-website/server/routers/editionsProxyRouter.ts
```

### Step 3 — Set the environment variable (optional)

If you deploy the static files to a CDN, set the base URL:

```bash
# In your .env or server environment
EDITIONS_BASE_URL=https://cdn.jiocommerce.io/editions
```

If you serve the files directly from the Express server (recommended for simplicity), no environment variable is needed — the router will serve files from `public/editions/` automatically.

### Step 4 — Register the static files middleware

In your Express server entry point, add:

```typescript
import path from "path";
import express from "express";

const app = express();

// Serve editions static files
app.use("/editions", express.static(path.join(__dirname, "../public/editions")));
```

### Step 5 — Register the router

Ensure `editionsProxyRouter` is still registered in `server/routers.ts`:

```typescript
import editionsProxyRouter from "./routers/editionsProxyRouter";

app.use(editionsProxyRouter);
```

---

## GitHub Pages (Alternative Hosting)

This repo is also configured for **GitHub Pages** hosting. The static files can be served directly at:

```
https://sandyj1990.github.io/Editions/2024/
https://sandyj1990.github.io/Editions/2025/
https://sandyj1990.github.io/Editions/2026/
```

To enable GitHub Pages:
1. Go to **Settings → Pages** in this repository
2. Set **Source** to `main` branch, root `/`
3. Click **Save**

Then update `EDITIONS_BASE_URL` in your server environment to:
```
https://sandyj1990.github.io/Editions
```

---

## Asset Coverage

| Edition | HTML Pages | Assets | Size |
|---------|-----------|--------|------|
| 2024    | 1         | ~287   | ~26 MB |
| 2025    | 7 (1 main + 6 sub-pages) | ~375 | ~16 MB |
| 2026    | 1         | ~44    | ~7 MB |
| **Total** | **9** | **~706** | **~49 MB** |

> **Note:** Large video files (`.mp4`, `.webm`) are not included in this snapshot to keep the repository size manageable. The HTML pages reference these videos via their original Webflow CDN URLs (`cdn.pixelbin.io`), which will continue to work as long as those CDN assets remain available.

---

## Source

All pages were exported from:
- `https://jiocommerce-v2.webflow.io/editions/2024`
- `https://jiocommerce-v2.webflow.io/editions/2025`
- `https://jiocommerce-v2.webflow.io/editions/edition-2026`

Export date: **May 2026**
