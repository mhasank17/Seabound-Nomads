-- ============================================================================
-- LAKSHADWEEP TRAVELS - SEED DATA
-- ============================================================================
-- Island & travel facts are sourced from official UT of Lakshadweep / SPORTS
-- guidance. Sample packages & hotels are marked is_sample = true so the
-- agency owner can update pricing, schedules, and inventory in /admin.
-- ============================================================================

-- 1. DESTINATIONS (All 7 Required Islands)
insert into public.destinations (
  slug, name, tagline, short_description, description, highlights, attractions,
  best_time, permit_info, how_to_reach, hero_image, gallery_images, is_featured, is_published, display_order
) values
(
  'agatti',
  'Agatti Island',
  'Aviation Gateway to the Turquoise Archipelago',
  'Home to Lakshadweep''s only operational airstrip, framed by one of the largest coral lagoons in the chain.',
  'Agatti Island is the primary air gateway to the Union Territory of Lakshadweep, situated roughly 459 km off Kochi. Stretching nearly 7.6 km in length, the island is encircled by a vast, calm turquoise lagoon and living coral reefs that make it ideal for water sports, lagoon boat transfers, and serene coastal walks.',
  '["Only operational airport in Lakshadweep (AGX)", "Expansive shallow turquoise lagoon", "Primary hub for boat & helicopter island transfers", "Calm swimming & snorkelling reefs"]'::jsonb,
  '["Agatti Lagoon & Western Coral Shelf", "Eastern Sunrise Jetty", "Anthropological & Marine Displays", "Boat Excursions to Bangaram & Kalpitti"]'::jsonb,
  'October to March',
  'Mandatory Lakshadweep Entry Permit obtained prior to arrival via lak.e-permit.utl.gov.in. Airline counters in Kochi verify your approved permit and matching original photo ID before boarding.',
  'Direct commercial flights from Kochi (COK) to Agatti Airport (AGX) take approximately 1 hour 30 minutes. Passenger ships from Kochi Port also call at Agatti depending on seasonal schedules.',
  '/images/islands/agatti.jpg',
  '["/images/islands/agatti.jpg", "/images/hero-lagoon.jpg"]'::jsonb,
  true, true, 1
),
(
  'bangaram',
  'Bangaram Island',
  'Secluded Teardrop Atoll & Eco-Luxury Sanctuary',
  'An uninhabited 120-acre coral atoll renowned for pristine white sands, rays, turtles, and PADI scuba diving.',
  'Bangaram is a teardrop-shaped uninhabited atoll spanning roughly 120 acres, surrounded by a shallow turquoise lagoon enclosed within a protective coral reef. Known internationally as an eco-tourism sanctuary, Bangaram offers quiet beachfront living, vibrant coral drop-offs, and sightings of sea turtles, stingrays, and reef fish.',
  '["120-acre secluded coral atoll", "PADI-certified scuba diving & reef walls", "Phosphorescent plankton sightings on calm nights", "Sea turtle and manta ray habitat"]'::jsonb,
  '["Bangaram Coral Reef & Lagoon", "Shipwreck & Wall Dive Sites", "Sandbank Walks at Low Tide", "Day Boat Trips to Thinnakara & Parali"]'::jsonb,
  'October to March',
  'Entry Permit mandatory for all domestic and foreign visitors. Foreign nationals are permitted at designated islands including Bangaram with a valid Indian Tourist Visa and Lakshadweep Entry Permit.',
  'Fly into Agatti Airport (AGX) from Kochi, followed by a 45 to 60-minute speedboat or boat transfer across the lagoon (weather permitting; helicopter transfers operate during monsoon seasons).',
  '/images/islands/bangaram.jpg',
  '["/images/islands/bangaram.jpg", "/images/activities/scuba.jpg"]'::jsonb,
  true, true, 2
),
(
  'kavaratti',
  'Kavaratti Island',
  'Capital Atoll of Heritage Mosques & Marine Biodiversity',
  'The administrative capital of Lakshadweep, blending coastal heritage architecture, marine aquariums, and lagoon sports.',
  'Kavaratti serves as the capital of the Union Territory of Lakshadweep and is its most developed island hub. Famous for its white coral-sand lagoon and over fifty mosques—including the intricately carved Ujra Mosque—Kavaratti pairs living island culture with a Marine Aquarium, desalination engineering landmark, and calm watersports.',
  '["Administrative capital of UT of Lakshadweep", "Historic Ujra Mosque with carved wooden ceilings", "Kavaratti Marine Aquarium & Museum", "Key stop on SPORTS Samudram itineraries"]'::jsonb,
  '["Ujra Mosque (17th-century woodwork)", "Marine Aquarium & Specimen Gallery", "Kavaratti Lagoon Water Sports Centre", "Chicken Neck Point Reef"]'::jsonb,
  'October to March',
  'Lakshadweep Entry Permit mandatory via the official e-permit portal (lak.e-permit.utl.gov.in) or arranged along with SPORTS-recognized packages.',
  'Reached via passenger ships from Kochi Port (approx. 14–18 hours overnight voyage) or via flight to Agatti followed by scheduled boat/ferry or helicopter transfer.',
  '/images/islands/kavaratti.jpg',
  '["/images/islands/kavaratti.jpg", "/images/activities/kayaking.jpg"]'::jsonb,
  true, true, 3
),
(
  'kadmat',
  'Kadmat Island',
  'Narrow Ribbon Atoll for Diving & Sunlit Beaches',
  'An 8-km long, 550-metre wide coral island celebrated for long sandy beaches on both shores and calm diving lagoons.',
  'Kadmat (also spelled Kadmath) is a remarkably narrow coral island—approximately 8 km long and only about 550 metres wide at its widest point. Bounded by shallow lagoons on the west and deep coral shelves on the east, Kadmat is one of Lakshadweep''s premier water-sports and diving destinations.',
  '["8 km long, 550 m narrow coral ribbon", "Deep-water & beginner-friendly scuba dive sites", "Dual-coast sandy beaches", "Calm lagoon ideal for kayaking and windsurfing"]'::jsonb,
  '["Kadmat Diving School & Reef Wall", "Northern Sandspit Beach", "Lagoon Kayaking & Windsurfing Zone", "SPORTS Beach Resort Coastline"]'::jsonb,
  'October to March',
  'Entry Permit mandatory for all visitors; foreign nationals with a valid Indian Tourist Visa may visit Kadmat with approved permits.',
  'Fly to Agatti Airport from Kochi and transfer by speedboat (approx. 2 to 2.5 hours depending on sea conditions), or travel by passenger ship from Kochi Port.',
  '/images/islands/kadmat.jpg',
  '["/images/islands/kadmat.jpg", "/images/activities/snorkelling.jpg"]'::jsonb,
  true, true, 4
),
(
  'minicoy',
  'Minicoy Island',
  'Southernmost Crescent Atoll & 1885 Lighthouse Heritage',
  'Culturally distinct southernmost island featuring the historic 1885 lighthouse, Jahadhoni racing boats, and Lava dance.',
  'Located roughly 200 km south of the main island cluster, Minicoy (locally known as Maliku) is a crescent-shaped atoll with a distinct cultural heritage and language (Mahl/Divehi). Its skyline is anchored by the historic British-built 1885 Minicoy Lighthouse, overlooking one of the largest lagoons in the archipelago.',
  '["Historic Minicoy Lighthouse built in 1885", "Distinct Maliku (Mahl) culture & Lava folk dance", "Traditional colourful Jahadhoni racing boats", "Crescent lagoon & tuna-fishing heritage"]'::jsonb,
  '["Minicoy Lighthouse (1885)", "Traditional Villages (Athiri) & Jahadhoni Boats", "Southern Lagoon Beach & Reefs", "Cultural Lava Dance Evenings"]'::jsonb,
  'October to March',
  'Entry Permit mandatory before departure from Kochi. Commonly visited through SPORTS cruise programs or approved island-stay permits.',
  'Typically reached via UT Lakshadweep passenger ships from Kochi Port (such as Samudram or Swaying Palm packages) taking approximately 18–20 hours.',
  '/images/islands/minicoy.jpg',
  '["/images/islands/minicoy.jpg", "/images/resorts/lagoon-villa.jpg"]'::jsonb,
  true, true, 5
),
(
  'kalpeni',
  'Kalpeni Island',
  'Twin-Islet Coral Lagoon & Giant Storm Banks',
  'Known for its vast shallow lagoon, the uninhabited Cheriyam islet, and dramatic coral storm banks along the eastern shore.',
  'Kalpeni forms part of an atoll cluster with the small islets of Tilakkam, Pitti, and Cheriyam to its north. The island is famous for its immense, crystal-clear shallow lagoon and towering banks of coral debris formed by historic sea storms, making reef walking and kayaking especially rewarding.',
  '["Huge shallow lagoon ideal for reef walking", "Dramatic eastern coral storm banks", "Day excursions to uninhabited Cheriyam Island", "Traditional coir & island village craft"]'::jsonb,
  '["Cheriyam Island Sandbar", "Eastern Coral Storm Banks", "Kalpeni Lagoon Snorkelling & Kayaking", "Light Tower & Lighthouse Viewpoint"]'::jsonb,
  'October to March',
  'Mandatory Lakshadweep Entry Permit prior to embarkation from Kochi.',
  'Accessible primarily by UT Lakshadweep passenger ships operating out of Kochi Port (featured on SPORTS Samudram itineraries) or inter-island ferries.',
  '/images/islands/kalpeni.jpg',
  '["/images/islands/kalpeni.jpg", "/images/activities/glass-boat.jpg"]'::jsonb,
  false, true, 6
),
(
  'thinnakara',
  'Thinnakara Island',
  'Unspoiled Castaway Sandbar Across the Bangaram Lagoon',
  'A quiet, uninhabited island offering eco-tented stays, powdery white sandbars, and uninterrupted stargazing.',
  'Lying just a short boat ride across the lagoon from Bangaram, Thinnakara is a tiny, uninhabited coral island designed for low-impact castaway tourism. With eco-friendly tented camps instead of heavy concrete resorts, visitors enjoy quiet lagoon swims, turtle watching, and pristine night skies.',
  '["Uninhabited castaway lagoon atmosphere", "Eco-friendly beach tents & minimal footprint", "Long walkable sandbars at low tide", "Clear night skies for stargazing"]'::jsonb,
  '["Thinnakara Sandspit", "Lagoon Coral Gardens", "Stargazing & Sunset Beachfront", "Short Boat Crossing to Bangaram & Parali"]'::jsonb,
  'October to March',
  'Requires a valid Lakshadweep Entry Permit arranged before departure, typically linked to confirmed eco-camp/resort reservations.',
  'Fly to Agatti Airport (AGX) from Kochi, then take a speedboat across the lagoon past Bangaram (approx. 50–65 minutes total boat transfer).',
  '/images/islands/thinnakara.jpg',
  '["/images/islands/thinnakara.jpg", "/images/hero-lagoon.jpg"]'::jsonb,
  false, true, 7
)
on conflict (slug) do nothing;

