import { z } from "zod";

export const phoneRegex = /^[+]?[\d\s\-()]{7,20}$/;

export const selectedOptionalActivitySchema = z.object({
  activity_id: z.string().trim().min(1).max(100),
  activity_name: z.string().trim().min(1).max(160),
  selected_option_id: z.string().trim().max(100).nullable().optional(),
  selected_option_label: z.string().trim().max(160).nullable().optional(),
  quantity: z.coerce.number().int().min(1).max(50).default(1),
  unit_price: z.coerce.number().nonnegative().nullable().optional().default(null),
  price_unit: z.string().trim().max(40).default(""),
  quoted_unit_price: z.coerce.number().nonnegative().nullable().optional(),
  price_status: z
    .enum(["confirmed", "pending_confirmation"])
    .default("pending_confirmation"),
});

export const optionalWaterActivityOptionSchema = z.object({
  id: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(160),
  icon: z.string().trim().max(40).optional(),
  price: z.coerce.number().nonnegative().nullable().optional().default(null),
  price_unit: z.string().trim().max(40).nullable().optional().default(""),
  price_status: z.enum(["confirmed", "pending_confirmation"]).default("confirmed"),
  options: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(100),
        label: z.string().trim().min(1).max(160),
        price: z.coerce.number().nonnegative().nullable().optional().default(null),
        price_unit: z.string().trim().max(40).nullable().optional().default(""),
      })
    )
    .optional(),
});

export const enquirySubmissionSchema = z.object({
  packageId: z.string().uuid().nullable().optional(),
  packageTitle: z.string().trim().min(2, "Please select a package or trip type").max(200),
  destinationName: z.string().trim().max(120).optional().nullable(),
  selectedAccommodation: z.string().trim().max(240).optional().nullable(),
  selectedOptionalActivities: z
    .array(selectedOptionalActivitySchema)
    .max(20)
    .optional()
    .default([]),
  packagePriceLabel: z.string().trim().max(160).nullable().optional(),
  packagePriceMin: z.coerce.number().nonnegative().nullable().optional(),
  packagePriceMax: z.coerce.number().nonnegative().nullable().optional(),
  activitiesSubtotal: z.coerce.number().nonnegative().nullable().optional(),
  estimatedTotalLabel: z.string().trim().max(160).nullable().optional(),
  estimatedTotalMin: z.coerce.number().nonnegative().nullable().optional(),
  estimatedTotalMax: z.coerce.number().nonnegative().nullable().optional(),
  preferredDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid travel date")
    .refine((dateStr) => {
      const selected = new Date(`${dateStr}T00:00:00Z`);
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      return !Number.isNaN(selected.getTime()) && selected >= today;
    }, "Preferred travel date cannot be in the past"),
  adults: z.coerce.number().int().min(1, "At least 1 adult is required").max(30, "Maximum 30 adults"),
  children: z.coerce.number().int().min(0, "Cannot be negative").max(20, "Maximum 20 children"),
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid phone number (7–20 digits)"),
  email: z.string().trim().email("Enter a valid email address").max(160),
  additionalRequirements: z.string().trim().max(2000).optional().nullable(),
  // Spam honeypot field — must stay empty
  companyWebsite: z.string().max(0, "Invalid submission").optional(),
});

export type EnquirySubmissionInput = z.infer<typeof enquirySubmissionSchema>;

export const contactMessageSchema = z.object({
  fullName: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email required").max(160),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  subject: z.string().trim().min(3, "Subject is required").max(180),
  message: z.string().trim().min(10, "Please share at least 10 characters").max(3000),
  companyWebsite: z.string().max(0, "Invalid submission").optional(),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  city: z.string().trim().max(100).optional().or(z.literal("")),
});

export const adminEnquiryUpdateSchema = z.object({
  status: z.enum(["pending", "reviewing", "confirmed", "rejected", "cancelled"]),
  adminNotes: z.string().trim().max(2000).optional().nullable(),
  confirmedPriceNote: z.string().trim().max(300).optional().nullable(),
  selectedOptionalActivities: z
    .array(selectedOptionalActivitySchema)
    .max(20)
    .optional(),
});

