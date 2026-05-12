CLAUDE.md - Body Shop Automation

Project: AutoFlow AI - Body Shop Workflow Automation
Owner: Renish Habib (getrichwithrenish@gmail.com)

## Tech Stack
- Frontend: React 19 + TypeScript + Vite + Tailwind CSS (CDN)
- AI/Reasoning: Google Gemini API (gemini-3-pro-preview for logistics thinking, gemini-2.5-flash for Maps grounding, gemini-3-flash-preview for text)
- Backend: Supabase PostgreSQL (project: nmbrwzqgypyxspbivdjd)
- Charts: Recharts 3.4.1
- Icons: lucide-react 0.554
- State: React hooks with optimistic updates

## Architecture
- App.tsx - Root component, state management, Supabase data loading
- components/Navbar.tsx - Fixed left sidebar navigation
- components/Dashboard.tsx - KPI cards + Recharts visualizations
- components/OperationsBoard.tsx - Kanban repair pipeline (5 stages)
- components/WorkflowAutomation.tsx - AI Dispatch (5-step workflow with Gemini)
- components/DataView.tsx - Fleet/Staff/Invoices tabbed data tables
- services/supabaseService.ts - CRUD operations with snake_case transforms
- services/geminiService.ts - 3 AI functions (logistics, maps, dispatch)
- lib/supabase.ts - Supabase client initialization
- supabase/schema.sql - 6 tables with foreign keys
- supabase/seed.sql - Sample data (2 warehouses, 6 partners, 20 staff, 8 vehicles)

## Database Tables
- warehouses - id, name, address, capacity, current_load, specialties[]
- rental_companies - id, name, contact info, address
- staff - id, name, profession, shift, warehouse_id (FK), status
- vehicles - vin (PK), make/model/year, license_plate, owner_id (FK), status
- purchase_orders - id, rental_company_id, vehicle_vin, damage, status, assigned warehouse/driver, dates, cost, ai_analysis
- parts_orders - id, purchase_order_id (FK cascade), part_name, status, eta

## Conventions
- TypeScript strict mode, Tailwind utility classes inline, lucide-react icons throughout
- CamelCase in frontend, snake_case in Supabase - transforms in supabaseService.ts
- RLS disabled for development phase - re-enable before production
- Env vars: GEMINI_API_KEY, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