-- 2. ACTIVITIES
insert into public.activities (
  slug, title, category, short_description, description, duration_label, difficulty, best_season, image_url, is_featured, is_published
) values
(
  'scuba-diving',
  'Scuba Diving',
  'Water Sports',
  'Explore vibrant coral walls, reef fish, and sea turtles with certified dive masters in Bangaram, Kadmat, and Agatti.',
  'Lakshadweep''s clear visibility and protected atoll reefs offer memorable diving for both first-time Discover Scuba participants and certified divers. Dive centres on Bangaram, Kadmat, and Agatti conduct supervised shore and boat dives.',
  '2 - 3 Hours (incl. briefing)',
  'Beginner & Certified',
  'October to March',
  '/images/activities/scuba.jpg',
  true, true
),
(
  'snorkelling',
  'Lagoon Snorkelling',
  'Water Sports',
  'Glide over shallow coral gardens teeming with parrotfish, butterflyfish, and green sea turtles.',
  'Because Lakshadweep''s western lagoons are sheltered by outer coral reefs, the water stays remarkably calm and clear—ideal for guided snorkelling just steps from the beach.',
  '1 - 2 Hours',
  'All Skill Levels',
  'October to March',
  '/images/activities/snorkelling.jpg',
  true, true
),
(
  'kayaking',
  'Lagoon Kayaking',
  'Paddle & Lagoon',
  'Paddle across glassy turquoise lagoons at sunrise or sunset along coconut-fringed shorelines.',
  'Single and tandem kayaks let visitors explore calm lagoon channels and sandbanks around Agatti, Kadmat, Kalpeni, and Kavaratti at a peaceful, eco-friendly pace.',
  '1 - 2 Hours',
  'Beginner Friendly',
  'October to March',
  '/images/activities/kayaking.jpg',
  true, true
),
(
  'glass-bottom-boat-rides',
  'Glass-Bottom Boat Rides',
  'Sightseeing',
  'Observe living coral formations and tropical reef fish from a dry, family-friendly viewing hull.',
  'Perfect for families, seniors, and non-swimmers, glass-bottom boats cruise gently over shallow lagoon reefs around Agatti, Kavaratti, and Kalpeni without getting wet.',
  '45 - 60 Minutes',
  'All Ages',
  'October to May',
  '/images/activities/glass-boat.jpg',
  true, true
),
(
  'island-hopping',
  'Atoll Island Hopping',
  'Excursions',
  'Cross shimmering lagoons between Agatti, Bangaram, Thinnakara, and Kalpitti on chartered boats.',
  'Discover uninhabited sandbars, shallow reefs, and distinct island villages across neighbouring atolls via scheduled or private boat transfers arranged in advance.',
  'Half Day / Full Day',
  'Easy',
  'October to March',
  '/images/islands/thinnakara.jpg',
  true, true
),
(
  'fishing',
  'Traditional & Lagoon Fishing',
  'Marine Heritage',
  'Experience sustainable catch-and-release or pole-and-line fishing traditions outside protected reef zones.',
  'Learn about Lakshadweep''s famed sustainable pole-and-line tuna heritage and enjoy supervised reef-edge angling trips in designated zones with local boat crews.',
  '2 - 4 Hours',
  'Moderate',
  'November to March',
  '/images/islands/minicoy.jpg',
  false, true
),
(
  'beach-activities',
  'Beach Walks, Reef Walking & Stargazing',
  'Leisure',
  'Unwind on powdery coral sands, explore low-tide sandbars, and enjoy dark-sky stargazing.',
  'With minimal artificial light pollution and low visitor density, Lakshadweep beaches offer tranquil low-tide reef walks, sunset picnics, and crystal-clear night skies.',
  'Flexible',
  'All Ages',
  'October to March',
  '/images/islands/bangaram.jpg',
  false, true
)
on conflict (slug) do nothing;

