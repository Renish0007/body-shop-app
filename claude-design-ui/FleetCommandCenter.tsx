import React, { useMemo, useState } from 'react';
import {
  Activity, AlertTriangle, ArrowUpRight, Bolt, Building2, CheckCircle2, Clock, DollarSign,
  Gauge, Loader2, MapPin, Package, ShieldCheck, Sparkles, TrendingUp, Truck, Users, Wrench
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';

// ─── Types (mirrors ../types.ts — inlined so this file is drop-in) ─────────────
type RepairStatus =
  | 'PENDING_PICKUP' | 'AT_WAREHOUSE' | 'IN_PROGRESS'
  | 'WAITING_PARTS' | 'READY_FOR_DELIVERY' | 'COMPLETED';

interface PipelineStage {
  key: RepairStatus;
  label: string;
  count: number;
  pct: number;
  tone: string;
}

interface TechLoad {
  id: string;
  name: string;
  role: string;
  load: number;
  poCount: number;
  status: 'AVAILABLE' | 'BUSY';
}

interface AlertFeedItem {
  id: string;
  poId: string;
  vehicle: string;
  rentalCo: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  message: string;
  minutesAgo: number;
}

// ─── Mock data — self-contained ────────────────────────────────────────────────
const KPIS = [
  { label: 'Vehicles In-Service', value: 62, delta: '+4 vs yesterday', icon: Truck, tone: 'text-sky-600', bg: 'bg-sky-50' },
  { label: 'Avg Cycle Time', value: '3.8 days', delta: '-0.6 vs last wk', icon: Clock, tone: 'text-emerald-600', bg: 'bg-emerald-50' },
  { label: 'SLA Breach Risk', value: 7, delta: '3 critical', icon: AlertTriangle, tone: 'text-amber-600', bg: 'bg-amber-50' },
  { label: 'Revenue MTD', value: '$284.3K', delta: '+12.4% MoM', icon: DollarSign, tone: 'text-violet-600', bg: 'bg-violet-50' },
];

const PIPELINE: PipelineStage[] = [
  { key: 'PENDING_PICKUP',     label: 'Pending Pickup',   count: 8,  pct: 13, tone: 'bg-slate-400' },
  { key: 'AT_WAREHOUSE',       label: 'Intake',           count: 11, pct: 18, tone: 'bg-sky-500' },
  { key: 'IN_PROGRESS',        label: 'In Repair',        count: 24, pct: 39, tone: 'bg-indigo-500' },
  { key: 'WAITING_PARTS',      label: 'Parts Hold',       count: 9,  pct: 14, tone: 'bg-amber-500' },
  { key: 'READY_FOR_DELIVERY', label: 'Ready',            count: 6,  pct: 10, tone: 'bg-emerald-500' },
  { key: 'COMPLETED',          label: 'Delivered (24h)',  count: 4,  pct: 6,  tone: 'bg-slate-700' },
];

const THROUGHPUT_14D = [
  { d: 'M',  intake: 8,  closed: 6 },
  { d: 'T',  intake: 11, closed: 9 },
  { d: 'W',  intake: 9,  closed: 12 },
  { d: 'T',  intake: 14, closed: 11 },
  { d: 'F',  intake: 17, closed: 14 },
  { d: 'S',  intake: 6,  closed: 5 },
  { d: 'S',  intake: 3,  closed: 2 },
  { d: 'M',  intake: 12, closed: 10 },
  { d: 'T',  intake: 15, closed: 13 },
  { d: 'W',  intake: 10, closed: 14 },
  { d: 'T',  intake: 13, closed: 12 },
  { d: 'F',  intake: 18, closed: 16 },
  { d: 'S',  intake: 7,  closed: 8 },
  { d: 'S',  intake: 4,  closed: 5 },
];

const TECH_LOAD: TechLoad[] = [
  { id: 'ST-003', name: 'Carlos T.',   role: 'BODY_TECH', load: 92, poCount: 6, status: 'BUSY' },
  { id: 'ST-007', name: 'George W.',   role: 'PAINTER',   load: 78, poCount: 4, status: 'BUSY' },
  { id: 'ST-012', name: 'Luis M.',     role: 'MECHANIC',  load: 64, poCount: 5, status: 'BUSY' },
  { id: 'ST-018', name: 'Steve R.',    role: 'BODY_TECH', load: 41, poCount: 2, status: 'AVAILABLE' },
  { id: 'ST-022', name: 'Will S.',     role: 'DETAILER',  load: 28, poCount: 3, status: 'AVAILABLE' },
];

const ALERTS: AlertFeedItem[] = [
  { id: 'A-1', poId: 'OZONE-2411', vehicle: 'BMW X5 · SIXT-88',    rentalCo: 'Sixt',  severity: 'HIGH',   message: 'Parts ETA slipped past SLA deadline',       minutesAgo: 6 },
  { id: 'A-2', poId: 'OZONE-2408', vehicle: 'Ford Transit · AVIS', rentalCo: 'Avis',  severity: 'HIGH',   message: 'In repair 6d — exceeds 4d SLA',             minutesAgo: 22 },
  { id: 'A-3', poId: 'OZONE-2413', vehicle: 'Tesla M3 · DLTA-01',  rentalCo: 'Delta', severity: 'MEDIUM', message: 'Awaiting rental-co approval for estimate',  minutesAgo: 48 },
  { id: 'A-4', poId: 'OZONE-2402', vehicle: 'Mack TerraPro · DSNY',rentalCo: 'DSNY',  severity: 'LOW',    message: 'QA review scheduled — tech unassigned',     minutesAgo: 95 },
];

const WAREHOUSE_LOAD = [
  { id: 'WH-01', name: 'Ozone Main Body & Mech.', cap: 80, load: 62, specialties: ['Collision', 'Mechanical', 'Frame'] },
  { id: 'WH-02', name: 'Detail & Paint Studio',   cap: 45, load: 12, specialties: ['Paint', 'Detail', 'PDR'] },
];

// ─── Small UI atoms ────────────────────────────────────────────────────────────
const Card: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <div className={`bg-white border border-slate-200 rounded-xl shadow-sm ${className}`}>{children}</div>
);

