
import React, { useState } from 'react';
import { Warehouse, RentalCompany, Staff, Vehicle, PurchaseOrder, VehicleStatus } from '../types';
import { Building2, Car, User, FileText, Search, Clock } from 'lucide-react';

interface DataViewProps {
  warehouses: Warehouse[];
  rentalCompanies: RentalCompany[];
  staff: Staff[];
  vehicles: Vehicle[];
  pos: PurchaseOrder[];
  searchQuery: string;
}

type TabID = 'WAREHOUSES' | 'COMPANIES' | 'STAFF' | 'VEHICLES' | 'PO';

const DataView: React.FC<DataViewProps> = ({ warehouses, rentalCompanies, staff, vehicles, pos, searchQuery }) => {
  const [activeTab, setActiveTab] = useState<TabID>('WAREHOUSES');

  const tabs: { id: TabID; label: string; icon: React.ElementType }[] = [
    { id: 'WAREHOUSES', label: 'Queens Hubs', icon: Building2 },
    { id: 'COMPANIES', label: 'Rental Partners', icon: Building2 }, 
    { id: 'STAFF', label: 'Staff (55)', icon: User },
    { id: 'VEHICLES', label: 'Global Fleet', icon: Car },
    { id: 'PO', label: 'Invoices', icon: FileText },
  ];

  const TableHeader = ({ cols }: { cols: string[] }) => (
    <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold tracking-widest border-b border-slate-200">
      <tr>
        {cols.map(c => <th key={c} className="px-6 py-4 text-left">{c}</th>)}
      </tr>
    </thead>
  );

  const getStatusStyle = (status: VehicleStatus) => {
    switch (status) {
        case VehicleStatus.AVAILABLE: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        case VehicleStatus.DAMAGED: return 'bg-amber-50 text-amber-700 border-amber-200';
        case VehicleStatus.IN_REPAIR: return 'bg-blue-50 text-blue-700 border-blue-200';
        case VehicleStatus.TOTALED: return 'bg-red-50 text-red-700 border-red-200';
        default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const q = searchQuery.toLowerCase();

  const filteredStaff = staff.filter(s => 
    s.name.toLowerCase().includes(q) || s.profession.toLowerCase().includes(q) || s.shift.toLowerCase().includes(q)
  );

  const filteredVehicles = vehicles.filter(v => 
    v.vin.toLowerCase().includes(q) || v.make.toLowerCase().includes(q) || v.model.toLowerCase().includes(q) || v.licensePlate.toLowerCase().includes(q)
  );

  return (
    <div className="p-8 bg-slate-50 min-h-full">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Ozone Resource Matrix</h2>
        <p className="text-slate-500">Managing 2 facilities, 6 partners, and 55 expert staff.</p>
      </header>

      {/* Tabs */}
      <div className="flex space-x-1 bg-white p-1 rounded-xl shadow-sm border border-slate-200 mb-6 w-fit">
        {tabs.map((t) => {
            const Icon = t.icon;
            return (
                <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`flex items-center px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                        activeTab === t.id 
                        ? 'bg-slate-900 text-white shadow-lg' 
                        : 'text-slate-500 hover:bg-slate-50'
                    }`}
                >
                    <Icon size={16} className="mr-2" />
                    {t.label}
                </button>
            );
        })}
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full whitespace-nowrap">
            {activeTab === 'WAREHOUSES' && (
                <>
                    <TableHeader cols={['Name', 'Specialties', 'Occupancy', 'Location']} />
                    <tbody className="divide-y divide-slate-100">
                        {warehouses.map((w) => (
                            <tr key={w.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4">
                                  <div className="font-bold text-slate-900">{w.name}</div>
                                  <div className="text-[10px] text-slate-400 font-mono">{w.id}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex gap-1 flex-wrap max-w-xs">
                                        {w.specialties.map((s) => (
                                            <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-bold rounded border border-slate-200 uppercase">{s}</span>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-slate-900" style={{ width: `${(w.currentLoad/w.capacity)*100}%`}}></div>
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-500">{w.currentLoad}/{w.capacity}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-xs text-slate-500">{w.address.street}, {w.address.city}</td>
                            </tr>
                        ))}
                    </tbody>
                </>
            )}

            {activeTab === 'STAFF' && (
                <>
                     <TableHeader cols={['Name', 'Profession', 'Shift', 'Shop', 'Status']} />
                     <tbody className="divide-y divide-slate-100">
                        {filteredStaff.map((s) => (
                            <tr key={s.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4 font-bold text-slate-900 text-sm">{s.name}</td>
                                <td className="px-6 py-4">
                                    <span className="px-2 py-1 bg-amber-50 text-amber-700 text-[10px] font-black rounded border border-amber-200">{s.profession}</span>
                                </td>
                                <td className="px-6 py-4 text-xs font-medium text-slate-600">
                                    <div className="flex items-center gap-1.5 uppercase tracking-tighter">
                                      <Clock size={12} className="text-slate-400" />
                                      {s.shift}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-xs text-slate-500">
                                    {warehouses.find(w => w.id === s.warehouseId)?.name.split(' ')[1]}
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`w-2.5 h-2.5 rounded-full inline-block ${s.status === 'AVAILABLE' ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                                </td>
                            </tr>
                        ))}
                     </tbody>
                </>
            )}

            {activeTab === 'VEHICLES' && (
                <>
                    <TableHeader cols={['Unit Identity', 'Partner', 'VIN', 'Status']} />
                    <tbody className="divide-y divide-slate-100">
                        {filteredVehicles.map((v) => (
                            <tr key={v.vin} className="hover:bg-slate-50">
                                <td className="px-6 py-4">
                                    <div className="font-bold text-slate-900 text-sm">{v.year} {v.make} {v.model}</div>
                                    <div className="text-[11px] font-black text-slate-400 font-mono">{v.licensePlate}</div>
                                </td>
                                <td className="px-6 py-4 text-xs font-bold text-slate-600">
                                    {rentalCompanies.find(c => c.id === v.ownerId)?.name}
                                </td>
                                <td className="px-6 py-4 font-mono text-[10px] text-slate-400">{v.vin}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-[10px] font-black border ${getStatusStyle(v.status)} uppercase tracking-tighter`}>
                                        {v.status.replace('_', ' ')}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </>
            )}

            {/* Other tabs remain similar but with consistent styling */}
          </table>
        </div>
      </div>
    </div>
  );
};

export default DataView;
