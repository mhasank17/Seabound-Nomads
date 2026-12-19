# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** Leisure tourists planning holidays to Lakshadweep, India—including couples, families, small friend groups, and water-sports travellers—researching eligible islands, comparing multi-day itineraries, checking official permit/transport rules, and submitting holiday booking enquiries.
- **Secondary users (operators):** Seabound Nomads administrators (`/admin`) reviewing incoming enquiries, verifying permit windows and room/ferry availability, quoting optional water sports, confirming or rejecting bookings manually, updating destinations/packages/hotels/gallery, and monitoring delivery notifications.

## Product Purpose

Production website and enquiry-management platform for **Seabound Nomads**, a real travel agency operating in Lakshadweep, India. It helps travellers explore verified island guides, select curated tour packages and optional water sports, and submit structured holiday enquiries (`LKW-YYYYMMDD-XXXX`) while giving registered customers status tracking (`/dashboard`) and agency operators a manual verification & confirmation workflow (`/admin`).

## Positioning

- A locally rooted Lakshadweep travel specialist anchored in genuine Agatti, Kalpitti, and Kavaratti itineraries, transparent tier pricing, real guest photography, and guided Entry Permit and inter-island transfer coordination—not an automated instant-checkout aggregator. *(Specific brand tagline/differentiator beyond existing copy remains open to refinement.)*

## Operating Context

- **Customer discovery & enquiry lifecycle:** Browse islands (`/destinations`, `/destinations/[slug]`), tour packages (`/packages`, `/packages/[slug]`), water activities (`/activities`), accommodations (`/hotels`), island gallery (`/gallery`), verified travel & permit rules (`/travel-info`), and contact channels (`/contact`) before submitting a date-, traveller-count-, and optional-activity-specific enquiry.
- **Manual approval model:** Every submitted enquiry stays strictly in `pending` state in PostgreSQL until an administrator verifies Lakshadweep Entry Permit lead times, flight/ferry schedules, and accommodation availability and manually updates booking status (`confirm` / `reject` / notes).
- **Notifications & customer portal:** Submissions trigger automated business alerts via Resend email and WhatsApp Business Cloud API with failure logging and retry in `/admin/enquiries`; registered users track enquiry statuses and confirmed booking history in `/dashboard`.

## Capabilities and Constraints

- **Strictly no online payment gateway:** Online checkout (Razorpay, Stripe, PayPal, or advance payment collection buttons) is explicitly prohibited; all reservations and optional water-sports charges remain enquiry-based until confirmed offline by the agency.
- **Verified Lakshadweep Administration Entry Permit rule (`lak.e-permit.utl.gov.in`):**
  - Under the **Tourist category** on the official UT of Lakshadweep e-Permit portal (`https://lak.e-permit.utl.gov.in/`), **a Police Clearance Certificate (PCC) is no longer required to be uploaded** and **a local island sponsor is no longer required** (authorities conduct internal security verification).
  - Required tourist documentation comprises valid government photo ID, digital passport-size photographs, and confirmed itinerary/accommodation details for the islands visited (up to **6 applicants** per single application form; recommended **14+ days** prior to travel). Non-tourist permit categories (e.g., business or employment entries) may still carry distinct document rules.
  - **Open agency confirmation (unresolved in current code):** `Lakshadweep Couple Package` (`src/lib/data/fallback-catalog.ts` & `supabase/seed.sql`) currently lists a mandatory PCC based on its original package PDF, contradicting `/travel-info` (`src/app/travel-info/page.tsx`) and official Tourist e-Permit rules. Agency confirmation is required on whether the Couple Package should be updated to standard Tourist e-Permit rules (no PCC) or involves a non-tourist/homestay permit process requiring PCC.
- **Verified factual transport & airfare boundaries:**
  - Only advertise verified transport guidance (COK–AGX flights, Kochi passenger ships, Agatti–Kavaratti ferries) and package rates (`Agatti & Kalpitti Island Escape` Standard/Premium + configurable optional water sports; `Lakshadweep Couple Package` ₹40,000 for two people, never per-person; `Lakshadweep Island Explorer` Standard ₹25,000 / Premium ₹30,000 per person).
  - *Undecided / unconfirmed:* Airfare inclusion on packages with conflicting PDF source notes (`Agatti & Kalpitti Island Escape`) must remain neither advertised as included nor excluded until agency confirmation; business contact fields (`NEXT_PUBLIC_CONTACT_*`, office address, WhatsApp number, map embed URL, social links) remain environment-configured rather than hardcoded.
