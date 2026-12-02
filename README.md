# Blog Platform — MERN Application

A full-stack blog platform built with MongoDB, Express.js, React, Vite, Tailwind CSS, and Node.js using HTTP-only JWT cookie authentication.

## Project Status

| Phase | Area | Status | Notes |
| :---: | :--- | :--- | :--- |
| **1** | Backend Architecture Review | **Complete** | Read-only review of routes, middleware, models, and controllers |
| **2** | Comprehensive Backend Testing (Baseline) | **Complete** | 76 tests executed against isolated `blog-app-test` DB: **57 Passed, 19 Failed** |
| **3** | Frontend Product & Design Planning | **Complete** | Selected **Option A — Broadsheet Editorial** design system |
| **4** | React Frontend Implementation | **Complete** | Built in JS with React 19, Vite 6, React Router 7, Tailwind CSS v4 |
| **5** | Browser E2E Integration Testing | **Deferred / Not Run** | Stage 1 & Stage 2 browser tests deferred due to Chrome DevTools MCP connection issue with Brave Browser |
| **6** | Backend Fixes, Prod Config, Regression & Docs | **Complete** | Approved fixes applied; **76/76** backend regression tests passed on `blog-app-test`; frontend build passed; browser E2E & screenshots remain deferred |

---

## Tech Stack

### Backend (`backend/`)
- Node.js & Express 5 (`^5.3.0`)
- MongoDB & Mongoose 9 (`^9.12.2`)
- `jsonwebtoken` + `cookie-parser` (`httpOnly` JWT cookie auth)
- `bcryptjs` password hashing
- `cors` (explicit `CORS_ORIGIN` allowlist with `credentials: true`)
- `dotenv`

### Frontend (`frontend/`)
- React 19 (`^19.0.0`) & React DOM (JavaScript, no TypeScript)
- React Router DOM 7 (`^7.1.0`)
- Vite 6 (`^6.0.0`) & `@vitejs/plugin-react`
- Tailwind CSS v4 (`^4.0.0`) & `@tailwindcss/vite`

---

## Implemented Features & Verified API Contracts

All API routes are mounted in [backend/app.js](./backend/app.js) and return JSON responses (including 404 routes and malformed JSON errors).

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Registers a `"user"` account (client-supplied `role` ignored); validates non-empty `username`, valid email format, and raw `password` (`>= 6` chars, non-whitespace, never trimmed before hashing).
- `POST /api/auth/login` — Verifies credentials and sets `token` cookie (`httpOnly: true`, `sameSite: "lax"`, `secure: true` in production, 7-day `maxAge`).
- `POST /api/auth/logout` — Clears `token` cookie.

### Users & Admin User Management (`/api/users`)
- `GET /api/users/me` *(authenticated)* — Verifies JWT and loads the current user from MongoDB (rejecting deleted users with `401`). Returns `{ userId, username, email, role, profileImage, iat, exp }` (never `password`).
- `GET /api/users/admin/users?page=1` *(admin)* — Paginated (`limit = 10`) list of users excluding `password`, with `{ currentPage, totalUsers, totalPages, hasNextPage, hasPrevPage }`.
- `DELETE /api/users/admin/users/:id` *(admin)* — Deletes a non-admin user (cannot delete self or other admins), deletes their blogs, and pulls their comments from other blogs.

### Blogs & Admin Blog Management (`/api/blogs`)
- `POST /api/blogs` *(authenticated)* — Creates a blog (`title`, `content`, optional string `image`).
- `GET /api/blogs?page=1` — Public paginated feed (`limit = 10`) of blogs published within the **latest 24 hours**, newest first.
- `GET /api/blogs/my?page=1` *(authenticated)* — Paginated (`limit = 10`) list of the signed-in user's blogs across all dates, including `hasNextPage` and `hasPrevPage`.
- `GET /api/blogs/:id` — Returns single blog with `author` populated (`_id`, `username`, `email`).
- `PUT /api/blogs/:id` *(authenticated owner)* — Updates `title`, `content`, and/or `image`.
- `DELETE /api/blogs/:id` *(authenticated owner)* — Deletes own blog.
- `GET /api/blogs/admin/blogs?page=1` *(admin)* — Paginated (`limit = 10`) list of all blogs across all users and dates with `author` (`username`, `email`).
- `DELETE /api/blogs/admin/blogs/:id` *(admin)* — Deletes any blog.

