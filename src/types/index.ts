export type UserRole = 'member' | 'partner' | 'admin';

export type VenuePassTier = 'standart' | 'plus' | 'pro';

export type PassTier = 'standart' | 'plus' | 'pro' | 'nomad';

export type Currency = 'TRY' | 'USD' | 'EUR';

export interface UserProfile {
  id: string;
  uid?: string;
  name: string;
  email: string;
  company?: string;
  role: UserRole;
  membershipTier: PassTier;
  activePlan?: PassTier | null;
  membershipStatus: 'active' | 'inactive';
  subscriptionStatus?: 'active' | 'inactive';
  dailyPassRemaining: number;
  monthlyDaysRemaining?: number;
  totalDailyQuota: number;
  coffeeQuotaToday: number;
  loungeRightsRemaining?: number;
  loungeUsedThisMonth?: number;
  loungeMonthKey?: string;
  communityPoints: number;
  avatarUrl: string;
  updatedAt?: string;
}

export interface PassTokenRecord {
  tokenId: string;
  uid: string;
  userEmail: string;
  userName?: string;
  venueId: string;
  venueName?: string;
  tier: PassTier;
  pin: string;
  referenceCode?: string;
  tokenType?: 'turnstile' | 'lounge';
  airportCode?: string;
  airportName?: string;
  monthKey?: string;
  status: 'pending' | 'used' | 'cancelled' | 'expired';
  expiresAt: string;
  expiresAtMs: number;
  createdAt?: unknown;
  usedAt?: unknown;
  cancelledAt?: unknown;
  checkInId?: string;
}

export interface ActiveCheckInRecord {
  id: string;
  uid: string;
  userId: string;
  userName: string;
  venueId: string;
  venueName: string;
  pinCode: string;
  tokenId?: string | null;
  tier?: PassTier;
  status: 'active' | 'completed';
  timestamp: string;
  createdAtIso?: string;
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

export type SupportedWorkspaceModel = 'listco_pass' | 'private_office' | 'meeting_room' | 'virtual_office';

export interface OfficeCompany {
  id: string;
  name: string;
  commercialTitle: string;
  logoUrl: string;
  taxOffice: string;
  taxNumber: string;
  iban: string;
  commissionRatePercent: number;
  unitCheckInPayoutTRY: number;
  authorizedEmails: string[];
  contactPhone: string;
  headquartersCity: string;
  contractStatus: 'active' | 'pending' | 'suspended';
  contractStartDate: string;
  totalBranchesCount: number;
  updatedAt?: string;
  lastModifiedBy?: string;
}

export interface PartnerAccount {
  id: string;
  email: string;
  password?: string;
  name: string;
  roleTitle: string;
  companyId: string;
  brandName: string;
  allowedVenueIds: string[]; // ['all'] for all company branches or specific venue IDs
  canViewFinance: boolean;
  canManageCapacity: boolean;
  canEditContent: boolean;
  status: 'active' | 'suspended';
  updatedAt?: string;
}

export interface CorporateLead {
  id: string;
  referenceNo?: string;
  type?: 'private_office' | 'virtual_office' | 'meeting_room' | 'corporate_pass' | 'b2b_order' | 'b2c_subscription' | 'partner_application';
  companyName: string;
  contactPerson: string;
  contactName?: string;
  contactEmail: string;
  email?: string;
  contactPhone: string;
  phone?: string;
  requestedModel: 'private_office' | 'virtual_office' | 'meeting_room' | 'corporate_pass' | 'partner_application';
  teamSize: number;
  targetVenueId: string;
  targetVenueName: string;
  targetBrandName: string;
  city: string;
  status: 'new' | 'contacted' | 'proposal_sent' | 'won' | 'lost';
  estimatedMonthlyBudgetTRY: number;
  notes: string;
  items?: OrderLineItem[];
  userId?: string;
  createdAt: string;
}

export interface OrderLineItem {
  tier: PassTier;
  tierLabel?: string;
  count: number;
  unitPrice: number;
}

export interface OrderRecord {
  id: string;
  referenceNo: string;
  type: 'b2b_proforma' | 'b2c_subscription';
  userId?: string;
  planTier: string;
  planName?: string;
  seats: number;
  isAnnual: boolean;
  totalAmount: number;
  currency?: Currency;
  items?: OrderLineItem[];
  companyTitle?: string;
  taxOffice?: string;
  taxNumber?: string;
  billingAddress?: string;
  contactName: string;
  email: string;
  phone: string;
  paymentMethod: 'proforma_request' | 'bank_transfer';
  status: 'pending_review' | 'proforma_sent' | 'approved' | 'paid' | 'active' | 'cancelled';
  approvedAt?: unknown;
  approvedBy?: string;
  notes?: string;
  createdAt: string;
}

export interface Venue {
  id: string;
  slug: string;
  name: string;
  companyId?: string;
  brandName?: string;
  description?: string;
  city: string;
  district: string;
  isPopularHub?: boolean;
  supportedModels?: SupportedWorkspaceModel[];
  status?: 'active' | 'maintenance' | 'closed';
  address: string;
  shortLocation: string;
  rating: number;
  reviewCount: number;
  verifiedPartner: boolean;
  availableHotDesks: number;
  totalHotDesks: number;
  dailyPassQuota?: number;
  currentOccupancyRate: number;
  passTier?: VenuePassTier;
  passTierRequired: PassTier;
  instantTurnstileAccess: boolean;
  speedtestMbps?: number;
  noiseLevelDb?: number;
  metroDistanceText: string;
  coverImage: string;
  galleryImages: string[];
  perks: string[];
  hourlyMeetingPrice?: number;
  dailyGuestPrice?: number;
  monthlyReadyOfficePrice?: number;
  monthlyVirtualOfficePrice?: number;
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
  updatedAt?: string;
  lastModifiedBy?: string;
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
  annualMonthlyPrice?: number;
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