-- 3. PACKAGES
insert into public.packages (
  slug, title, destination_id, category, duration_days, duration_nights, duration_label,
  starting_price, price_note, short_description, overview, accommodation_info, travel_info,
  included_services, excluded_services, optional_activities, hero_image, is_featured, is_active, is_sample
)
select
  'agatti-kalpitti-island-escape',
  'Agatti & Kalpitti Island Escape',
  d.id,
  'Island Escape',
  4, 3, '4 Days / 3 Nights',
  29999,
  'Standard AC Room from ₹29,999/adult • Premium Beachfront Resort ₹34,999–₹40,999/adult',
  'A 4-day Agatti and Kalpitti getaway featuring dolphin watching, snorkelling, kayaking, glass-bottom boat rides, and turtle watching.',
  'Designed around Agatti Island and Kalpitti Island, this 4 Days / 3 Nights tour includes Agatti airport transfers, meals, permit and documentation assistance, lagoon sunset visits, dolphin watching, snorkelling with a mid-sea lunch, kayaking, a glass-bottom boat ride, and turtle watching at Kalpitti Island.',
  'Standard option includes a Standard AC room (Adult: ₹29,999 per person; Children aged 4–8: ₹19,999 per person). Premium option includes a Beachfront resort / AC room (Adult: ₹34,999–₹40,999 per person depending on resort; Children aged 4–8: ₹24,999).',
  'Arrival and departure via Agatti Island Airport (AGX). Permit and documentation assistance included. Airfare inclusion/exclusion is confirmed by the agency upon enquiry.',
  array['Meals included', 'Agatti airport transfers', 'Agatti and Kalpitti island visits', 'Kayaking', 'Snorkeling', 'Glass-bottom boat ride', 'Dolphin watching', 'Permit and documentation assistance'],
  array['Optional water sports charged separately (Scuba diving, Night fishing, Banana boat ride, Bumper boat ride, Parasailing, Speed boat ride, Jet ski)', 'Personal incidental expenses not specified in package features'],
  '[{"id":"opt-scuba-diving","name":"Scuba Diving","icon":"scuba","price":5000,"price_unit":"","price_status":"confirmed","options":[{"id":"opt-scuba-deep","label":"Deep Underwater Dive","price":5000,"price_unit":""},{"id":"opt-scuba-offshore","label":"Off Shore Dive","price":3500,"price_unit":""}]},{"id":"opt-night-fishing","name":"Night Fishing","icon":"night-fishing","price":1500,"price_unit":"","price_status":"confirmed"},{"id":"opt-banana-boat-ride","name":"Banana Boat Ride","icon":"banana-boat","price":500,"price_unit":"","price_status":"confirmed"},{"id":"opt-bumper-boat-ride","name":"Bumper Boat Ride","icon":"bumper-boat","price":1000,"price_unit":"","price_status":"confirmed"},{"id":"opt-parasailing","name":"Parasailing","icon":"parasailing","price":3500,"price_unit":"","price_status":"confirmed"},{"id":"opt-speed-boat-ride","name":"Speed Boat Ride","icon":"speedboat","price":1000,"price_unit":"","price_status":"confirmed"},{"id":"opt-jet-ski","name":"Jet Ski","icon":"jet-ski","price":2000,"price_unit":"","price_status":"confirmed"}]'::jsonb,
  '/images/islands/agatti.jpg',
  true, true, false
