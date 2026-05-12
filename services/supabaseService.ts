import { supabase } from '../lib/supabase';
import { Warehouse, RentalCompany, Staff, Vehicle, PurchaseOrder, RepairStatus, PartsOrder } from '../types';

// ─── TYPE TRANSFORMERS (DB snake_case → App camelCase) ───────────────────────

const dbToWarehouse = (row: any): Warehouse => ({
  id: row.id,
  name: row.name,
  address: {
    street: row.street,
    city: row.city,
    state: row.state,
    zip: row.zip,
    ...(row.lat && row.lng ? { geo: { lat: row.lat, lng: row.lng } } : {})
  },
  capacity: row.capacity,
  currentLoad: row.current_load,
  specialties: row.specialties || []
});

const dbToRentalCompany = (row: any): RentalCompany => ({
  id: row.id,
  name: row.name,
  contactName: row.contact_name,
  contactEmail: row.contact_email,
  mainAddress: {
    street: row.street,
    city: row.city,
    state: row.state,
    zip: row.zip
  }
});

const dbToStaff = (row: any): Staff => ({
  id: row.id,
  name: row.name,
  profession: row.profession,
  shift: row.shift,
  warehouseId: row.warehouse_id,
  status: row.status
});

const dbToVehicle = (row: any): Vehicle => ({
  vin: row.vin,
  make: row.make,
  model: row.model,
  year: row.year,
  color: row.color,
  licensePlate: row.license_plate,
  ownerId: row.owner_id,
  status: row.status
});

const dbToPartsOrder = (row: any): PartsOrder => ({
  id: row.id,
  partName: row.part_name,
  status: row.status,
  eta: row.eta || undefined
});

const dbToPurchaseOrder = (row: any): PurchaseOrder => ({
  id: row.id,
  rentalCompanyId: row.rental_company_id,
  vehicle: row.vehicles ? dbToVehicle(row.vehicles) : {
    vin: row.vehicle_vin, make: '', model: '', year: 0,
    color: '', licensePlate: '', ownerId: '', status: 'AVAILABLE' as any
  },
  damageDescription: row.damage_description,
  reportedLocation: row.reported_location,
  status: row.status as RepairStatus,
  assignedWarehouseId: row.assigned_warehouse_id || undefined,
  assignedDriverId: row.assigned_driver_id || undefined,
  createdAt: row.created_at,
  pickupDate: row.pickup_date || undefined,
  dropoffDate: row.dropoff_date || undefined,
  estimatedCost: row.estimated_cost || undefined,
  aiAnalysis: row.ai_analysis || undefined,
  partsOrders: (row.parts_orders || []).map(dbToPartsOrder)
});

// ─── WAREHOUSES ──────────────────────────────────────────────────────────────

export const getWarehouses = async (): Promise<Warehouse[]> => {
  const { data, error } = await supabase.from('warehouses').select('*').order('id');
  if (error) throw error;
  return (data || []).map(dbToWarehouse);
};

export const updateWarehouseLoad = async (id: string, currentLoad: number): Promise<void> => {
  const { error } = await supabase.from('warehouses').update({ current_load: currentLoad }).eq('id', id);
  if (error) throw error;
};

// ─── RENTAL COMPANIES ────────────────────────────────────────────────────────

export const getRentalCompanies = async (): Promise<RentalCompany[]> => {
  const { data, error } = await supabase.from('rental_companies').select('*').order('id');
  if (error) throw error;
  return (data || []).map(dbToRentalCompany);
};

// ─── STAFF ───────────────────────────────────────────────────────────────────

export const getStaff = async (): Promise<Staff[]> => {
  const { data, error } = await supabase.from('staff').select('*').order('id');
  if (error) throw error;
  return (data || []).map(dbToStaff);
};

// ─── VEHICLES ────────────────────────────────────────────────────────────────

export const getVehicles = async (): Promise<Vehicle[]> => {
  const { data, error } = await supabase.from('vehicles').select('*').order('vin');
  if (error) throw error;
  return (data || []).map(dbToVehicle);
};

// ─── PURCHASE ORDERS ─────────────────────────────────────────────────────────

export const getPurchaseOrders = async (): Promise<PurchaseOrder[]> => {
  const { data, error } = await supabase
    .from('purchase_orders')
    .select(`*, vehicles(*), parts_orders(*)`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(dbToPurchaseOrder);
};

export const createPurchaseOrder = async (po: PurchaseOrder): Promise<void> => {
  // Upsert vehicle first (it may already exist)
  const { error: vErr } = await supabase.from('vehicles').upsert({
    vin: po.vehicle.vin,
    make: po.vehicle.make,
    model: po.vehicle.model,
    year: po.vehicle.year,
    color: po.vehicle.color,
    license_plate: po.vehicle.licensePlate,
    owner_id: po.vehicle.ownerId,
    status: po.vehicle.status
  }, { onConflict: 'vin' });
  if (vErr) throw vErr;

  // Insert PO
  const { error: poErr } = await supabase.from('purchase_orders').insert({
    id: po.id,
    rental_company_id: po.rentalCompanyId,
    vehicle_vin: po.vehicle.vin,
    damage_description: po.damageDescription,
    reported_location: po.reportedLocation,
    status: po.status,
    assigned_warehouse_id: po.assignedWarehouseId || null,
    assigned_driver_id: po.assignedDriverId || null,
    created_at: po.createdAt,
    pickup_date: po.pickupDate || null,
    dropoff_date: po.dropoffDate || null,
    estimated_cost: po.estimatedCost || null,
    ai_analysis: po.aiAnalysis || null
  });
  if (poErr) throw poErr;

  // Insert parts orders
  if (po.partsOrders.length > 0) {
    const { error: pErr } = await supabase.from('parts_orders').insert(
      po.partsOrders.map(p => ({
        id: p.id,
        purchase_order_id: po.id,
        part_name: p.partName,
        status: p.status,
        eta: p.eta || null
      }))
    );
    if (pErr) throw pErr;
  }
};

export const updatePurchaseOrderStatus = async (poId: string, status: RepairStatus): Promise<void> => {
  const { error } = await supabase.from('purchase_orders').update({ status }).eq('id', poId);
  if (error) throw error;
};
