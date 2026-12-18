export interface TravellerMemory {
  id: string;
  imageUrl: string;
  alt: string;
  caption: string;
  location: string;
  categoryTag: string;
  objectPosition?: string;
}

/**
 * Genuine Seabound Nomads client photographs served from `public/images/clients/`.
 */
export const CLIENT_TRAVELLER_MEMORIES: TravellerMemory[] = [
  {
    id: 'client-memory-1',
    imageUrl: '/images/clients/WhatsApp Image 2026-12-18 at 10.39.39 AM.jpeg',
    alt: 'Seabound Nomads travellers smiling under coastal shade trees beside the turquoise Lakshadweep lagoon',
    caption: 'Lagoon Shore Moments',
    location: 'Lakshadweep Island Shoreline',
    categoryTag: 'Group Trip',
    objectPosition: '50% 45%',
  },
  {
    id: 'client-memory-2',
    imageUrl: '/images/clients/WhatsApp Image 2026-12-18 at 11.22.20 AM.jpeg',
    alt: 'Seabound Nomads couple scuba diving underwater and forming a heart sign in clear turquoise waters',
    caption: 'Scuba Heart Underwater',
    location: 'Lakshadweep Coral Waters',
    categoryTag: 'Scuba Diving',
    objectPosition: '50% 42%',
  },
  {
    id: 'client-memory-3',
    imageUrl: '/images/clients/WhatsApp Image 2026-12-18 at 10.41.37 AM.jpeg',
    alt: 'Friends standing ankle-deep in clear coral lagoon shallows at dusk under pastel island skies',
    caption: 'Dusk in the Shallows',
    location: 'Lakshadweep Lagoon',
    categoryTag: 'Friends Trip',
    objectPosition: '50% 45%',
  },
  {
    id: 'client-memory-4',
    imageUrl: '/images/clients/WhatsApp Image 2026-12-18 at 10.41.38 AM.jpeg',
    alt: 'Smiling travellers seated along a palm-lined coastal island pathway in Lakshadweep',
    caption: 'Palm Avenue Smiles',
    location: 'Lakshadweep Coastal Trail',
    categoryTag: 'Island Walks',
    objectPosition: '50% 60%',
  },
  {
    id: 'client-memory-5',
    imageUrl: '/images/clients/WhatsApp Image 2026-12-18 at 10.49.53 AM.jpeg',
    alt: 'Family gathered together beside the historic Kalpitti Island stone landmark in Lakshadweep',
    caption: 'Kalpitti Island Heritage',
    location: 'Kalpitti Island, Lakshadweep',
    categoryTag: 'Family Escape',
    objectPosition: '50% 35%',
  },
  {
    id: 'client-memory-6',
    imageUrl: '/images/clients/WhatsApp Image 2026-12-18 at 11.22.20 AM (1).jpeg',
    alt: 'Couple sharing a cheerful moment on a beach bicycle beneath a white coastal canopy on coral sand',
    caption: 'Beach Canopy Escape',
    location: 'Lakshadweep White Sand Beach',
    categoryTag: 'Couple Getaway',
    objectPosition: '50% 55%',
  },
  {
    id: 'client-memory-7',
    imageUrl: '/images/clients/WhatsApp Image 2026-12-18 at 10.41.37 AM (1).jpeg',
    alt: 'Friends looking down together from coral rock formations against a bright blue island sky',
    caption: 'Coral Rock Circle',
    location: 'Lakshadweep Coral Coast',
    categoryTag: 'Friends Trip',
    objectPosition: '50% 45%',
  },
  {
    id: 'client-memory-8',
    imageUrl: '/images/clients/WhatsApp Image 2026-12-18 at 11.20.09 AM.jpeg',
    alt: 'Travellers capturing a candid group selfie beside lush green island foliage in Lakshadweep',
    caption: 'Island Trail Selfies',
    location: 'Lakshadweep Coastal Greens',
    categoryTag: 'Family & Friends',
    objectPosition: '50% 32%',
  },
  {
    id: 'client-memory-9',
    imageUrl: '/images/clients/WhatsApp Image 2026-12-18 at 11.21.34 AM.jpeg',
    alt: 'Group of Seabound Nomads guests posing together along a sandy island trail surrounded by tropical greenery',
    caption: 'Island Explorers Together',
    location: 'Lakshadweep Island Path',
    categoryTag: 'Family Tour',
    objectPosition: '50% 35%',
  },
];
