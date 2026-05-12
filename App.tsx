import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import WorkflowAutomation from './components/WorkflowAutomation';
import DataView from './components/DataView';
import OperationsBoard from './components/OperationsBoard';
import {
  getWarehouses, getRentalCompanies, getStaff, getVehicles,
  getPurchaseOrders, createPurchaseOrder, updatePurchaseOrderStatus
} from './services/supabaseService';
import { Warehouse, RentalCompany, Staff, Vehicle, PurchaseOrder, RepairStatus } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [pos, setPos] = useState<PurchaseOrder[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [rentalCompanies, setRentalCompanies] = useState<RentalCompany[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [ws, rcs, st, vs, purchaseOrders] = await Promise.all([
          getWarehouses(),
          getRentalCompanies(),
          getStaff(),
          getVehicles(),
          getPurchaseOrders()
        ]);
        setWarehouses(ws);
        setRentalCompanies(rcs);
        setStaff(st);
        setVehicles(vs);
        setPos(purchaseOrders);
      } catch (err) {
        console.error('Failed to load data:', err);
        setError('Failed to connect to database. Check Supabase config.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleNewPO = async (newPO: PurchaseOrder) => {
    // Optimistic update first, then persist
    setPos(prev => [newPO, ...prev]);
    try {
      await createPurchaseOrder(newPO);
    } catch (err) {
      console.error('Failed to save PO to database:', err);
    }
  };

  const handleUpdateStatus = async (poId: string, newStatus: RepairStatus) => {
    // Optimistic update first
    setPos(prev => prev.map(po => po.id === poId ? { ...po, status: newStatus } : po));
    try {
      await updatePurchaseOrderStatus(poId, newStatus);
    } catch (err) {
      console.error('Failed to update status in database:', err);
    }
  };

  const filteredPos = pos.filter(po =>
    po.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    po.vehicle.vin.toLowerCase().includes(searchQuery.toLowerCase()) ||
    po.vehicle.licensePlate.toLowerCase().includes(searchQuery.toLowerCase()) ||
    po.vehicle.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
    po.vehicle.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rentalCompanies.find(c => c.id === po.rentalCompanyId)?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-slate-500 text-xl font-medium">Loading AutoFlow AI...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-red-500 text-xl font-medium">{error}</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Navbar
        currentView={currentView}
        onNavigate={setCurrentView}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      <main className="flex-1 ml-64 min-h-screen relative overflow-x-hidden">
        {currentView === 'dashboard' && (
          <Dashboard pos={filteredPos} warehouses={warehouses} />
        )}
        {currentView === 'operations' && (
          <OperationsBoard pos={filteredPos} warehouses={warehouses} onUpdateStatus={handleUpdateStatus} />
        )}
        {currentView === 'workflow' && (
          <WorkflowAutomation onNewPO={handleNewPO} />
        )}
        {currentView === 'data' && (
          <DataView
            warehouses={warehouses}
            rentalCompanies={rentalCompanies}
            staff={staff}
            vehicles={vehicles}
            pos={pos}
            searchQuery={searchQuery}
          />
        )}
      </main>
    </div>
  );
};

export default App;
