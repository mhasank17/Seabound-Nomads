-- Migration: Pricing models, accommodation tiers, conditions, document guidance & per-day activities
alter table public.packages
  add column if not exists package_type_label text,
  add column if not exists pricing_model text not null default 'per_person' check (pricing_model in ('per_person', 'per_couple')),
  add column if not exists price_unit_label text,
  add column if not exists pricing_tiers jsonb not null default '[]'::jsonb,
  add column if not exists airfare_note text,
  add column if not exists important_conditions text[] not null default '{}',
  add column if not exists document_requirements text[] not null default '{}';

alter table public.itineraries
  add column if not exists activities text[] not null default '{}';
