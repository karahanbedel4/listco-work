export type UserRole = 'member' | 'partner';

export type PassTier = 'starter' | 'standard' | 'premium' | 'nomad';

export type Currency = 'TRY' | 'USD' | 'EUR';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  company?: string;
  role: UserRole;
  membershipTier: PassTier;
  membershipStatus: 'active' | 'inactive';
  dailyPassRemaining: number;
  totalDailyQuota: number;
  coffeeQuotaToday: number;
  communityPoints: number;
  avatarUrl: string;
}

export interface Amenity {
  id: string;
  name: string;
  iconName: string;
  highlight?: boolean;
}

export interface SubUnit {
  id: string;
  name: string;
  type: 'hotdesk' | 'meeting' | 'private';
  capacity: number;
  hourlyPrice?: number;
  dailyPrice?: number;
  includedInPass: boolean;
  passTypes: PassTier[];
  features: string[];
  imageUrl: string;
}

export interface Review {
  id: string;
  userName: string;
  userRoleTitle: string;
  rating: number;
  date: string;
  comment: string;
  isListcoVerified: boolean;
  source: 'listco' | 'google';
  avatarUrl?: string;
}

export interface Venue {
  id: string;
  slug: string;
  name: string;
  city: string;
  district: string;
  address: string;
  shortLocation: string;
  rating: number;
  reviewCount: number;
  verifiedPartner: boolean;
  availableHotDesks: number;
  totalHotDesks: number;
  currentOccupancyRate: number;
  passTierRequired: PassTier;
  instantTurnstileAccess: boolean;
  speedtestMbps: number;
  noiseLevelDb: number;
  metroDistanceText: string;
  coverImage: string;
  galleryImages: string[];
  perks: string[];
  hourlyMeetingPrice?: number;
  dailyGuestPrice?: number;
  coordinates: {
    lat: number;
    lng: number;
    xPercent: number; // For interactive styled map mockups
    yPercent: number;
  };
  distanceKm?: number;
  subUnits: SubUnit[];
  reviews: Review[];
  openHours: string;
  features: {
    baristaCoffee: boolean;
    highSpeedFiber: boolean;
    quietBooths: boolean;
    parking: boolean;
    terrace: boolean;
    lounge: boolean;
  };
  contactPerson?: VenueContactPerson;
  activeCampaign?: VenueCampaign;
  upcomingEvents?: VenueEvent[];
  lumaEvents?: LumaEvent[];
  videoUrl?: string;
  videoThumbnail?: string;
}

export interface ActiveVenueCheckIn {
  id: string;
  userId: string;
  userName: string;
  userCompany?: string;
  userAvatarUrl?: string;
  venueId: string;
  venueName: string;
  planTier: string;
  deskNumber?: string;
  checkInTime: string;
  checkInTimestamp: number;
}

export interface LumaEvent {
  id: string;
  title: string;
  dateText: string;
  lumaUrl: string;
  category: string;
  remainingSpots: number;
  highlightText?: string;
}

export interface VenueEvent {
  id: string;
  title: string;
  dateText: string;
  category: 'Networking' | 'Workshop' | 'Happy Hour' | 'Panel';
  speakerOrHost?: string;
  freeForMembers: boolean;
  remainingSpots: number;
}

export interface VenueCampaign {
  id: string;
  badge: string;
  title: string;
  description: string;
  validUntil: string;
}

export interface VenueContactPerson {
  name: string;
  title: string;
  phoneOrExtension: string;
  avatarUrl?: string;
}

export interface HotDeal {
  id: string;
  venueId: string;
  venueName: string;
  category: string;
  dealType: string;
  discountPercent: number;
  originalPrice: number;
  discountedPrice: number;
  unit: string;
  remainingSeconds: number;
  imageUrl: string;
  tag: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  badge: string;
  highlighted?: boolean;
  monthlyPrice: number;
  usdPrice?: number;
  eurPrice?: number;
  billingPeriodText?: string;
  isWeekly?: boolean;
  targetAudience: string;
  description: string;
  features: string[];
  excludedFeatures?: string[];
  ctaText: string;
}

export type WorkspaceCategory = 'all' | 'pass' | 'meeting' | 'ready_office' | 'virtual_office';

export interface FilterState {
  city: string;
  query: string;
  workspaceType?: WorkspaceCategory;
  teamSize?: string;
  instantPassOnly: boolean;
  passTier: string;
  capacity: string;
  baristaCoffee: boolean;
  highSpeedFiber: boolean;
  quietBooths: boolean;
  parking: boolean;
  premiumLounge: boolean;
  radiusExpanded: boolean;
}
