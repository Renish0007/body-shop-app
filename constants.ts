
import { Warehouse, RentalCompany, Staff, PurchaseOrder, RepairStatus, Vehicle, VehicleStatus, Profession, Shift } from './types';

export const MOCK_WAREHOUSES: Warehouse[] = [
  {
    id: 'WH-01',
    name: 'Ozone Main Body & Mechanical',
    address: { street: '102-15 94th Ave', city: 'Queens', state: 'NY', zip: '11416' },
    capacity: 80,
    currentLoad: 62,
    specialties: ['Heavy Collision', 'Mechanical Repair', 'Frame Straightening', 'Engine Diagnostics']
  },
  {
    id: 'WH-02',
    name: 'Ozone Detail & Paint Studio',
    address: { street: '135-25 Liberty Ave', city: 'Queens', state: 'NY', zip: '11419' },
    capacity: 45,
    currentLoad: 12,
    specialties: ['High-End Painting', 'Detailing', 'Paintless Dent Repair', 'Final QC']
  }
];

export const MOCK_RENTAL_COMPANIES: RentalCompany[] = [
  { id: 'RC-01', name: 'Avis', contactName: 'John Avis', contactEmail: 'fleet@avis.com', mainAddress: { street: 'JFK Airport', city: 'Queens', state: 'NY', zip: '11430' } },
  { id: 'RC-02', name: 'Hertz', contactName: 'Sarah Hertz', contactEmail: 'ops@hertz.com', mainAddress: { street: 'LGA Airport', city: 'Queens', state: 'NY', zip: '11371' } },
  { id: 'RC-03', name: 'Sixt', contactName: 'Marc Sixt', contactEmail: 'rentals@sixt.com', mainAddress: { street: '40th Ave', city: 'Long Island City', state: 'NY', zip: '11101' } },
  { id: 'RC-04', name: 'Uhaul', contactName: 'Barry Box', contactEmail: 'logistics@uhaul.com', mainAddress: { street: 'Northern Blvd', city: 'Queens', state: 'NY', zip: '11377' } },
  { id: 'RC-05', name: 'Delta', contactName: 'Flight Ops', contactEmail: 'crew.transport@delta.com', mainAddress: { street: 'JFK Terminal 4', city: 'Queens', state: 'NY', zip: '11430' } },
  { id: 'RC-06', name: 'Sanitation', contactName: 'Superintendant DSNY', contactEmail: 'fleet@dsny.nyc.gov', mainAddress: { street: '125 Worth St', city: 'New York', state: 'NY', zip: '10013' } }
];

const generateStaff = (): Staff[] => {
  const professions: Profession[] = ['MECHANIC', 'BODY_TECH', 'PAINTER', 'DETAILER', 'DRIVER', 'ADMIN', 'MANAGER'];
  const shifts: Shift[] = ['MORNING', 'AFTERNOON', 'NIGHT'];
  const names = [
    'Anthony', 'Brian', 'Carlos', 'David', 'Eddie', 'Frank', 'George', 'Henry', 'Ivan', 'James',
    'Kevin', 'Luis', 'Mike', 'Nick', 'Oscar', 'Paul', 'Quincy', 'Ralph', 'Steve', 'Tom',
    'Ursula', 'Victor', 'Will', 'Xavier', 'Yosef', 'Zack', 'Maria', 'Sonia', 'Linda', 'Patricia',
    'Robert', 'Michael', 'William', 'David', 'Richard', 'Joseph', 'Thomas', 'Charles', 'Christopher', 'Daniel',
    'Matthew', 'Anthony', 'Mark', 'Donald', 'Steven', 'Paul', 'Andrew', 'Joshua', 'Kenneth', 'Kevin',
    'Brian', 'George', 'Edward', 'Ronald', 'Timothy'
  ];

  return names.map((name, i) => ({
    id: `ST-${(i + 1).toString().padStart(3, '0')}`,
    name: `${name} ${['R.', 'S.', 'T.', 'W.', 'M.'][i % 5]}`,
    profession: professions[i % professions.length],
    shift: shifts[i % shifts.length],
    warehouseId: i % 3 === 0 ? 'WH-02' : 'WH-01',
    status: Math.random() > 0.3 ? 'AVAILABLE' : 'BUSY'
  }));
};

export const MOCK_STAFF: Staff[] = generateStaff();

export const MOCK_VEHICLES: Vehicle[] = [
  { vin: 'OZ-VIN-001', make: 'Ford', model: 'Transit', year: 2023, color: 'White', licensePlate: 'AVIS-001', ownerId: 'RC-01', status: VehicleStatus.DAMAGED },
  { vin: 'OZ-VIN-002', make: 'Toyota', model: 'Camry', year: 2024, color: 'Silver', licensePlate: 'HRTZ-099', ownerId: 'RC-02', status: VehicleStatus.IN_REPAIR },
  { vin: 'OZ-VIN-003', make: 'BMW', model: 'X5', year: 2023, color: 'Black', licensePlate: 'SIXT-88', ownerId: 'RC-03', status: VehicleStatus.IN_REPAIR },
  { vin: 'OZ-VIN-004', make: 'Ford', model: 'F-650', year: 2022, color: 'Orange', licensePlate: 'UHAL-66', ownerId: 'RC-04', status: VehicleStatus.AVAILABLE },
  { vin: 'OZ-VIN-005', make: 'Tesla', model: 'Model 3', year: 2024, color: 'Blue', licensePlate: 'DLTA-01', ownerId: 'RC-05', status: VehicleStatus.AVAILABLE },
  { vin: 'OZ-VIN-006', make: 'Mack', model: 'TerraPro', year: 2021, color: 'White/Green', licensePlate: 'DSNY-123', ownerId: 'RC-06', status: VehicleStatus.DAMAGED },
  // More for testing search...
  { vin: 'OZ-VIN-007', make: 'Chevrolet', model: 'Malibu', year: 2023, color: 'Red', licensePlate: 'AVIS-102', ownerId: 'RC-01', status: VehicleStatus.AVAILABLE },
  { vin: 'OZ-VIN-008', make: 'Nissan', model: 'Altima', year: 2024, color: 'Gray', licensePlate: 'HRTZ-442', ownerId: 'RC-02', status: VehicleStatus.AVAILABLE },
];

export const INITIAL_POS: PurchaseOrder[] = [
  {
    id: 'OZONE-2401',
    rentalCompanyId: 'RC-01',
    vehicle: MOCK_VEHICLES[0],
    damageDescription: 'Side swipe on driver side. Mirror missing. Major scratches on both doors.',
    reportedLocation: 'Avis JFK Return Center',
    status: RepairStatus.PENDING_PICKUP,
    createdAt: new Date().toISOString(),
    pickupDate: '2024-03-15',
    partsOrders: [
      { id: 'PRT-01', partName: 'Driver Door Mirror', status: 'ORDERED', eta: '2024-03-20' },
      { id: 'PRT-02', partName: 'Exterior Door Handle', status: 'ARRIVED' }
    ],
    estimatedCost: 3200
  },
  {
    id: 'OZONE-2402',
    rentalCompanyId: 'RC-06',
    vehicle: MOCK_VEHICLES[5],
    damageDescription: 'Hydraulic leak in rear packer. Rear bumper bent from backing into obstacle.',
    reportedLocation: 'DSNY Queens Garage 4',
    status: RepairStatus.IN_PROGRESS,
    assignedWarehouseId: 'WH-01',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    pickupDate: '2024-03-10',
    partsOrders: [
      { id: 'PRT-05', partName: 'Hydraulic Seal Kit', status: 'INSTALLED' }
    ],
    estimatedCost: 5800
  }
];
