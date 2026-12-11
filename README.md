# Kachara Bazar — Smart Municipal Waste Management & Circular Eco-Reward Platform

Built for the **Bhopal Municipal Corporation (BMC)** 8-ward pilot across Arera Colony, MP Nagar, Kolar Road, Habibganj, Shahpura, TT Nagar, Govindpura BHEL, and Chowk Bazaar.

## Architecture (Monorepo)
- `client/` — React 18, Vite, Tailwind CSS, Zustand, Leaflet / React-Leaflet, Recharts, Socket.io Client
- `server/` — Node.js (ESM), Express.js, Mongoose (GeoJSON `2dsphere` + TTL telemetry), Socket.io, Helmet, Express Rate Limit, Express Validator, Jest + Supertest
- `api/` — Serverless Vercel entrypoint (`api/index.js`, `api/[...path].js`) backed by cached `connectDB()` + `seedIfEmpty()`

## Quick Start (VS Code)

1. Configure environment variables from `.env.example` in `server/` and `client/`:
   ```powershell
   Copy-Item server\.env.example server\.env
   Copy-Item client\.env.example client\.env
   ```
   Update `MONGODB_URI` in `server/.env` with your local MongoDB or Atlas URI (include `/kachara_bazar` database path, e.g. `mongodb+srv://.../kachara_bazar?retryWrites=true&w=majority`).
2. Install all workspace dependencies:
   ```powershell
   npm install
   ```
3. Run development servers (`API` on `:5000`, `WEB` on `:5173`):
   ```powershell
   npm run dev
   ```
4. Run automated integration tests:
   ```powershell
   npm test
   ```
5. Build production frontend bundle:
   ```powershell
   npm run build
   ```

## Troubleshooting
- **`EADDRINUSE: port 5000`**: Stop any leftover Node process on port 5000 before starting `npm run dev`:
  ```powershell
  Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }
  ```
- **Vercel Deployment**: Keep **Root Directory** as repository root (`./`) so `vercel.json` builds `client/dist` and bundles `api/` + `server/`. Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_ORIGIN` in Vercel Environment Variables.

## Demo Accounts (`Demo@1234`)
- **Admin**: `admin@kachrabazar.in`
- **Sanitation Worker**: `worker1@kachrabazar.in`
- **Citizen**: `citizen@kachrabazar.in`

## Attribution
Developed at **SIRTE Bhopal** by Sourabh Patel, Vishal Dhakad, Rehman Khan, and Zeeshan Ashraf under the guidance of **Prof. Virendra Singh**.
