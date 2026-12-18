# Seabound Nomads

A full-stack, enquiry-based travel agency platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Motion**, **Supabase (PostgreSQL + Auth + RLS)**, **Resend**, **WhatsApp Business Cloud API**, and **Cloudinary**.

## Key Architecture Highlights

- **Enquiry-Based Booking System (No Payment Gateway)**: All tour enquiries are validated with Zod, rate-limited, honeypot-protected, saved to PostgreSQL with a unique reference number (`LKW-YYYYMMDD-XXXX`), and kept strictly in `pending` status until an administrator reviews and confirms them.
- **Automated Admin Notifications**: Sends structured HTML emails via **Resend** and WhatsApp alerts via **WhatsApp Business Cloud API**, logging every delivery attempt in `notification_logs` (with retry support in `/admin/enquiries`). Notification failures never discard an enquiry.
- **Verified Lakshadweep Content**: Individual island guides for **Agatti, Bangaram, Kavaratti, Kadmat, Minicoy, Kalpeni, and Thinnakara**, plus verified e-Permit (`lak.e-permit.utl.gov.in`), flight (AGX), and Kochi passenger ship guidance on `/travel-info`.
- **Configurable Business Identity**: Agency name, contact phone, email, WhatsApp number, office address, social links, and Google Maps embed are read from environment variables (`src/config/business.ts`).
- **Role-Based Dashboards & Strict RLS**:
  - **Customer Dashboard (`/dashboard`)**: Profile editing, live enquiry status tracking, and confirmed booking history (customers cannot alter booking statuses).
  - **Admin Console (`/admin`)**: KPIs, enquiries & booking approval workflow, destinations CRUD, tour packages + itinerary builder, hotels & resorts, Cloudinary gallery uploads, customer directory, and monthly/package reports.

---

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials:
```bash
cp .env.example .env.local
```

### 3. Initialize Supabase Database & RLS
1. Create a Supabase project.
2. Open the **SQL Editor** in Supabase and run `supabase/schema.sql`.
3. Optionally run `supabase/seed.sql` to populate verified island guides and clearly labeled sample packages/hotels/gallery items.
4. Register an account on `/register` (or create a user in Supabase Auth), then promote that user to admin in the Supabase SQL Editor:
```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

### 4. Run Locally
```bash
npm run dev
```

### 5. Deploy to Vercel
1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project into **Vercel**.
3. Add all environment variables from `.env.example` in Vercel Project Settings.
4. Set `NEXT_PUBLIC_SITE_URL` to your production domain and add the same domain to Supabase Auth **Redirect URLs** (`https://yourdomain.com/auth/callback`).