from public.destinations d where d.slug = 'agatti'
on conflict (slug) do nothing;

insert into public.packages (
  slug, title, destination_id, category, duration_days, duration_nights, duration_label,
  starting_price, price_note, short_description, overview, accommodation_info, travel_info,
  included_services, excluded_services, optional_activities, hero_image, is_featured, is_active, is_sample
)
select
  'lakshadweep-couple-package',
  'Lakshadweep Couple Package',
  d.id,
  'Honeymoon',
  4, 3, '4 Days / 3 Nights',
  40000,
  '₹40,000 for two people • Homestay accommodation, full-day meals, candlelight beach dinner & adventure activities included.',
  'A 4-day romantic Agatti and Kalpitti escape for two featuring beachfront candlelight dinner with cake cutting, scuba diving, water sports, and homestay hospitality.',
  'Created specifically for couples and honeymooners, the 4 Days / 3 Nights Lakshadweep Couple Package combines private beach romance with Agatti and Kalpitti lagoon adventures, including a romantic candlelight dinner with cake cutting, glass-bottom boat excursion to Kalpitti Island, scuba diving, snorkelling, kayaking, banana boat and jet ski rides, and night fishing.',
  '3 nights cozy Homestay accommodation at Agatti Island with welcome refreshments and full-day island meals included for the couple.',
  'Pickup and drop-off at Agatti Island Airport (AGX) included. Valid government photo ID and confirmed flight/ship travel details required for Entry Permit processing (PCC applicability from the original Couple Package PDF is awaiting agency confirmation against simplified Tourist e-Permit rules).',
  array['Room stay and full-day meals', 'Airport pickup and drop-off', 'Sightseeing tours', 'Candlelight dinner and cake cutting', 'Night fishing', 'Permit assistance', 'Scuba diving, snorkelling, kayaking, banana boat ride, jet ski ride and glass-bottom boat ride to Kalpitti Island'],
  array['Airfare or passenger ship tickets to/from Agatti Island', 'Personal shopping and expenses not mentioned in the inclusions'],
  '[]'::jsonb,
  '/images/packages/couple-candlelight.jpg',
  true, true, false