export const destinationInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  tagline: z.string().trim().min(4).max(200),
  short_description: z.string().trim().min(10).max(400),
  description: z.string().trim().min(20).max(5000),
  highlights: z.array(z.string().trim().min(1)).default([]),
  attractions: z.array(z.string().trim().min(1)).default([]),
  best_time: z.string().trim().min(2).max(120),
  permit_info: z.string().trim().min(10).max(2000),
  how_to_reach: z.string().trim().min(10).max(2000),
  hero_image: z.string().trim().min(1),
  gallery_images: z.array(z.string().trim()).default([]),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const packagePricingTierSchema = z.object({
  name: z.string().trim().min(1, "Tier name is required").max(80),
  adult_price: z.string().trim().min(1, "Adult tariff display is required").max(120),
  child_price: z.string().trim().max(120).optional().or(z.literal("")),
  adult_min_price: z.coerce.number().nonnegative().optional(),
  adult_max_price: z.coerce.number().nonnegative().optional(),
  child_price_amount: z.coerce.number().nonnegative().optional(),
  room_type: z.string().trim().min(1, "Room type is required").max(160),
  highlight: z.string().trim().max(240).optional().or(z.literal("")),
});

export const packageInputSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  destination_id: z.string().uuid().nullable().optional(),
  category: z.enum([
    "Island Escape",
    "Honeymoon",
    "Water Sports",
    "Family",
    "Cruise & Island Hopping",
    "Eco Retreat",
  ]),
  package_type_label: z.string().trim().max(80).nullable().optional(),
  pricing_model: z.enum(["per_person", "per_couple"]).optional().default("per_person"),
  price_unit_label: z.string().trim().max(80).nullable().optional(),
  duration_days: z.coerce.number().int().min(1).max(30),
  duration_nights: z.coerce.number().int().min(0).max(30),
  duration_label: z.string().trim().min(2).max(60),
  starting_price: z.coerce.number().nonnegative().nullable().optional(),
  price_note: z.string().trim().max(240).default("Confirmed upon enquiry"),
  pricing_tiers: z.array(packagePricingTierSchema).optional().default([]),
  short_description: z.string().trim().min(10).max(400),
  overview: z.string().trim().min(20).max(5000),
  accommodation_info: z.string().trim().min(5).max(2000),
  travel_info: z.string().trim().min(5).max(2000),
  airfare_note: z.string().trim().max(600).nullable().optional(),
  important_conditions: z.array(z.string().trim().min(1)).optional().default([]),
  document_requirements: z.array(z.string().trim().min(1)).optional().default([]),
  included_services: z.array(z.string().trim().min(1)).default([]),
  excluded_services: z.array(z.string().trim().min(1)).default([]),
  optional_activities: z.array(optionalWaterActivityOptionSchema).optional(),
  hero_image: z.string().trim().min(1),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  is_sample: z.boolean().default(false),
  itineraries: z
    .array(
      z.object({
        day_number: z.coerce.number().int().min(1),
        title: z.string().trim().min(2).max(160),
        description: z.string().trim().min(5).max(2000),
        activities: z.array(z.string().trim().min(1)).optional(),
        meals: z.string().trim().max(120).optional().nullable(),
        stay_location: z.string().trim().max(120).optional().nullable(),
      })
    )
    .optional(),
  gallery_images: z.array(z.string().trim().min(1)).optional(),
});

export const hotelInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  destination_id: z.string().uuid().nullable().optional(),
  category: z.string().trim().min(2).max(80),
  star_rating: z.coerce.number().int().min(1).max(5).nullable().optional(),
  short_description: z.string().trim().min(10).max(400),
  description: z.string().trim().min(20).max(4000),
  facilities: z.array(z.string().trim().min(1)).default([]),
  hero_image: z.string().trim().min(1),
  gallery_images: z.array(z.string().trim()).default([]),
  price_note: z.string().trim().max(200).default("Tariff confirmed upon enquiry"),
  is_published: z.boolean().default(true),
  is_sample: z.boolean().default(false),
});

export const galleryInputSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(600).default(""),
  category: z.enum([
    "Islands",
    "Lagoons & Beaches",
    "Water Sports",
    "Resorts",
    "Culture & Marine Life",
  ]),
  destination_id: z.string().uuid().nullable().optional(),
  image_url: z.string().trim().min(1),
  cloudinary_public_id: z.string().trim().nullable().optional(),
  is_published: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).default(0),
});
