# claude-design-ui / body-shop-app

New UI screens generated with the Claude Design approach. Non-invasive — nothing in `components/` or `pages/` was touched.

## Files

- **`FleetCommandCenter.tsx`** — Executive "command center" dashboard for AutoFlow AI. Live KPI strip, pipeline stage stack, 14-day throughput chart (recharts), technician workload bars, SLA-exception feed, warehouse capacity, and an AI-insight action banner. Self-contained with mock data, no service imports.

## Wire it into the live app (one-line change)

Add a new view to `App.tsx`:

```tsx
import FleetCommandCenter from './claude-design-ui/FleetCommandCenter';
// ...inside the currentView switch:
{currentView === 'command' && <FleetCommandCenter />}
```

Then add a "Command Center" item to `components/Navbar.tsx` that calls `onNavigate('command')`.

## Dependencies

Uses only deps already in `package.json`: `react`, `lucide-react`, `recharts`. No new installs.