from public.destinations d where d.slug = 'agatti'
on conflict (slug) do nothing;

insert into public.packages (
  slug, title, destination_id, category, duration_days, duration_nights, duration_label,
  starting_price, price_note, short_description, overview, accommodation_info, travel_info,
  included_services, excluded_services, optional_activities, hero_image, is_featured, is_active, is_sample
)
select
  'lakshadweep-island-explorer',
  'Lakshadweep Island Explorer',
  d.id,
  'Cruise & Island Hopping',
  6, 5, '6 Days / 5 Nights',
  25000,
  'Standard Homestay ₹25,000/person • Premium Beachside Homestay ₹30,000/person',
  'Experience Lakshadweep through beautiful lagoons, island sightseeing, water activities, dolphin watching, snorkelling, turtle watching and unforgettable sunsets.',
  'Spanning Agatti, Kavaratti, and Kalpitti Island across 6 Days / 5 Nights, Lakshadweep Island Explorer combines inter-island speedboat/ferry transfers between Agatti and Kavaratti with lagoon leisure, Kavaratti local sightseeing, Andhaan Beach sunsets, dolphin watching, snorkelling, a glass-bottom boat ride to Kalpitti Island, and turtle watching.',
  'Choose between Standard Package (₹25,000 per person in a Homestay) or Premium Package (₹30,000 per person in a Beachside homestay) across your Agatti and Kavaratti stays.',
  'Arrival and departure via Agatti Island Airport (AGX). Ferry/speedboat transfers for the Kavaratti sector (onward and return between Agatti and Kavaratti) are included in the package rates. Subject to ferry schedules, permits, sea conditions, weather, and local operator availability.',
  array['Ferry/speedboat transfers for the Kavaratti sector (onward and return transfers between Agatti and Kavaratti)', '5 nights accommodation (Homestay for Standard; Beachside homestay for Premium)', 'Agatti Airport arrival welcome and departure transfer', 'Meals as outlined in the 6-day itinerary (Breakfast, Lunch & Dinner)', 'Kavaratti local sightseeing & Agatti sightseeing including Andhaan Beach sunset', 'Dolphin-watching excursion & snorkelling (subject to sea and weather conditions)', 'Glass-bottom boat ride to Kalpitti Island & turtle watching excursion'],
  array['Water activities may be optional or separately chargeable unless confirmed as included', 'Airfare to/from Agatti Airport and personal incidental expenses'],
  '[]'::jsonb,
  '/images/islands/kavaratti.jpg',
  true, true, false