- **Protected homepage sections (confirmed):** Keep the homepage **3D Traveller Memories Carousel** (`src/components/home/traveller-memories-gallery.tsx`) and **Discover the Islands Expandable Gallery** (`src/components/home/expandable-gallery.tsx`) layouts preserved in upcoming UI fixes; replace the blocking full-viewport `SeaboundLoader` curtain with a subtle non-blocking hero entrance (`P0 + P1` fix scope confirmed).
- **Technical & data constraints:** Next.js App Router + Supabase PostgreSQL with Row Level Security (customers cannot alter enquiry/booking statuses); Resend, WhatsApp Cloud API, and Cloudinary credentials must stay server-side only; itinerary timelines and optional activity selections must retain snapshot pricing at enquiry time.

## Brand Commitments

- **Brand name:** **Seabound Nomads** (`Explore More Discover More` emblem logo at `public/images/logo.png`).
- **Voice:** Warm, trustworthy, factual, grounded local Lakshadweep hospitality—never generic aggregator hype, fabricated customer reviews, or exposed developer configuration strings (`NEXT_PUBLIC_*`).
- **Content integrity:** Existing genuine packages and island content must be preserved independently without merging distinct packages or introducing placeholder sample packages on the live listing.

## Evidence on Hand

- **Genuine client photography (`photo/` and `public/images/clients/`):** 9 verified Seabound Nomads traveller photographs powering the homepage *Happy Travellers, Beautiful Memories* 3D carousel.
- **Verified island guides (`src/lib/data/fallback-catalog.ts` & `supabase/seed.sql`):** 7 island profiles (`Agatti`, `Bangaram`, `Kavaratti`, `Kadmat`, `Minicoy`, `Kalpeni`, `Thinnakara`) with photography in `public/images/islands/`.
- **Genuine tour packages (`src/lib/data/fallback-catalog.ts`):** `agatti-kalpitti-island-escape` (4D/3N), `lakshadweep-couple-package` (4D/3N), and `lakshadweep-island-explorer` (6D/5N), sourced from agency itinerary PDFs alongside verified e-Permit & travel rules on `/travel-info`.
- **Sample placeholder hotels (`src/lib/data/fallback-catalog.ts`):** 3 hotel entries currently carry explicit `Sample:` prefixes until replaced by verified agency resort records (`do not present sample hotels as confirmed inventory`).
- **Absences not to fabricate:** Do not invent unverified hotel/resort partnerships, unconfirmed package airfare inclusions, unconfirmed PCC exemptions for non-tourist permits, unconfirmed activity pricing units, or customer testimonials beyond real supplied materials.

## Product Principles

- **Trust over frictionless checkout:** Guide travellers honestly through official e-Permit rules, weather dependencies, and manual agency verification rather than faking instant automated reservations.
- **Source-truth accuracy:** Every island fact, permit rule (`lak.e-permit.utl.gov.in`), itinerary day, package tariff, and couple/per-person pricing unit must stay consistent across every page without contradiction or invention.
- **Operational clarity at submission:** Carry search dates/travellers seamlessly, capture accommodation tier and selected optional water sports accurately, and equip admins to review both enquiries and `/contact` messages cleanly.
- **Real guest proof over stock illusion:** Surface genuine Seabound Nomads traveller photographs and real agency packages wherever customer evidence exists, clearly separating any sample accommodations until verified.

## Accessibility & Inclusion

- Target accessible keyboard navigation, proper dialog semantics (`Escape` / focus management), readable WCAG AA (`>= 4.5:1`) contrast, inline validation feedback (`role="alert"`), and `prefers-reduced-motion` compliance across customer and admin web flows. *(Inferred standard baseline; formal compliance level and multi-language requirements unconfirmed.)*