const SeverityPill: React.FC<{ sev: AlertFeedItem['severity'] }> = ({ sev }) => {
  const map = {
    HIGH:   'bg-rose-50 text-rose-700 ring-rose-200',
    MEDIUM: 'bg-amber-50 text-amber-700 ring-amber-200',
    LOW:    'bg-slate-100 text-slate-600 ring-slate-200',
  } as const;
  return (
    <span className={`text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded ring-1 ring-inset ${map[sev]}`}>
      {sev}
    </span>
  );
};

// ─── Component ─────────────────────────────────────────────────────────────────
const FleetCommandCenter: React.FC = () => {
  const [range, setRange] = useState<'24h' | '7d' | 'MTD'>('7d');

  const totalInPipeline = useMemo(
    () => PIPELINE.filter(p => p.key !== 'COMPLETED').reduce((s, p) => s + p.count, 0),
    []
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-10 backdrop-blur bg-white/80 border-b border-slate-200">
        <div className="max-w-[1600px] mx-auto px-8 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Gauge className="w-3.5 h-3.5" />
              <span>AutoFlow AI</span>
              <span className="text-slate-300">/</span>
              <span>Command Center</span>
              <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full ring-1 ring-inset ring-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight mt-1">Fleet Command Center</h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              {(['24h', '7d', 'MTD'] as const).map(r => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition ${
                    range === r ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <button className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition">
              <Sparkles className="w-3.5 h-3.5" />
              Ask AutoFlow AI
            </button>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className="max-w-[1600px] mx-auto px-8 py-8 space-y-8">
        {/* KPI strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {KPIS.map(({ label, value, delta, icon: Icon, tone, bg }) => (
            <Card key={label} className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</div>
                  <div className="mt-2 text-3xl font-semibold tracking-tight">{value}</div>
                  <div className="mt-1 text-xs text-slate-500 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> {delta}
                  </div>
                </div>
                <div className={`w-10 h-10 rounded-lg ${bg} ${tone} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </Card>
          ))}
        </section>

        {/* Pipeline + Throughput */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Pipeline */}
          <Card className="xl:col-span-2 p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-slate-400" />
                  Repair Pipeline
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{totalInPipeline} active POs across 6 stages</p>
              </div>
              <a className="text-xs text-slate-500 hover:text-slate-700 inline-flex items-center gap-1 cursor-pointer">
                Open Operations Board <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>

            {/* Stacked bar */}
            <div className="flex w-full h-3 rounded-full overflow-hidden ring-1 ring-inset ring-slate-200">
              {PIPELINE.map(p => (
                <div key={p.key} className={`${p.tone} transition-all`} style={{ width: `${p.pct}%` }} title={`${p.label} · ${p.count}`} />
              ))}
            </div>

            {/* Stage cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-5">
              {PIPELINE.map(p => (
                <div key={p.key} className="group rounded-lg border border-slate-200 p-3 hover:border-slate-300 hover:shadow-sm transition cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${p.tone}`} />
                    <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wide truncate">{p.label}</span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <div className="text-2xl font-semibold tabular-nums">{p.count}</div>
                    <div className="text-xs text-slate-400">{p.pct}%</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Throughput */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-slate-400" />
                  Intake vs Closed · 14d
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Daily throughput</p>
              </div>
            </div>
            <div className="h-44 -ml-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={THROUGHPUT_14D}>
                  <defs>
                    <linearGradient id="gIntake" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gClosed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="d" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={24} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                  <Area type="monotone" dataKey="intake" stroke="#6366f1" strokeWidth={2} fill="url(#gIntake)" />
                  <Area type="monotone" dataKey="closed" stroke="#10b981" strokeWidth={2} fill="url(#gClosed)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
              <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-indigo-500" />Intake</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />Closed</span>
            </div>
          </Card>
        </section>

        {/* Lower grid: Tech load + Alerts + Warehouse */}
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Tech load */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400" />
                  Technician Workload
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Top 5 active · live</p>
              </div>
              <span className="text-[11px] font-medium text-slate-400">{TECH_LOAD.length} of 55</span>
            </div>
            <ul className="space-y-3">
              {TECH_LOAD.map(t => (
                <li key={t.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-200 to-slate-100 ring-1 ring-slate-200 flex items-center justify-center text-xs font-semibold text-slate-600 shrink-0">
                    {t.name.split(' ').map(p => p[0]).join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-slate-900 truncate">{t.name}</div>
                      <div className="text-[11px] font-medium tabular-nums text-slate-500">{t.poCount} POs</div>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            t.load >= 85 ? 'bg-rose-500' : t.load >= 65 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${t.load}%` }}
                        />
                      </div>
                      <div className="text-[11px] text-slate-400 tabular-nums w-8 text-right">{t.load}%</div>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{t.role.replace('_', ' ').toLowerCase()}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {/* Alert feed */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  SLA & Exception Feed
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Needs ops decision</p>
              </div>
              <button className="text-xs text-slate-500 hover:text-slate-700">Clear</button>
            </div>
            <ul className="space-y-3">
              {ALERTS.map(a => (
                <li key={a.id} className="rounded-lg border border-slate-200 p-3 hover:border-slate-300 transition cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <SeverityPill sev={a.severity} />
                      <span className="text-xs font-mono text-slate-500">{a.poId}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">{a.minutesAgo}m ago</span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-900">{a.message}</p>
                  <div className="mt-1 text-xs text-slate-500">{a.vehicle} · {a.rentalCo}</div>
                </li>
              ))}
            </ul>
          </Card>

          {/* Warehouse capacity */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  Warehouse Capacity
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Utilisation & specialties</p>
              </div>
            </div>
            <ul className="space-y-5">
              {WAREHOUSE_LOAD.map(w => {
                const pct = Math.round((w.load / w.cap) * 100);
                const tone = pct >= 85 ? 'text-rose-600 bg-rose-50' : pct >= 60 ? 'text-amber-600 bg-amber-50' : 'text-emerald-600 bg-emerald-50';
                return (
                  <li key={w.id}>
                    <div className="flex items-start justify-between">
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{w.name}</div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                          <MapPin className="w-3 h-3" /> Queens, NY · {w.id}
                        </div>
                      </div>
                      <div className={`text-xs font-semibold px-2 py-0.5 rounded ${tone}`}>{pct}%</div>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${pct >= 85 ? 'bg-rose-500' : pct >= 60 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                      {w.specialties.map(s => (
                        <span key={s} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{s}</span>
                      ))}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">{w.load} of {w.cap} bays in use</div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">Parts</div>
                <div className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-slate-900">
                  <Package className="w-3.5 h-3.5" /> 24
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">QA Pass</div>
                <div className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-slate-900">
                  <ShieldCheck className="w-3.5 h-3.5" /> 98%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">Rework</div>
                <div className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-slate-900">
                  <Wrench className="w-3.5 h-3.5" /> 1.2%
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* AI Insight banner */}
        <section>
          <Card className="p-5 bg-gradient-to-r from-slate-900 to-slate-800 border-slate-900 text-white">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="text-xs font-medium text-slate-300 uppercase tracking-wider">AutoFlow AI Insight · generated 2m ago</div>
                <p className="mt-1 text-sm leading-relaxed">
                  WH-01 is at <span className="font-semibold text-amber-300">78% utilisation</span> and trending to capacity by Thursday. Rerouting 3 incoming Avis intakes to WH-02 (currently 27%) shaves an estimated <span className="font-semibold text-emerald-300">1.4 days</span> off average cycle time this week.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-slate-900 rounded-md hover:bg-slate-100 transition">
                    <Bolt className="w-3.5 h-3.5" /> Apply suggestion
                  </button>
                  <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition">
                    <Loader2 className="w-3.5 h-3.5" /> Simulate impact
                  </button>
                  <button className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white transition">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Dismiss
                  </button>
                </div>
              </div>
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
};

export default FleetCommandCenter;