from public.destinations d where d.slug = 'kavaratti'
on conflict (slug) do nothing;

-- 4. SAMPLE HOTELS (Clearly marked is_sample = true)
insert into public.hotels (
  slug, name, destination_id, category, star_rating, short_description, description,
  facilities, hero_image, price_note, is_published, is_sample
)
select
  'sample-bangaram-coral-cottages',
  'Sample: Bangaram Lagoon Beach Cottages',
  d.id,
  'Eco Island Resort',
  4,
  'Sample beachfront cottages facing Bangaram''s sheltered coral lagoon with dive centre access.',
  'Sample accommodation listing representing beachfront eco-cottages on Bangaram Atoll. Contact us to check official seasonal room allocations, tariff categories, and permit inclusion.',
  array['Beachfront Lagoon Access', 'On-site Dining Hall', 'PADI Dive Centre Nearby', 'Kayak & Snorkel Gear', 'Airport Boat Transfers'],
  '/images/resorts/lagoon-villa.jpg',
  'Sample listing — official tariff & availability confirmed on enquiry',
  true, true
from public.destinations d where d.slug = 'bangaram'
on conflict (slug) do nothing;

insert into public.hotels (
  slug, name, destination_id, category, star_rating, short_description, description,
  facilities, hero_image, price_note, is_published, is_sample
)
select
  'sample-agatti-island-beach-retreat',
  'Sample: Agatti Coral Shore Retreat',
  d.id,
  'Beach Resort',
  4,
  'Sample air-conditioned sea-view cottages minutes from Agatti Airport and lagoon jetty.',
  'Sample accommodation listing on Agatti Island offering convenient proximity to Agatti Airport (AGX), lagoon water sports, and day boat excursions to Bangaram and Thinnakara.',
  array['Air-Conditioned Cottages', 'Airport Pickup & Drop', 'Island Coastal Kitchen', 'Glass-Bottom Boat Desk', '24x7 Concierge'],
  '/images/islands/agatti.jpg',
  'Sample listing — official tariff & availability confirmed on enquiry',
  true, true
