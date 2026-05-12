
export enum RepairStatus {
  PENDING_PICKUP = 'PENDING_PICKUP',
  AT_WAREHOUSE = 'AT_WAREHOUSE',
  IN_PROGRESS = 'IN_PROGRESS',
  WAITING_PARTS = 'WAITING_PARTS',
  READY_FOR_DELIVERY = 'READY_FOR_DELIVERY',
  COMPLETED = 'COMPLETED'
}

export enum VehicleStatus {
  AVAILABLE = 'AVAILABLE',
  DAMAGED = 'DAMAGED',
  IN_REPAIR = 'IN_REPAIR',
  TOTALED = 'TOTALED'
}

export type Profession = 'MECHANIC' | 'BODY_TECH' | 'PAINTER' | 'DETAILER' | 'DRIVER' | 'ADMIN' | 'MANAGER';
export type Shift = 'MORNING' | 'AFTERNOON' | 'NIGHT';

export interface Address {
  street: string;
  city: string;
  zip: string;
  state: string;
  geo?: {
    lat: number;
    lng: number;
  }
}

export interface Staff {
  id: string;
  name: string;
  profession: Profession;
  shift: Shift;
  warehouseId: string;
  status: 'BUSY' | 'AVAILABLE';
}

export interface Warehouse {
  id: string;
  name: string;
  address: Address;
  capacity: number;
  currentLoad: number;
  specialties: string[];
}

export interface RentalCompany {
  id: string;
  name: string;
  contactName: string;
  contactEmail: string;
  mainAddress: Address;
}

export interface Vehicle {
  vin: string;
  make: string;
  model: string;
  year: number;
  color: string;
  licensePlate: string;
  ownerId: string;
  status: VehicleStatus;
}

export interface PartsOrder {
  id: string;
  partName: string;
  status: 'ORDERED' | 'SHIPPED' | 'ARRIVED' | 'INSTALLED';
  eta?: string;
}

export interface PurchaseOrder {
  id: string;
  rentalCompanyId: string;
  vehicle: Vehicle;
  damageDescription: string;
  reportedLocation: string;
  status: RepairStatus;
  assignedWarehouseId?: string;
  assignedDriverId?: string;
  createdAt: string;
  pickupDate?: string;
  dropoffDate?: string;
  estimatedCost?: number;
  aiAnalysis?: string;
  partsOrders: PartsOrder[];
}

export interface AiDecision {
  recommendedWarehouseId: string;
  reasoning: string;
  estimatedTimeline: string;
  actionPlan: string[];
  priorityLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}
