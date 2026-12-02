# Blog Platform — Frontend (React + Vite + Tailwind CSS)

Broadsheet Editorial interface built with JavaScript, React, Vite, React Router, and Tailwind CSS.

## Local Development

1. Copy `.env.example` to `.env` (leave `VITE_API_BASE_URL` blank for local Vite proxy):
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Ensure the backend is running on `http://localhost:5000` (or set `VITE_DEV_API_TARGET`), then start Vite:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

In development, [vite.config.js](./vite.config.js) proxies `/api/*` to `http://localhost:5000` so browser requests remain same-origin and HTTP-only `SameSite=Lax` cookies work automatically.

## Environment Variables

| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Optional API origin override at build time. Leave blank for Vite proxy (dev) or same-origin reverse proxy (prod). | `""` |
| `VITE_DEV_API_TARGET` | Target URL used by Vite's `/api` dev proxy. | `http://localhost:5000` |

## Production `/api` Routing & Cookie Auth (Same-Origin Reverse Proxy)

The backend stores JWTs in an `httpOnly`, `SameSite=Lax` cookie (`secure: true` when `NODE_ENV=production`) and sets `trust proxy` to `1` in production:

1. **Same-Origin Reverse Proxy (Recommended & Configured Target):**
   - Serve the built `frontend/dist` static bundle and route `/api/*` to the backend from the **same domain** (e.g., Nginx `location /api/ { proxy_pass ...; }`, Vercel `rewrites`, or Netlify `_redirects`).
   - Keep `VITE_API_BASE_URL=` empty. Because both UI and API share the same origin, `SameSite=Lax` cookies work reliably over HTTPS.

2. **Separate Frontend & Backend Origins (Optional Alternative):**
   - Set `VITE_API_BASE_URL=https://api.yourdomain.com` at frontend build time and add `https://app.yourdomain.com` to backend `CORS_ORIGIN`.
   - Note that cross-site cookies also require changing backend cookie flags to `sameSite: "none"` and `secure: true` over HTTPS.