from public.destinations d where d.slug = 'agatti'
on conflict (slug) do nothing;

insert into public.hotels (
  slug, name, destination_id, category, star_rating, short_description, description,
  facilities, hero_image, price_note, is_published, is_sample
)
select
  'sample-kadmat-scuba-beach-resort',
  'Sample: Kadmat Reefside Cottages',
  d.id,
  'Dive & Beach Resort',
  3,
  'Sample beachfront stay positioned along Kadmat''s calm western lagoon and dive centre.',
  'Sample accommodation profile for Kadmat Island, highlighting direct access to swimming beaches, water sports equipment, and certified scuba diving operations.',
  array['Direct Beach Access', 'Dive & Water Sports Hub', 'All-Meal Dining Plan', 'Lagoon Sun Loungers', 'Boat Transfer Coordination'],
  '/images/islands/kadmat.jpg',
  'Sample listing — official tariff & availability confirmed on enquiry',
  true, true
from public.destinations d where d.slug = 'kadmat'
on conflict (slug) do nothing;

-- 5. SAMPLE GALLERY ITEMS
insert into public.gallery (title, description, category, image_url, is_published, display_order)
values
('Aerial Turquoise Lagoon of Lakshadweep', 'Sunlit coral reef shelf surrounding the atoll islands.', 'Lagoons & Beaches', '/images/hero-lagoon.jpg', true, 1),
('Agatti Coastal Runway & Lagoon', 'Gateway view of Agatti''s vibrant shallow lagoon.', 'Islands', '/images/islands/agatti.jpg', true, 2),
('Bangaram Secluded Coral Atoll', 'Uninhabited teardrop beach framed by coconut palms.', 'Islands', '/images/islands/bangaram.jpg', true, 3),
('Scuba Diving Over Coral Gardens', 'Clear visibility underwater diving over healthy coral reefs.', 'Water Sports', '/images/activities/scuba.jpg', true, 4),
('Lagoon Kayaking at Sunrise', 'Calm morning waters across the protected coral lagoon.', 'Water Sports', '/images/activities/kayaking.jpg', true, 5),
('Minicoy Heritage Lighthouse Coast', 'Iconic coastal horizon near Minicoy''s southern lagoon.', 'Culture & Marine Life', '/images/islands/minicoy.jpg', true, 6),
('Beachfront Lagoon Cottages', 'Shaded tropical eco-cottages steps from the shoreline.', 'Resorts', '/images/resorts/lagoon-villa.jpg', true, 7),
('Thinnakara White Sandbar', 'Low-tide coral sandbar stretching into clear blue water.', 'Lagoons & Beaches', '/images/islands/thinnakara.jpg', true, 8)
on conflict do nothing;
