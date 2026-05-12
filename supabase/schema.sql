-- ============================================================
-- AutoFlow AI — Supabase Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

create table if not exists warehouses (
  id           text primary key,
  name         text not null,
  street       text,
  city         text,
  state        text,
  zip          text,
  lat          float,
  lng          float,
  capacity     int default 0,
  current_load int default 0,
  specialties  text[] default '{}'
);

create table if not exists rental_companies (
  id            text primary key,
  name          text not null,
  contact_name  text,
  contact_email text,
  street        text,
  city          text,
  state         text,
  zip           text
);

create table if not exists staff (
  id           text primary key,
  name         text not null,
  profession   text,
  shift        text,
  warehouse_id text references warehouses(id),
  status       text default 'AVAILABLE'
);

create table if not exists vehicles (
  vin           text primary key,
  make          text,
  model         text,
  year          int,
  color         text,
  license_plate text,
  owner_id      text references rental_companies(id),
  status        text default 'AVAILABLE'
);

create table if not exists purchase_orders (
  id                    text primary key,
  rental_company_id     text references rental_companies(id),
  vehicle_vin           text references vehicles(vin),
  damage_description    text,
  reported_location     text,
  status                text default 'PENDING_PICKUP',
  assigned_warehouse_id text references warehouses(id),
  assigned_driver_id    text references staff(id),
  created_at            timestamptz default now(),
  pickup_date           date,
  dropoff_date          date,
  estimated_cost        float,
  ai_analysis           text
);

create table if not exists parts_orders (
  id                text primary key,
  purchase_order_id text references purchase_orders(id) on delete cascade,
  part_name         text,
  status            text default 'ORDERED',
  eta               date
);

-- Phase 1: disable RLS (re-enable with policies before production)
alter table warehouses       disable row level security;
alter table rental_companies disable row level security;
alter table staff            disable row level security;
alter table vehicles         disable row level security;
alter table purchase_orders  disable row level security;
alter table parts_orders     disable row level security;
