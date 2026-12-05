# NEXORA Commerce — Enterprise Customer Storefront

**Tagline:** *Everything you need. Delivered intelligently.*

NEXORA Commerce is the customer-facing e-commerce web application built for **Project Sentinel**'s real-world simulation environment. It provides a dense, responsive, Amazon-scale shopping experience with an original NEXORA visual identity, real microservice integration, and OpenTelemetry-compatible observability.

## Technology Stack

- **Framework:** React 19 + TypeScript (strict mode) + Vite
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing:** React Router v7
- **Server State:** TanStack Query v5 + Axios
- **Client State:** Zustand v5 (persisted cart, auth session, UI preferences)
- **Icons & Motion:** Lucide React + Framer Motion
- **Notifications:** Sonner

## Quick Start (Windows PowerShell)

```powershell
# 1. Install dependencies
npm install

# 2. Configure environment variables
Copy-Item .env.example .env.local

# 3. Start development server
npm run dev

# 4. Run strict TypeScript check and production build
npx tsc --noEmit
npm run build
```

## Documentation Index

- [FRONTEND_ARCHITECTURE.md](./FRONTEND_ARCHITECTURE.md) — Folder structure, state management, and routing
- [API_INTEGRATION.md](./API_INTEGRATION.md) — Microservice contracts, error handling, and Demo Adapter isolation
- [TELEMETRY_INSTRUMENTATION.md](./TELEMETRY_INSTRUMENTATION.md) — OpenTelemetry traces, logs, metrics, and correlation IDs
- [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md) — Windows PowerShell setup and environment variables
