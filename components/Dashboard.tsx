
import React from 'react';
import { PurchaseOrder, Warehouse, Vehicle, VehicleStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { MOCK_VEHICLES } from '../constants';

interface DashboardProps {
  pos: PurchaseOrder[];
  warehouses: Warehouse[];
}

const Dashboard: React.FC<DashboardProps> = ({ pos, warehouses }) => {
  // Calculate Stats
  const activeRepairs = pos.filter(p => p.status !== 'COMPLETED' && p.status !== 'PENDING_PICKUP').length;
  const pendingPickups = pos.filter(p => p.status === 'PENDING_PICKUP').length;
  
  // Calculate Fleet Readiness based on MOCK_VEHICLES
  const totalVehicles = MOCK_VEHICLES.length;
  const availableVehicles = MOCK_VEHICLES.filter(v => v.status === VehicleStatus.AVAILABLE).length;
  const readinessRate = Math.round((availableVehicles / totalVehicles) * 100);

  // Data for charts
  const warehouseLoadData = warehouses.map(w => ({
    name: w.name.split(' ')[0], // Short name
    Load: w.currentLoad,
    Capacity: w.capacity
  }));

  const statusData = [
    { name: 'Pending', value: pendingPickups },
    { name: 'Active', value: activeRepairs },
    { name: 'Completed', value: 12 }, // Placeholder for month summary
  ];
  
  const fleetData = [
    { name: 'Ready', value: availableVehicles },
    { name: 'Down', value: totalVehicles - availableVehicles },
  ];

  const COLORS = ['#f59e0b', '#3b82f6', '#10b981'];
  const FLEET_COLORS = ['#10b981', '#ef4444'];

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-full">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Operations Dashboard</h2>
        <p className="text-slate-500">Real-time fleet repair analytics</p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="text-sm text-slate-500 font-medium uppercase">Pending Pickups</div>
          <div className="text-4xl font-bold text-amber-500 mt-2">{pendingPickups}</div>
          <div className="text-xs text-slate-400 mt-1">Requires dispatch</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="text-sm text-slate-500 font-medium uppercase">Active Repairs</div>
          <div className="text-4xl font-bold text-blue-600 mt-2">{activeRepairs}</div>
          <div className="text-xs text-slate-400 mt-1">In workshop</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="text-sm text-slate-500 font-medium uppercase">Fleet Readiness</div>
          <div className="text-4xl font-bold text-emerald-500 mt-2">{readinessRate}%</div>
          <div className="text-xs text-slate-400 mt-1">{availableVehicles} of {totalVehicles} units</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="text-sm text-slate-500 font-medium uppercase">Network Load</div>
          <div className="text-4xl font-bold text-slate-900 mt-2">
            {Math.round((warehouses.reduce((a, b) => a + b.currentLoad, 0) / warehouses.reduce((a, b) => a + b.capacity, 0)) * 100)}%
          </div>
          <div className="text-xs text-slate-400 mt-1">Occupied bays</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Warehouse Capacity Utilization</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={warehouseLoadData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                cursor={{fill: '#f1f5f9'}}
              />
              <Legend iconType="circle" />
              <Bar dataKey="Load" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Capacity" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-96">
          <h3 className="text-lg font-semibold mb-4 text-slate-800">Job Status & Fleet Health</h3>
          <div className="grid grid-cols-2 h-full">
            <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                    <Pie data={statusData} innerRadius={40} outerRadius={70} paddingAngle={5} dataKey="value">
                        {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                </PieChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height="80%">
                <PieChart>
                    <Pie data={fleetData} innerRadius={40} outerRadius={70} paddingAngle={5} dataKey="value">
                        {fleetData.map((entry, index) => <Cell key={`cell-fleet-${index}`} fill={FLEET_COLORS[index % FLEET_COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-8 col-span-2 -mt-10">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Ready for Service
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <span className="w-3 h-3 rounded-full bg-red-500"></span> Down / Damaged
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
