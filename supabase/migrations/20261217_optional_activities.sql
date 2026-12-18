-- Migration: Configurable Optional Water Sports & Enquiry JSONB Snapshot
alter table public.packages
  add column if not exists optional_activities jsonb not null default '[]'::jsonb;

alter table public.enquiries
  add column if not exists selected_accommodation text,
  add column if not exists selected_optional_activities jsonb not null default '[]'::jsonb;
