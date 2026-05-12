
import React, { useState } from 'react';
import { PurchaseOrder, RepairStatus, Warehouse, PartsOrder } from '../types';
import { MOCK_RENTAL_COMPANIES } from '../constants';
import { 
  ChevronRight, 
  Clock, 
  Wrench, 
  Package, 
  Truck, 
  CheckCircle2, 
  AlertCircle, 
  X,
  Info,
  MapPin,
  DollarSign,
  Calendar,
  Building2
} from 'lucide-react';

interface OperationsBoardProps {
  pos: PurchaseOrder[];
  warehouses: Warehouse[];
  onUpdateStatus: (id: string, status: RepairStatus) => void;
}

const STAGES: { status: RepairStatus; label: string; icon: any; color: string }[] = [
  { status: RepairStatus.PENDING_PICKUP, label: 'Triage / Pickup', icon: Truck, color: 'text-amber-500' },
  { status: RepairStatus.AT_WAREHOUSE, label: 'Checked In', icon: MapPin, color: 'text-blue-500' },
  { status: RepairStatus.IN_PROGRESS, label: 'Active Repair', icon: Wrench, color: 'text-indigo-600' },
  { status: RepairStatus.WAITING_PARTS, label: 'Waiting Parts', icon: Package, color: 'text-rose-500' },
  { status: RepairStatus.READY_FOR_DELIVERY, label: 'QC / Ready', icon: CheckCircle2, color: 'text-emerald-500' },
];

