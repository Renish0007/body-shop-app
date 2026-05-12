# ROADMAP.md - Body Shop Automation

## Phase 1: MVP (Current)
- Core UI: Dashboard, Repair Pipeline, AI Dispatch, Fleet/Staff views — DONE
- Supabase backend with full schema and seed data — DONE
- Gemini AI integration (logistics optimization, maps grounding, dispatch messaging) — DONE
- Shared Google Drive workspace for collaboration — DONE

## Phase 2: Production Hardening
- Enable Supabase RLS policies per table
- Add Supabase Auth (email/password for shop staff)
- Real-time subscriptions for PO status changes
- Error boundaries and loading states across all views
- Mobile-responsive layout optimization

## Phase 3: Integrations & Automation
- SMS/push notifications to drivers via Twilio or Firebase
- Automated parts ordering via supplier APIs
- Invoice generation and PDF export
- Email notifications to rental partners on status changes
- n8n workflow automations for repeat tasks

## Phase 4: Scale & Intelligence
- Multi-tenant support for additional shop locations
- Predictive analytics: repair time estimates, parts demand forecasting
- Photo-based damage assessment via Gemini Vision
- Customer-facing portal for rental companies to track their vehicles
- Financial reporting dashboard with P&L per vehicle/partner
