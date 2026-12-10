# Kachara Bazar — Smart Municipal Waste Management & Circular Eco-Reward Platform

Built for the **Bhopal Municipal Corporation (BMC)** 8-ward pilot across Arera Colony, MP Nagar, Kolar Road, Habibganj, Shahpura, TT Nagar, Govindpura BHEL, and Chowk Bazaar.

## Architecture (Monorepo)
- `client/` — React 18, Vite, Tailwind CSS, Zustand, Leaflet / React-Leaflet, Recharts, Socket.io Client
- `server/` — Node.js (ESM), Express.js, Mongoose (GeoJSON `2dsphere` + TTL telemetry), Socket.io, Helmet, Express Rate Limit, Express Validator, Jest + Supertest
- `api/` — Serverless Vercel entrypoint (`api/index.js`, `api/[...path].js`) backed by cached `connectDB()` + `seedIfEmpty()`

## Quick Start

1. Configure environment variables from `.env.example` in `server/` and `client/`:
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```
2. Install all workspace dependencies:
   ```bash
   npm install
   ```
3. Run development servers (`API` on `:5000`, `WEB` on `:5173`):
   ```bash
   npm run dev
   ```
4. Run automated integration tests:
   ```bash
   npm test
   ```
5. Build production frontend bundle:
   ```bash
   npm run build
   ```

## Demo Accounts (`Demo@1234`)
- **Admin**: `admin@kachrabazar.in`
- **Sanitation Worker**: `worker1@kachrabazar.in`
- **Citizen**: `citizen@kachrabazar.in`

## Attribution
Developed at **SIRTE Bhopal** by Sourabh Patel, Vishal Dhakad, Rehman Khan, and Zeeshan Ashraf under the guidance of **Prof. Virendra Singh**.