const OperationsBoard: React.FC<OperationsBoardProps> = ({ pos, warehouses, onUpdateStatus }) => {
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);

  const getNextStatus = (current: RepairStatus): RepairStatus | null => {
    const currentIndex = STAGES.findIndex(s => s.status === current);
    if (currentIndex === -1 || currentIndex === STAGES.length - 1) return null;
    return STAGES[currentIndex + 1].status;
  };

  const partner = selectedPO ? MOCK_RENTAL_COMPANIES.find(c => c.id === selectedPO.rentalCompanyId) : null;

  return (
    <div className="p-8 bg-slate-50 min-h-full">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-900">Repair Pipeline</h2>
        <p className="text-slate-500">Ozone Autobody active job tracking across Queens network.</p>
      </header>

      <div className="flex gap-4 overflow-x-auto pb-6">
        {STAGES.map((stage) => {
          const StageIcon = stage.icon;
          const stagePos = pos.filter(p => p.status === stage.status);

          return (
            <div key={stage.status} className="flex-shrink-0 w-80">
              <div className="flex items-center justify-between mb-4 px-2">
                <div className="flex items-center gap-2">
                  <StageIcon className={stage.color} size={18} />
                  <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider">{stage.label}</h3>
                </div>
                <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full text-xs font-bold">
                  {stagePos.length}
                </span>
              </div>

              <div className="space-y-3">
                {stagePos.map((po) => (
                  <div 
                    key={po.id}
                    className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow cursor-pointer group"
                    onClick={() => setSelectedPO(po)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-mono font-bold text-slate-400">{po.id}</span>
                      <span className="text-[10px] font-bold text-slate-400">{MOCK_RENTAL_COMPANIES.find(c => c.id === po.rentalCompanyId)?.name}</span>
                    </div>
                    
                    <h4 className="font-bold text-slate-900 leading-tight">
                      {po.vehicle.year} {po.vehicle.make} {po.vehicle.model}
                    </h4>
                    <p className="text-xs text-slate-500 mb-3 font-mono">{po.vehicle.licensePlate}</p>
                    
                    <div className="flex items-center gap-3 text-[11px] text-slate-400">
                      <div className="flex items-center gap-1">
                        <MapPin size={12} />
                        {po.assignedWarehouseId ? warehouses.find(w => w.id === po.assignedWarehouseId)?.name.split(' ')[1] : 'Unassigned'}
                      </div>
                    </div>
                  </div>
                ))}
                {stagePos.length === 0 && (
                  <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center text-slate-400 text-xs">
                    No vehicles in this stage
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail Modal */}
      {selectedPO && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-900 text-white">
              <div>
                <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-amber-500 text-slate-900 text-[10px] font-black rounded uppercase">
                        {selectedPO.status.replace('_', ' ')}
                    </span>
                    <span className="text-slate-400 text-xs font-mono">{selectedPO.id}</span>
                </div>
                <h3 className="text-2xl font-bold">
                  {selectedPO.vehicle.year} {selectedPO.vehicle.make} {selectedPO.vehicle.model}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedPO(null)}
                className="p-2 hover:bg-slate-800 rounded-full transition-colors"
              >
                <X size={20} className="text-slate-400" />
              </button>
            </div>

            <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 overflow-y-auto">
              {/* Left Column: Vehicle & Partner */}
              <div className="space-y-6">
                <section>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Building2 size={14} /> Rental Partner
                  </h4>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <p className="font-bold text-slate-900 text-lg">{partner?.name}</p>
                    <p className="text-xs text-slate-500">{partner?.contactName} • {partner?.contactEmail}</p>
                  </div>
                </section>

                <section>
                   <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Vehicle Details</h4>
                   <div className="grid grid-cols-2 gap-3">
                     <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Plate</p>
                        <p className="font-bold text-slate-800">{selectedPO.vehicle.licensePlate}</p>
                     </div>
                     <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">Color</p>
                        <p className="font-bold text-slate-800">{selectedPO.vehicle.color}</p>
                     </div>
                     <div className="col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-[10px] text-slate-400 uppercase font-bold">VIN</p>
                        <p className="font-mono text-xs text-slate-600 truncate">{selectedPO.vehicle.vin}</p>
                     </div>
                   </div>
                </section>

                <section>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Calendar size={14} /> Schedule
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Pickup Date:</span>
                      <span className="font-bold">{selectedPO.pickupDate || 'TBD'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Dropoff Est:</span>
                      <span className="font-bold">{selectedPO.dropoffDate || 'TBD'}</span>
                    </div>
                  </div>
                </section>
              </div>

              {/* Middle Column: Damage & Logistics */}
              <div className="space-y-6">
                <section>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                    <AlertCircle size={14} /> Damage Report
                  </h4>
                  <div className="bg-red-50 p-4 rounded-xl border border-red-100 text-sm text-red-900 leading-relaxed font-medium">
                    {selectedPO.damageDescription}
                  </div>
                </section>

                <section>
                   <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <MapPin size={14} /> Assigned Facility
                    </h4>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <p className="font-bold text-slate-800">{warehouses.find(w => w.id === selectedPO.assignedWarehouseId)?.name || 'Unassigned'}</p>
                      <p className="text-[10px] text-slate-400 uppercase mt-1">Queens, New York</p>
                    </div>
                </section>

                <section>
                   <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <DollarSign size={14} /> Financials
                    </h4>
                    <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex justify-between items-center">
                        <span className="text-emerald-800 text-xs font-bold uppercase">Estimated Total</span>
                        <span className="text-xl font-black text-emerald-600">${selectedPO.estimatedCost?.toLocaleString()}</span>
                    </div>
                </section>
              </div>

              {/* Right Column: Parts Ordering */}
              <div className="space-y-6">
                 <section>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Package size={14} /> Parts Order List
                    </h4>
                    <div className="space-y-2">
                      {selectedPO.partsOrders.length > 0 ? (
                        selectedPO.partsOrders.map((part) => (
                          <div key={part.id} className="p-3 bg-white border border-slate-200 rounded-lg flex justify-between items-center shadow-sm">
                            <div>
                              <p className="text-xs font-bold text-slate-800">{part.partName}</p>
                              {part.eta && <p className="text-[10px] text-slate-400 font-mono">ETA: {part.eta}</p>}
                            </div>
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${
                              part.status === 'ARRIVED' ? 'bg-green-50 text-green-700 border-green-200' :
                              part.status === 'INSTALLED' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                              'bg-amber-50 text-amber-700 border-amber-200'
                            }`}>
                              {part.status}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="text-center p-6 border-2 border-dashed border-slate-100 text-slate-300 text-xs italic">
                          No parts ordered yet
                        </div>
                      )}
                    </div>
                 </section>

                 <div className="pt-6 border-t border-slate-100 sticky bottom-0 bg-white">
                    <button 
                        onClick={() => {
                            const next = getNextStatus(selectedPO.status);
                            if (next) {
                                onUpdateStatus(selectedPO.id, next);
                                setSelectedPO(prev => prev ? { ...prev, status: next } : null);
                            }
                        }}
                        disabled={!getNextStatus(selectedPO.status)}
                        className="w-full py-4 bg-slate-900 text-white font-black rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 uppercase tracking-tighter"
                    >
                        {getNextStatus(selectedPO.status) ? (
                            <>Advance to {getNextStatus(selectedPO.status)?.replace('_', ' ')} <ChevronRight size={18}/></>
                        ) : (
                            'Job Complete'
                        )}
                    </button>
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OperationsBoard;
