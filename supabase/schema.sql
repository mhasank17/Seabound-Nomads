-- ============================================================================
-- LAKSHADWEEP TRAVELS - SUPABASE POSTGRESQL SCHEMA & ROW LEVEL SECURITY
-- ============================================================================
-- Run this script in your Supabase SQL Editor to create all 12 tables,
-- indexes, constraints, triggers, and strict Row Level Security (RLS) policies.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Helper: Automatic updated_at trigger function
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  phone text,
  city text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_profiles_email on public.profiles(email);
create index if not exists idx_profiles_role on public.profiles(role);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper function to check admin role safely inside RLS without recursion
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Prevent non-admin users from escalating their own role
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Unauthorized role modification';
  end if;
  return new;
end;
$$;

create trigger trg_profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- Auto-create profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'phone',
    'customer'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. DESTINATIONS
-- ----------------------------------------------------------------------------
create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null,
  short_description text not null,
  description text not null,
  highlights jsonb not null default '[]'::jsonb,
  attractions jsonb not null default '[]'::jsonb,
  best_time text not null default 'October to March',
  permit_info text not null,
  how_to_reach text not null,
  hero_image text not null,
  gallery_images jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_destinations_slug on public.destinations(slug);
create index if not exists idx_destinations_published on public.destinations(is_published, display_order);

create trigger trg_destinations_updated_at
  before update on public.destinations
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. PACKAGES
-- ----------------------------------------------------------------------------
create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  destination_id uuid references public.destinations(id) on delete set null,
  category text not null default 'Island Escape'
    check (category in ('Island Escape', 'Honeymoon', 'Water Sports', 'Family', 'Cruise & Island Hopping', 'Eco Retreat')),
  duration_days integer not null check (duration_days > 0 and duration_days <= 30),
  duration_nights integer not null check (duration_nights >= 0 and duration_nights <= 30),
  duration_label text not null,
  starting_price numeric(12, 2) check (starting_price is null or starting_price >= 0),
  price_note text not null default 'Indicative sample tariff — confirmed upon enquiry',
  short_description text not null,
  overview text not null,
  accommodation_info text not null,
  travel_info text not null,
  included_services text[] not null default '{}',
  excluded_services text[] not null default '{}',
  optional_activities jsonb not null default '[]'::jsonb,
  hero_image text not null,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  is_sample boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_packages_slug on public.packages(slug);
create index if not exists idx_packages_destination on public.packages(destination_id);
create index if not exists idx_packages_active on public.packages(is_active, is_featured);

