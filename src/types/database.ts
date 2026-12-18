export type UserRole = "customer" | "admin";

export type EnquiryStatus = "pending" | "reviewing" | "confirmed" | "rejected" | "cancelled";

export type BookingStatus = "confirmed" | "completed" | "cancelled";

export type PackageCategory =
  | "Island Escape"
  | "Honeymoon"
  | "Water Sports"
  | "Family"
  | "Cruise & Island Hopping"
  | "Eco Retreat";

export type PricingModel = "per_person" | "per_couple";

export type GalleryCategory =
  | "Islands"
  | "Lagoons & Beaches"
  | "Water Sports"
  | "Resorts"
  | "Culture & Marine Life";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  city: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  short_description: string;
  description: string;
  highlights: string[];
  attractions: string[];
  best_time: string;
  permit_info: string;
  how_to_reach: string;
  hero_image: string;
  gallery_images: string[];
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface PackageImage {
  id: string;
  package_id: string;
  image_url: string;
  alt_text: string;
  display_order: number;
}

export interface ItineraryDay {
  id: string;
  package_id: string;
  day_number: number;
  title: string;
  description: string;
  activities?: string[];
  meals: string | null;
  stay_location: string | null;
}

export interface PackagePricingTier {
  name: string;
  adult_price: string;
  child_price?: string;
  adult_min_price?: number;
  adult_max_price?: number;
  child_price_amount?: number;
  room_type: string;
  highlight?: string;
}

export type OptionalActivityPriceStatus = "confirmed" | "pending_confirmation";

export type WaterSportIconKey =
  | "scuba"
  | "night-fishing"
  | "banana-boat"
  | "bumper-boat"
  | "parasailing"
  | "speedboat"
  | "jet-ski"
  | "default";

export interface OptionalWaterActivityVariant {
  id: string;
  label: string;
  price: number | null;
  price_unit?: string | null;
}

export interface OptionalWaterActivityOption {
  id: string;
  name: string;
  icon?: WaterSportIconKey | string;
  price: number | null;
  price_unit?: string | null;
  price_status: OptionalActivityPriceStatus;
  options?: OptionalWaterActivityVariant[];
}

export interface SelectedOptionalActivity {
  activity_id: string;
  activity_name: string;
  selected_option_id?: string | null;
  selected_option_label?: string | null;
  quantity: number;
  unit_price: number | null;
  price_unit: string;
  quoted_unit_price?: number | null;
  price_status: OptionalActivityPriceStatus;
}

export interface TourPackage {
  id: string;
  slug: string;
  title: string;
  destination_id: string | null;
  destination?: Pick<Destination, "id" | "slug" | "name"> | null;
  category: PackageCategory;
  package_type_label?: string | null;
  pricing_model?: PricingModel;
  price_unit_label?: string | null;
  duration_days: number;
  duration_nights: number;
  duration_label: string;
  starting_price: number | null;
  price_note: string;
  pricing_tiers?: PackagePricingTier[];
  short_description: string;
  overview: string;
  accommodation_info: string;
  travel_info: string;
  airfare_note?: string | null;
  important_conditions?: string[];
  document_requirements?: string[];
  included_services: string[];
  excluded_services: string[];
  optional_activities?: OptionalWaterActivityOption[];
  hero_image: string;
  is_featured: boolean;
  is_active: boolean;
  is_sample: boolean;
  package_images?: PackageImage[];
  itineraries?: ItineraryDay[];
  created_at?: string;
  updated_at?: string;
}

export interface Activity {
  id: string;
  slug: string;
  title: string;
  category: string;
  destination_id: string | null;
  destination?: Pick<Destination, "id" | "slug" | "name"> | null;
  short_description: string;
  description: string;
  duration_label: string;
  difficulty: string;
  best_season: string;
  image_url: string;
  is_featured: boolean;
  is_published: boolean;
  created_at?: string;
}

export interface Hotel {
  id: string;
  slug: string;
  name: string;
  destination_id: string | null;
  destination?: Pick<Destination, "id" | "slug" | "name"> | null;
  category: string;
  star_rating: number | null;
  short_description: string;
  description: string;
  facilities: string[];
  hero_image: string;
  gallery_images: string[];
  price_note: string;
  is_published: boolean;
  is_sample: boolean;
  created_at?: string;
}

export interface Enquiry {
  id: string;
  reference_number: string;
  user_id: string | null;
  package_id: string | null;
  package_title_snapshot: string;
  destination_name: string | null;
  selected_accommodation?: string | null;
  selected_optional_activities?: SelectedOptionalActivity[];
  package_price_label?: string | null;
  package_price_min?: number | null;
  package_price_max?: number | null;
  activities_subtotal?: number | null;
  estimated_total_label?: string | null;
  estimated_total_min?: number | null;
  estimated_total_max?: number | null;
  preferred_date: string;
  adults: number;
  children: number;
  full_name: string;
  phone: string;
  email: string;
  additional_requirements: string | null;
  status: EnquiryStatus;
  admin_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  booking_reference: string;
  enquiry_id: string;
  user_id: string | null;
  package_id: string | null;
  travel_date: string;
  adults: number;
  children: number;
  status: BookingStatus;
  confirmed_price_note: string | null;
  confirmed_by: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  category: GalleryCategory;
  destination_id: string | null;
  image_url: string;
  cloudinary_public_id: string | null;
  is_published: boolean;
  display_order: number;
  created_at?: string;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: "new" | "read" | "replied";
  created_at: string;
}

export interface NotificationLog {
  id: string;
  enquiry_id: string;
  channel: "email" | "whatsapp";
  recipient: string;
  status: "sent" | "failed" | "skipped";
  provider_message_id: string | null;
  error_message: string | null;
  attempts: number;
  last_attempt_at: string;
  created_at: string;
}
