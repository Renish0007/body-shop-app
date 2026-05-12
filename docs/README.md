# AutoFlow AI - Body Shop Workflow Automation

An intelligent workflow platform for managing high-frequency rental fleet repairs across multiple Queens-based body shop facilities (Ozone Autobody).

## Features
- **Dashboard**: 4 KPI cards (Pending Pickups, Active Repairs, Fleet Readiness, Network Load) + warehouse capacity bar charts + job status/fleet health pie charts
- **Repair Pipeline**: Kanban board with 5 stages — Triage/Pickup, Checked In, Active Repair, Waiting Parts, QC/Ready. Clickable PO cards with full detail modals.
- **AI Dispatch**: 5-step workflow (INPUT → ANALYZING → REVIEW → EXECUTING → DONE). Uses Gemini Thinking Mode for logistics optimization, Maps grounding for location verification, and flash model for driver SMS drafting.
- **Fleet & Staff**: Tabbed interface for Warehouses, Rental Partners, Staff (55), Global Fleet, and Invoices with search filtering and status badges.

## Tech Stack
- React 19.2 + TypeScript + Vite + Tailwind CSS (CDN)
- Google Gemini API (@google/genai 1.30) for AI reasoning
- Supabase PostgreSQL for persistent data
- Recharts 3.4.1 for analytics visualizations
- lucide-react 0.554 for icons

## Getting Started
1. Clone repo and run `npm install`
2. Set up `.env.local` with GEMINI_API_KEY, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
3. Run schema.sql then seed.sql in Supabase SQL Editor
4. Run `npm run dev`

## Business Context
Ozone Autobody operates 2 facilities in Queens, NY servicing rental fleet damage repairs for Avis, Hertz, Sixt, Uhaul, Delta, and DSNY. The platform automates job intake, driver dispatch, repair tracking, and parts ordering.