### Comments (`/api/blogs/:id/comments`)
- `POST /api/blogs/:id/comments` *(authenticated)* — Appends a trimmed comment to `blog.comments`.
- `DELETE /api/blogs/:id/comments/:commentId` *(authenticated comment owner)* — Removes own comment from `blog.comments`.

---

## Environment Variables

### Backend (`backend/.env`)
See [backend/.env.example](./backend/.env.example):

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Backend HTTP port | `5000` |
| `MONGODB_URI` | MongoDB connection URI | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for signing JWT cookies | `<long-random-secret>` |
| `NODE_ENV` | `development` or `production` | `development` |
| `CORS_ORIGIN` | Comma-separated allowlist of allowed browser origins | `http://localhost:5173,http://127.0.0.1:5173` |

> Startup fails fast if `MONGODB_URI` or `JWT_SECRET` is missing, or if the initial database connection fails.

### Frontend (`frontend/.env`)
See [frontend/.env.example](./frontend/.env.example):

| Variable | Description | Default |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Leave empty when using Vite dev proxy or same-origin reverse proxy | `""` |
| `VITE_DEV_API_TARGET` | Dev proxy target in `frontend/vite.config.js` | `http://localhost:5000` |

---

## Local Setup

### 1. Backend
```bash
cd backend
npm install
# Create .env from .env.example and set MONGODB_URI and JWT_SECRET
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
# Optional: copy .env.example to .env
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api/*` requests to `http://localhost:5000` automatically.

---

## Production Deployment (Same-Origin Reverse Proxy)

This application is configured for **same-origin reverse proxy** hosting in production:

1. Build the frontend static bundle:
   ```bash
   cd frontend
   npm run build
   ```
   Keep `VITE_API_BASE_URL` blank so API calls target `/api/*` on the same origin.
2. Run the backend with production environment variables:
   - `NODE_ENV=production` (enables `trust proxy` = `1` and `secure: true` cookies over HTTPS)
   - `MONGODB_URI=<production-uri>`
   - `JWT_SECRET=<strong-random-secret>`
   - `CORS_ORIGIN=https://yourdomain.com`
3. Configure your reverse proxy (Nginx, Caddy, Cloudflare, Vercel rewrites, etc.) on `https://yourdomain.com` to:
   - Serve `frontend/dist` for application routes (with SPA fallback to `index.html`)
   - Proxy `/api/*` to the Node/Express backend and forward `Host`, `X-Forwarded-For`, and `X-Forwarded-Proto` headers over HTTPS.

Because UI and `/api/*` share the same origin over HTTPS, `httpOnly`, `secure`, `SameSite=Lax` authentication cookies work without cross-site cookie exceptions.

---

## Testing & Verification Summary

- **Backend 76-Test Regression Suite (Phase 6):** **76 Passed, 0 Failed, 0 Blocked** against the isolated `blog-app-test` database (covering auth, validation, `/api/users/me` DB check & deleted-user rejection, blogs, 24h feed, pagination bounds, comments, admin endpoints, cascade deletion, 404 JSON, and malformed JSON).
- **Frontend Production Build:** `npm --prefix frontend run build` succeeded (`67 modules transformed`, `0` errors).
- **Browser E2E & Responsive/Accessibility Visual QA (Phase 5):** **Deferred / Not Run** (reason: Chrome DevTools MCP connection issue with Brave Browser). UI screenshots and live browser walkthroughs will be added once Phase 5 is resumed.

## Contribution / Agent Guidance

See [AGENTS.md](./AGENTS.md) for engineering standards and collaboration guidelines.
