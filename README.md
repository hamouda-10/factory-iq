# FACTORY IQ — Industrial Operations OS (demo)

A working front-end demo of a factory operations platform: production orders, machines, maintenance, employees and shifts, live IoT sensors, alerts and OEE analytics — in one app instead of ten spreadsheets.

Arabic (RTL) by default with an English switch, dark and light themes, six permission roles, and a command palette (Ctrl/Cmd + K).

**Live demo:** https://factory-iq.pages.dev

## What is inside

- Landing page + demo login (pick a role, no password, no account needed)
- Dashboard with OEE, availability, quality and live machine states
- Production orders with progress and status filters
- Machines list and per-machine detail (sensors, history, work orders)
- Maintenance requests on a kanban board (open / in progress / done)
- Employees and shift coverage
- IoT simulator: live sensor values with configurable thresholds
- Alerts feed with acknowledge / resolve
- OEE analytics with charts and line breakdowns
- Reports with CSV export
- Spare-parts inventory with low-stock warnings
- Settings: thresholds, language, theme, role

## Stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3 with a CSS-variable design system (light/dark)
- React Router 6
- lucide-react icons

All data is generated demo data stored in the browser's `localStorage`. There is no backend, no account, no payment and no external service.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build

```bash
npm run build      # type-check + bundle into dist/
npm run preview    # serve dist/ on http://localhost:4173
```

## Deploy

The site is a static bundle, deployed to Cloudflare Pages (project `factory-iq`) by uploading the contents of `dist/`:

```bash
npm run build
# then upload dist/ in the Cloudflare dashboard: Workers & Pages -> factory-iq -> Create deployment
```

Any static host works the same way (Netlify, Vercel, GitHub Pages); build command `npm run build`, output directory `dist`.

## Structure

```
src/
  pages/         one file per screen
  components/    shell, UI kit, charts, logo
  lib/           demo data, store, auth, i18n, theme, formatting
  index.css      design tokens + utilities
public/
  img/           imagery used on the landing page
```
