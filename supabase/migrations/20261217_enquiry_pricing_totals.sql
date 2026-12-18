-- Migration: Store package price, activities subtotal, and estimated total snapshot on enquiries
alter table public.enquiries
  add column if not exists package_price_label text,
  add column if not exists package_price_min numeric(12, 2),
  add column if not exists package_price_max numeric(12, 2),
  add column if not exists activities_subtotal numeric(12, 2) not null default 0,
  add column if not exists estimated_total_label text,
  add column if not exists estimated_total_min numeric(12, 2),
  add column if not exists estimated_total_max numeric(12, 2);