create trigger trg_packages_updated_at
  before update on public.packages
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. PACKAGE IMAGES
-- ----------------------------------------------------------------------------
create table if not exists public.package_images (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.packages(id) on delete cascade,
  image_url text not null,
  alt_text text not null default '',
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_package_images_package on public.package_images(package_id, display_order);

-- ----------------------------------------------------------------------------
-- 5. ITINERARIES
-- ----------------------------------------------------------------------------
create table if not exists public.itineraries (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.packages(id) on delete cascade,
  day_number integer not null check (day_number > 0),
  title text not null,
  description text not null,
  meals text,
  stay_location text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (package_id, day_number)
);

create index if not exists idx_itineraries_package on public.itineraries(package_id, day_number);

create trigger trg_itineraries_updated_at
  before update on public.itineraries
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. ACTIVITIES
-- ----------------------------------------------------------------------------
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default 'Water Sports',
  destination_id uuid references public.destinations(id) on delete set null,
  short_description text not null,
  description text not null,
  duration_label text not null default '1 - 3 Hours',
  difficulty text not null default 'Beginner Friendly',
  best_season text not null default 'October to March',
  image_url text not null,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_activities_slug on public.activities(slug);
create index if not exists idx_activities_published on public.activities(is_published);

create trigger trg_activities_updated_at
  before update on public.activities
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. HOTELS
-- ----------------------------------------------------------------------------
create table if not exists public.hotels (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  destination_id uuid references public.destinations(id) on delete set null,
  category text not null default 'Beach Resort',
  star_rating integer check (star_rating is null or (star_rating >= 1 and star_rating <= 5)),
  short_description text not null,
  description text not null,
  facilities text[] not null default '{}',
  hero_image text not null,
  gallery_images jsonb not null default '[]'::jsonb,
  price_note text not null default 'Tariff confirmed upon enquiry',
  is_published boolean not null default true,
  is_sample boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_hotels_slug on public.hotels(slug);
create index if not exists idx_hotels_destination on public.hotels(destination_id);

create trigger trg_hotels_updated_at
  before update on public.hotels
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. ENQUIRIES (Enquiry-based booking flow — NEVER auto-confirmed)
-- ----------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  package_id uuid references public.packages(id) on delete set null,
  package_title_snapshot text not null,
  destination_name text,
  selected_accommodation text,
  selected_optional_activities jsonb not null default '[]'::jsonb,
  package_price_label text,
  package_price_min numeric(12, 2),
  package_price_max numeric(12, 2),
  activities_subtotal numeric(12, 2) not null default 0,
  estimated_total_label text,
  estimated_total_min numeric(12, 2),
  estimated_total_max numeric(12, 2),
  preferred_date date not null,
  adults integer not null check (adults >= 1 and adults <= 30),
  children integer not null default 0 check (children >= 0 and children <= 20),
  full_name text not null,
  phone text not null,
  email text not null,
  additional_requirements text,
  status text not null default 'pending'
    check (status in ('pending', 'reviewing', 'confirmed', 'rejected', 'cancelled')),
  admin_notes text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_enquiries_reference on public.enquiries(reference_number);
create index if not exists idx_enquiries_user on public.enquiries(user_id);
create index if not exists idx_enquiries_status on public.enquiries(status);
create index if not exists idx_enquiries_created_at on public.enquiries(created_at desc);

create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. BOOKINGS (Created only when admin confirms an enquiry)
-- ----------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique,
  enquiry_id uuid not null unique references public.enquiries(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  package_id uuid references public.packages(id) on delete set null,
  travel_date date not null,
  adults integer not null check (adults >= 1),
  children integer not null default 0 check (children >= 0),
  status text not null default 'confirmed'
    check (status in ('confirmed', 'completed', 'cancelled')),
  confirmed_price_note text,
  confirmed_by uuid references public.profiles(id) on delete set null,
  internal_notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_bookings_user on public.bookings(user_id);
create index if not exists idx_bookings_status on public.bookings(status);
create index if not exists idx_bookings_travel_date on public.bookings(travel_date);

create trigger trg_bookings_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 10. GALLERY
-- ----------------------------------------------------------------------------
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default 'Islands'
    check (category in ('Islands', 'Lagoons & Beaches', 'Water Sports', 'Resorts', 'Culture & Marine Life')),
  destination_id uuid references public.destinations(id) on delete set null,
  image_url text not null,
  cloudinary_public_id text,
  is_published boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_gallery_category on public.gallery(category, is_published);

create trigger trg_gallery_updated_at
  before update on public.gallery
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 11. CONTACT MESSAGES
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'replied')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_contact_messages_status on public.contact_messages(status, created_at desc);

create trigger trg_contact_messages_updated_at
  before update on public.contact_messages
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 12. NOTIFICATION LOGS
-- ----------------------------------------------------------------------------
create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  channel text not null check (channel in ('email', 'whatsapp')),
  recipient text not null,
  status text not null check (status in ('sent', 'failed', 'skipped')),
  provider_message_id text,
  error_message text,
  payload jsonb not null default '{}'::jsonb,
  attempts integer not null default 1,
  last_attempt_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notification_logs_enquiry on public.notification_logs(enquiry_id);
create index if not exists idx_notification_logs_status on public.notification_logs(status, channel);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.destinations enable row level security;
alter table public.packages enable row level security;
alter table public.package_images enable row level security;
alter table public.itineraries enable row level security;
alter table public.activities enable row level security;
alter table public.hotels enable row level security;
alter table public.enquiries enable row level security;
alter table public.bookings enable row level security;
alter table public.gallery enable row level security;
alter table public.contact_messages enable row level security;
alter table public.notification_logs enable row level security;

-- PROFILES
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile details"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- DESTINATIONS
create policy "Public can read published destinations"
  on public.destinations for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage destinations"
  on public.destinations for all
  using (public.is_admin())
  with check (public.is_admin());

-- PACKAGES
create policy "Public can read active packages"
  on public.packages for select
  using (is_active = true or public.is_admin());

create policy "Admins can manage packages"
  on public.packages for all
  using (public.is_admin())
  with check (public.is_admin());

-- PACKAGE IMAGES
create policy "Public can read images of active packages"
  on public.package_images for select
  using (
    exists (
      select 1 from public.packages p
      where p.id = package_id and (p.is_active = true or public.is_admin())
    )
  );

create policy "Admins can manage package images"
  on public.package_images for all
  using (public.is_admin())
  with check (public.is_admin());

-- ITINERARIES
create policy "Public can read itineraries of active packages"
  on public.itineraries for select
  using (
    exists (
      select 1 from public.packages p
      where p.id = package_id and (p.is_active = true or public.is_admin())
    )
  );

create policy "Admins can manage itineraries"
  on public.itineraries for all
  using (public.is_admin())
  with check (public.is_admin());

-- ACTIVITIES
create policy "Public can read published activities"
  on public.activities for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage activities"
  on public.activities for all
  using (public.is_admin())
  with check (public.is_admin());

-- HOTELS
create policy "Public can read published hotels"
  on public.hotels for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage hotels"
  on public.hotels for all
  using (public.is_admin())
  with check (public.is_admin());

-- ENQUIRIES
-- Customers can view their own enquiries; Admins can view & manage all enquiries.
-- Customers CANNOT update enquiry status (no update policy for non-admins).
create policy "Customers can read own enquiries"
  on public.enquiries for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Authenticated or public server submission inserts pending enquiries"
  on public.enquiries for insert
  with check (
    status = 'pending'
    and (user_id is null or auth.uid() = user_id)
  );

create policy "Only admins can update enquiries"
  on public.enquiries for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete enquiries"
  on public.enquiries for delete
  using (public.is_admin());

-- BOOKINGS
-- Customers can view only their own confirmed bookings; only admins can create/update/delete.
create policy "Customers can read own bookings"
  on public.bookings for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Only admins can manage bookings"
  on public.bookings for all
  using (public.is_admin())
  with check (public.is_admin());

-- GALLERY
create policy "Public can read published gallery"
  on public.gallery for select
  using (is_published = true or public.is_admin());

create policy "Admins can manage gallery"
  on public.gallery for all
  using (public.is_admin())
  with check (public.is_admin());

-- CONTACT MESSAGES
create policy "Anyone can submit contact message"
  on public.contact_messages for insert
  with check (status = 'new');

create policy "Only admins can read and manage contact messages"
  on public.contact_messages for select
  using (public.is_admin());

create policy "Only admins can update contact messages"
  on public.contact_messages for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete contact messages"
  on public.contact_messages for delete
  using (public.is_admin());

-- NOTIFICATION LOGS
create policy "Only admins can access notification logs"
  on public.notification_logs for all
  using (public.is_admin())
  with check (public.is_admin());
