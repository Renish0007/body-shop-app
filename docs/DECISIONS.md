# DECISIONS.md - Body Shop Automation

## ADR-001: Supabase over Firebase
- **Decision**: Use Supabase PostgreSQL instead of Firebase
- **Why**: Full SQL support, better for relational data (vehicles → rental companies, staff → warehouses), row-level security, real-time subscriptions built in
- **Trade-off**: Smaller ecosystem than Firebase, but SQL is a better fit for operations data

## ADR-002: Gemini API with Thinking Mode
- **Decision**: Use gemini-3-pro-preview with 32K thinking budget for logistics optimization
- **Why**: Complex multi-variable assignment (vehicle damage, warehouse capacity, staff availability, location proximity) benefits from extended reasoning
- **Trade-off**: Higher latency per request, but accuracy matters more for dispatch decisions

## ADR-003: React 19 + Vite over Next.js
- **Decision**: Vanilla React 19 with Vite, no framework
- **Why**: This is a single-page operations dashboard, not a content site. No SSR needed. Vite gives fast HMR and simple config.
- **Trade-off**: No built-in routing (using manual state-based views), but keeps the stack minimal

## ADR-004: Tailwind CDN over PostCSS build
- **Decision**: Load Tailwind via CDN script tag instead of PostCSS pipeline
- **Why**: Faster setup, no build config complexity. For an internal tool, bundle size optimization isn't critical.
- **Trade-off**: Slightly larger payload, no tree-shaking of unused classes

## ADR-005: RLS Disabled for MVP
- **Decision**: Disable row-level security on all tables during development
- **Why**: Speeds up development iteration. No auth system yet.
- **Action required**: Re-enable RLS with proper policies before any production deployment
