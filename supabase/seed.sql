-- ============================================================
-- AutoFlow AI — Seed Data
-- Run AFTER schema.sql in Supabase SQL Editor
-- ============================================================

-- WAREHOUSES
insert into warehouses (id, name, street, city, state, zip, capacity, current_load, specialties) values
('WH-01', 'Ozone Main Body & Mechanical', '102-15 94th Ave', 'Queens', 'NY', '11416', 80, 62,
  ARRAY['Heavy Collision', 'Mechanical Repair', 'Frame Straightening', 'Engine Diagnostics']),
('WH-02', 'Ozone Detail & Paint Studio', '135-25 Liberty Ave', 'Queens', 'NY', '11419', 45, 12,
  ARRAY['High-End Painting', 'Detailing', 'Paintless Dent Repair', 'Final QC'])
on conflict (id) do nothing;

-- RENTAL COMPANIES
insert into rental_companies (id, name, contact_name, contact_email, street, city, state, zip) values
('RC-01', 'Avis',       'John Avis',          'fleet@avis.com',           'JFK Airport',     'Queens',          'NY', '11430'),
('RC-02', 'Hertz',      'Sarah Hertz',         'ops@hertz.com',            'LGA Airport',     'Queens',          'NY', '11371'),
('RC-03', 'Sixt',       'Marc Sixt',           'rentals@sixt.com',         '40th Ave',        'Long Island City','NY', '11101'),
('RC-04', 'Uhaul',      'Barry Box',           'logistics@uhaul.com',      'Northern Blvd',   'Queens',          'NY', '11377'),
('RC-05', 'Delta',      'Flight Ops',          'crew.transport@delta.com', 'JFK Terminal 4',  'Queens',          'NY', '11430'),
('RC-06', 'Sanitation', 'Superintendant DSNY', 'fleet@dsny.nyc.gov',       '125 Worth St',    'New York',        'NY', '10013')
on conflict (id) do nothing;

-- STAFF (representative set)
insert into staff (id, name, profession, shift, warehouse_id, status) values
('ST-001', 'Anthony R.', 'MECHANIC',   'MORNING',   'WH-01', 'AVAILABLE'),
('ST-002', 'Brian S.',   'BODY_TECH',  'AFTERNOON', 'WH-01', 'AVAILABLE'),
('ST-003', 'Carlos T.',  'PAINTER',    'NIGHT',     'WH-01', 'BUSY'),
('ST-004', 'David W.',   'DETAILER',   'MORNING',   'WH-02', 'AVAILABLE'),
('ST-005', 'Eddie M.',   'DRIVER',     'AFTERNOON', 'WH-01', 'AVAILABLE'),
('ST-006', 'Frank R.',   'ADMIN',      'MORNING',   'WH-01', 'AVAILABLE'),
('ST-007', 'George S.',  'MANAGER',    'MORNING',   'WH-02', 'AVAILABLE'),
('ST-008', 'Henry T.',   'MECHANIC',   'AFTERNOON', 'WH-01', 'BUSY'),
('ST-009', 'Ivan W.',    'BODY_TECH',  'NIGHT',     'WH-01', 'AVAILABLE'),
('ST-010', 'James M.',   'PAINTER',    'MORNING',   'WH-02', 'AVAILABLE'),
('ST-011', 'Kevin R.',   'DETAILER',   'AFTERNOON', 'WH-01', 'AVAILABLE'),
('ST-012', 'Luis S.',    'DRIVER',     'NIGHT',     'WH-01', 'AVAILABLE'),
('ST-013', 'Mike T.',    'ADMIN',      'MORNING',   'WH-02', 'BUSY'),
('ST-014', 'Nick W.',    'MANAGER',    'AFTERNOON', 'WH-01', 'AVAILABLE'),
('ST-015', 'Oscar M.',   'MECHANIC',   'MORNING',   'WH-01', 'AVAILABLE'),
('ST-016', 'Maria R.',   'BODY_TECH',  'MORNING',   'WH-02', 'AVAILABLE'),
('ST-017', 'Sonia S.',   'PAINTER',    'AFTERNOON', 'WH-01', 'AVAILABLE'),
('ST-018', 'Linda T.',   'DETAILER',   'NIGHT',     'WH-02', 'AVAILABLE'),
('ST-019', 'Patricia W.','DRIVER',     'MORNING',   'WH-01', 'BUSY'),
('ST-020', 'Robert M.',  'ADMIN',      'AFTERNOON', 'WH-01', 'AVAILABLE')
on conflict (id) do nothing;

-- VEHICLES
insert into vehicles (vin, make, model, year, color, license_plate, owner_id, status) values
('OZ-VIN-001', 'Ford',       'Transit',   2023, 'White',      'AVIS-001',  'RC-01', 'DAMAGED'),
('OZ-VIN-002', 'Toyota',     'Camry',     2024, 'Silver',     'HRTZ-099',  'RC-02', 'IN_REPAIR'),
('OZ-VIN-003', 'BMW',        'X5',        2023, 'Black',      'SIXT-88',   'RC-03', 'IN_REPAIR'),
('OZ-VIN-004', 'Ford',       'F-650',     2022, 'Orange',     'UHAL-66',   'RC-04', 'AVAILABLE'),
('OZ-VIN-005', 'Tesla',      'Model 3',   2024, 'Blue',       'DLTA-01',   'RC-05', 'AVAILABLE'),
('OZ-VIN-006', 'Mack',       'TerraPro',  2021, 'White/Green','DSNY-123',  'RC-06', 'DAMAGED'),
('OZ-VIN-007', 'Chevrolet',  'Malibu',    2023, 'Red',        'AVIS-102',  'RC-01', 'AVAILABLE'),
('OZ-VIN-008', 'Nissan',     'Altima',    2024, 'Gray',       'HRTZ-442',  'RC-02', 'AVAILABLE')
on conflict (vin) do nothing;

-- PURCHASE ORDERS
insert into purchase_orders (id, rental_company_id, vehicle_vin, damage_description, reported_location,
  status, created_at, pickup_date, estimated_cost) values
('OZONE-2401', 'RC-01', 'OZ-VIN-001',
  'Side swipe on driver side. Mirror missing. Major scratches on both doors.',
  'Avis JFK Return Center', 'PENDING_PICKUP', now(), '2024-03-15', 3200),
('OZONE-2402', 'RC-06', 'OZ-VIN-006',
  'Hydraulic leak in rear packer. Rear bumper bent from backing into obstacle.',
  'DSNY Queens Garage 4', 'IN_PROGRESS', now() - interval '1 day', '2024-03-10', 5800)
on conflict (id) do nothing;

-- PARTS ORDERS
insert into parts_orders (id, purchase_order_id, part_name, status, eta) values
('PRT-01', 'OZONE-2401', 'Driver Door Mirror',   'ORDERED',   '2024-03-20'),
('PRT-02', 'OZONE-2401', 'Exterior Door Handle', 'ARRIVED',   null),
('PRT-05', 'OZONE-2402', 'Hydraulic Seal Kit',   'INSTALLED', null)
on conflict (id) do nothing;
