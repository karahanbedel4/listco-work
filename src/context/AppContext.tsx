import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  Venue,
  UserProfile,
  FilterState,
  PassTier,
  Currency,
  ActiveVenueCheckIn,
  OfficeCompany,
  PartnerAccount,
  CorporateLead,
  OrderRecord,
  PassTokenRecord,
  ActiveCheckInRecord
} from '../types';
import { DEFAULT_USER_AVATAR } from '../data/mockData';
import {
  MASTER_TURKEY_VENUES,
  MASTER_COMPANIES,
  MASTER_PARTNER_ACCOUNTS,
  MASTER_CORPORATE_LEADS
} from '../data/masterTurkeyVenues';
import {
  resolveVenuePassTier,
  getPassTierLabel,
  normalizePassTier,
  canTierAccessVenue,
  isUnlimitedTier,
  getCurrentMonthKey,
  PRO_MONTHLY_LOUNGE_ALLOWANCE,
  generateSecurePassToken,
  generateSecureLoungeToken
} from '../utils/tierUtils';
import {
  ensureMasterVenuesAndCompanies,
  createCheckIn,
  completeCheckIn,
  listenToVenues,
  listenToCompanies,
  listenToPartnerAccounts,
  listenToCorporateLeads,
  listenToOrders,
  syncUserProfile,
  updateVenueInFirestore,
  addNewVenueToFirestore,
  updateCompanyInFirestore,
  addNewCompanyToFirestore,
  updatePartnerAccountInFirestore,
  addPartnerAccountToFirestore,
  updateCorporateLeadInFirestore,
  addCorporateLeadToFirestore,
  savePassTokenToFirestore,
  cancelPassTokenInFirestore,
  listenToUserActiveCheckIn,
  getActiveCheckInForUser,
  recordAirportLoungePass,
  listenToUserMonthlyLoungePasses,
  listenToUserProfile,
  approveOrderAndActivatePlan,
  cancelOrderInFirestore,
  auth,
  onAuthStateChanged,
  signOut,
  FirebaseUser,
  getUserProfileFromFirestore,
  resolveAuthenticatedAccessRole
} from '../services/firebase';
import { Language, translations } from '../i18n/translations';
import { getScreenUrl, parseUrlPath } from '../utils/urlUtils';

export type ScreenName =
  | 'home'
  | 'discovery'
  | 'detail'
  | 'onboarding'
  | 'auth'
  | 'checkout'
  | 'pass'
  | 'notfound'
  | 'pricing'
  | 'dashboard'
  | 'partner'
  | 'admin-crm'
  | 'is-ortakligi-portali'
  | 'identity'
  | 'how-it-works'
  | 'guides'
  | 'guide-detail';

interface AppContextType {
  currentScreen: ScreenName;
  activeGuideSlug: string | null;
  navigateTo: (screen: ScreenName, param?: string) => void;
  venues: Venue[];
  companies: OfficeCompany[];
  partnerAccounts: PartnerAccount[];
  corporateLeads: CorporateLead[];
  orders: OrderRecord[];
  selectedVenue: Venue;
  setSelectedVenueId: (id: string) => void;
  user: UserProfile | null;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  firebaseUser: FirebaseUser | null;
  signOutUser: () => Promise<void>;
  // Language & i18n
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: keyof (typeof translations)['tr']) => string;
  // Currency
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (amountInTRY: number) => string;
  convertPrice: (amountInTRY: number) => number;
  // Geolocation
  userLocation: { lat: number; lng: number } | null;
  isLocating: boolean;
  requestLocation: () => Promise<boolean>;
  setUserLocationManual: (coords: { lat: number; lng: number }, label?: string) => void;
  clearLocation: () => void;
  formatDistance: (km: number) => string;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  filteredVenues: Venue[];
  // B2B Checkout state
  b2bSeats: number;
  setB2bSeats: (seats: number) => void;
  selectedPlanTier: PassTier;
  setSelectedPlanTier: (tier: PassTier) => void;
  isAnnualBilling: boolean;
  setIsAnnualBilling: (annual: boolean) => void;
  // Digital Pass state (Cryptographic Token + Firestore Sync + Pro Lounge)
  passTimerSeconds: number;
  resetPassTimer: () => void;
  passPin: string;
  passTokenId: string | null;
  passExpiresAt: string | null;
  qrPayload: string;
  activePassToken: PassTokenRecord | null;
  isGeneratingPass: boolean;
  refreshPassToken: (targetVenue?: Venue, silent?: boolean) => Promise<void>;
  qrTimestamp: number;
  generateNewPassPin: () => void;
  checkedInVenue: Venue | null;
  checkedInSince: Date | null;
  activeCheckInId: string | null;
  sessionElapsedText: string;
  checkInToVenue: (venue: Venue) => Promise<boolean>;
  checkOutVenue: () => Promise<void>;
  useCoffeeCredit: () => boolean;
  // Listco Pro Airport Lounge state
  monthlyLoungePasses: PassTokenRecord[];
  remainingLoungeCount: number;
  issueAirportLoungePass: (airportCode: string, airportName: string) => Promise<PassTokenRecord | null>;
  // Reception & Partner Desk Check-in (Multinet/Edenred model)
  activeVenueCheckIns: ActiveVenueCheckIn[];
  checkInMemberByPartner: (
    venueId: string,
    member: { name: string; company?: string; planTier: string; avatarUrl?: string; deskNumber?: string }
  ) => void;
  checkOutMemberByPartner: (checkInId: string) => void;
  // Mobile UI state
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  savedVenueIds: string[];
  toggleSaveVenue: (id: string) => void;
  isVenueSaved: (id: string) => boolean;
  // Notification toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
  // Admin & Database Seeder & Persistent Two-Way CRUD actions
  seedDatabase: (force?: boolean) => Promise<void>;
  updateVenueData: (venueId: string, updatedData: Partial<Venue>, modifiedBy?: string) => Promise<boolean>;
  addNewVenue: (newVenue: Venue, modifiedBy?: string) => Promise<boolean>;
  updateCompanyData: (companyId: string, updatedData: Partial<OfficeCompany>) => Promise<boolean>;
  addNewCompany: (newCompany: OfficeCompany) => Promise<boolean>;
  updatePartnerAccount: (accountId: string, updatedData: Partial<PartnerAccount>) => Promise<boolean>;
  addPartnerAccount: (newAccount: PartnerAccount) => Promise<boolean>;
  updateCorporateLead: (leadId: string, updatedData: Partial<CorporateLead>) => Promise<boolean>;
  addCorporateLead: (newLead: CorporateLead) => Promise<boolean>;
  addLocalOrder: (newOrder: OrderRecord) => void;
  approveOrder: (order: OrderRecord, approvedBy?: string) => Promise<boolean>;
  cancelOrder: (orderId: string, cancelledBy?: string) => Promise<boolean>;
  loginAsOperator: (operatorEmail?: string) => void;
}

const initialFilters: FilterState = {
  city: 'Tüm Türkiye',
  query: '',
  workspaceType: 'all',
  teamSize: 'all',
  instantPassOnly: false,
  passTier: 'all',
  capacity: 'all',
  baristaCoffee: false,
  highSpeedFiber: false,
  quietBooths: false,
  parking: false,
  premiumLounge: false,
  radiusExpanded: false
};

const INITIAL_ACTIVE_CHECKINS: ActiveVenueCheckIn[] = [];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentScreen, setCurrentScreen] = useState<ScreenName>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (window.location.hostname.includes('yonetim') || path.startsWith('/yonetim')) return 'admin-crm';
      const parsed = parseUrlPath(path);
      return parsed.screen;
    }
    return 'home';
  });
  const [activeGuideSlug, setActiveGuideSlug] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const parsed = parseUrlPath(window.location.pathname);
      if (parsed.screen === 'guide-detail' && parsed.slug) {
        return parsed.slug;
      }
    }
    return null;
  });
  const [venues, setVenues] = useState<Venue[]>(MASTER_TURKEY_VENUES);
  const [companies, setCompanies] = useState<OfficeCompany[]>(MASTER_COMPANIES);
  const [partnerAccounts, setPartnerAccounts] = useState<PartnerAccount[]>(MASTER_PARTNER_ACCOUNTS);
  const [corporateLeads, setCorporateLeads] = useState<CorporateLead[]>(MASTER_CORPORATE_LEADS);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [selectedVenueId, setSelectedVenueIdState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const parsed = parseUrlPath(window.location.pathname);
      if (parsed.screen === 'detail' && parsed.slug) {
        const matched = MASTER_TURKEY_VENUES.find((v) => v.slug === parsed.slug || v.id === parsed.slug);
        if (matched) return matched.id;
      }
    }
    return MASTER_TURKEY_VENUES[0].id;
  });
  const [user, setUser] = useState<UserProfile | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [b2bSeats, setB2bSeats] = useState<number>(10);
  const [selectedPlanTier, setSelectedPlanTier] = useState<PassTier>('plus');
  const [isAnnualBilling, setIsAnnualBilling] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [savedVenueIds, setSavedVenueIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active Reception & Partner in-house check-ins
  const [activeVenueCheckIns, setActiveVenueCheckIns] = useState<ActiveVenueCheckIn[]>(() => {
    try {
      const saved = localStorage.getItem('listco_venue_checkins');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Strip legacy demo records if present in browser storage
          return parsed.filter((item: ActiveVenueCheckIn) => !item.id?.startsWith('chk_init_'));
        }
      }
    } catch (e) {}
    return INITIAL_ACTIVE_CHECKINS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('listco_venue_checkins', JSON.stringify(activeVenueCheckIns));
    } catch (e) {}
  }, [activeVenueCheckIns]);

  // Restore cached user geolocation or check granted permissions
  useEffect(() => {
    try {
      const savedLoc = localStorage.getItem('listco_user_coords');
      if (savedLoc) {
        const parsed = JSON.parse(savedLoc);
        if (parsed && typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
          setUserLocation(parsed);
        }
      }
    } catch (e) {}

    if (typeof navigator !== 'undefined' && 'permissions' in navigator && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' as PermissionName })
        .then((res) => {
          if (res.state === 'granted') {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                setUserLocation(coords);
                try {
                  localStorage.setItem('listco_user_coords', JSON.stringify(coords));
                } catch (e) {}
              },
              () => {},
              { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
            );
          }
        })
        .catch(() => {});
    }
  }, []);

  // i18n language state
  const [lang, setLangState] = useState<Language>(() => {
    return (localStorage.getItem('listco_lang') as Language) || 'tr';
  });

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('listco_lang', newLang);
  };

  const t = (key: keyof (typeof translations)['tr']): string => {
    const dict = translations[lang] || translations.tr;
    return dict[key] || translations.tr[key] || (key as string);
  };

  // Currency state (TRY / USD / EUR)
  const [currency, setCurrencyState] = useState<Currency>(() => {
    return (localStorage.getItem('listco_currency') as Currency) || 'TRY';
  });

  const setCurrency = (newCurrency: Currency) => {
    setCurrencyState(newCurrency);
    localStorage.setItem('listco_currency', newCurrency);
    showToast(
      lang === 'tr'
        ? `Para birimi ${newCurrency === 'TRY' ? '₺ Türk Lirası' : newCurrency === 'USD' ? '$ US Dollar' : '€ Euro'} olarak güncellendi.`
        : `Currency set to ${newCurrency}.`
    );
  };

  const convertPrice = (amountInTRY: number): number => {
    if (currency === 'USD') {
      if (amountInTRY === 2990) return 89;
      if (amountInTRY === 2540) return 76;
      if (amountInTRY === 4490) return 135;
      if (amountInTRY === 3815) return 114;
      if (amountInTRY === 7990) return 239;
      if (amountInTRY === 6790) return 203;
      if (amountInTRY === 1950) return 59;
      return Math.max(1, Math.round(amountInTRY / 33.5));
    }
    if (currency === 'EUR') {
      if (amountInTRY === 2990) return 82;
      if (amountInTRY === 2540) return 70;
      if (amountInTRY === 4490) return 124;
      if (amountInTRY === 3815) return 105;
      if (amountInTRY === 7990) return 219;
      if (amountInTRY === 6790) return 186;
      if (amountInTRY === 1950) return 54;
      return Math.max(1, Math.round(amountInTRY / 36.5));
    }
    return amountInTRY;
  };

  const formatPrice = (amountInTRY: number): string => {
    const converted = convertPrice(amountInTRY);
    if (currency === 'USD') return `$${converted.toLocaleString('en-US')}`;
    if (currency === 'EUR') return `€${converted.toLocaleString('de-DE')}`;
    return `₺${converted.toLocaleString('tr-TR')}`;
  };

  // Digital Pass & Turnstile State (Zero static/hardcoded defaults)
  const [passTimerSeconds, setPassTimerSeconds] = useState<number>(300);
  const [activePassToken, setActivePassToken] = useState<PassTokenRecord | null>(null);
  const [qrPayload, setQrPayload] = useState<string>('');
  const [qrTimestamp, setQrTimestamp] = useState<number>(() => Date.now());
  const [isGeneratingPass, setIsGeneratingPass] = useState<boolean>(false);
  const activePassTokenIdRef = useRef<string | null>(null);

  const [checkedInVenue, setCheckedInVenue] = useState<Venue | null>(null);
  const [checkedInSince, setCheckedInSince] = useState<Date | null>(null);
  const [activeCheckInId, setActiveCheckInId] = useState<string | null>(null);
  const [activeRemoteCheckIn, setActiveRemoteCheckIn] = useState<ActiveCheckInRecord | null>(null);
  const [sessionElapsedText, setSessionElapsedText] = useState<string>('00:00');

  // Listco Pro Airport Lounge state
  const [monthlyLoungePasses, setMonthlyLoungePasses] = useState<PassTokenRecord[]>([]);
  const currentMonthKey = getCurrentMonthKey();

  const passPin = activePassToken?.pin || '';
  const passTokenId = activePassToken?.tokenId || null;
  const passExpiresAt = activePassToken?.expiresAt || null;

  // Restore persistent user session from localStorage if present
  useEffect(() => {
    try {
      const stored = localStorage.getItem('listco_user_session');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.email) {
          setUser(parsed);
          // Only restore active check-in if user was logged in
          const savedCheckIn = localStorage.getItem('listco_active_checkin');
          if (savedCheckIn) {
            const parsedCheckIn = JSON.parse(savedCheckIn);
            if (parsedCheckIn && parsedCheckIn.venue) {
              setCheckedInVenue(parsedCheckIn.venue);
              setActiveCheckInId(parsedCheckIn.checkInId || null);
              if (parsedCheckIn.since) {
                setCheckedInSince(new Date(parsedCheckIn.since));
              }
            }
          }
        }
      }
    } catch (e) {
      console.warn('Session restore error:', e);
    }
  }, []);

  // Sync user state changes to localStorage
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('listco_user_session', JSON.stringify(user));
      } else {
        localStorage.removeItem('listco_user_session');
        localStorage.removeItem('listco_active_checkin');
        setCheckedInVenue(null);
        setCheckedInSince(null);
        setActiveCheckInId(null);
        setActiveRemoteCheckIn(null);
        setActivePassToken(null);
        setQrPayload('');
        activePassTokenIdRef.current = null;
        setMonthlyLoungePasses([]);
      }
    } catch (e) {}
  }, [user]);

  // Firebase Auth State Listener + Real-Time User Profile Subscription
  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      setFirebaseUser(fbUser);
      if (fbUser) {
        const resolved = await resolveAuthenticatedAccessRole(fbUser);
        if (!resolved.profile) {
          const newProfile: UserProfile = {
            id: fbUser.uid,
            uid: fbUser.uid,
            name: resolved.partnerAccount?.name || fbUser.displayName || fbUser.email?.split('@')[0] || 'Üye',
            email: fbUser.email || '',
            company: resolved.partnerAccount?.brandName || 'Bağımsız Üye',
            role: resolved.role,
            membershipTier: resolved.role === 'member' ? 'plus' : 'pro',
            activePlan: resolved.role === 'member' ? 'plus' : 'pro',
            membershipStatus: 'active',
            subscriptionStatus: 'active',
            dailyPassRemaining: resolved.role === 'member' ? 15 : 999,
            monthlyDaysRemaining: resolved.role === 'member' ? 15 : 999,
            totalDailyQuota: resolved.role === 'member' ? 15 : 999,
            coffeeQuotaToday: resolved.role === 'member' ? 1 : 99,
            loungeRightsRemaining: 0,
            loungeUsedThisMonth: 0,
            loungeMonthKey: getCurrentMonthKey(),
            communityPoints: 500,
            avatarUrl: fbUser.photoURL || DEFAULT_USER_AVATAR
          };
          setUser(newProfile);
          if (resolved.role === 'member') {
            await syncUserProfile(newProfile);
          }
        }

        // Attach live listener so Admin order approvals / quota edits unlock PassTurnstilePage immediately
        unsubscribeProfile = listenToUserProfile(fbUser.uid, (liveProfile) => {
          if (!liveProfile) return;
          const normalizedTier = normalizePassTier(liveProfile.activePlan ?? liveProfile.membershipTier);
          const effectiveStatus = liveProfile.subscriptionStatus || liveProfile.membershipStatus || 'active';
          const effectiveDays =
            typeof liveProfile.monthlyDaysRemaining === 'number'
              ? liveProfile.monthlyDaysRemaining
              : liveProfile.dailyPassRemaining ?? 0;
          const effectiveRole =
            liveProfile.role === 'admin' || resolved.role === 'admin'
              ? 'admin'
              : liveProfile.role === 'partner' || resolved.role === 'partner'
                ? 'partner'
                : 'member';

          setUser({
            ...liveProfile,
            id: liveProfile.id || fbUser.uid,
            uid: fbUser.uid,
            role: effectiveRole,
            company: resolved.partnerAccount?.brandName || liveProfile.company,
            membershipTier: normalizedTier,
            activePlan: liveProfile.activePlan === null ? null : normalizedTier,
            membershipStatus: effectiveStatus,
            subscriptionStatus: effectiveStatus,
            dailyPassRemaining: effectiveDays,
            monthlyDaysRemaining: effectiveDays
          });
        });
      } else {
        setUser(null);
      }
    });

    return () => {
      if (unsubscribeProfile) unsubscribeProfile();
      unsubscribeAuth();
    };
  }, []);

  // Firestore Real-Time Active Check-In Sync (Cross-device & Page-reload persistent)
  const effectiveUid = firebaseUser?.uid || user?.uid || user?.id || null;

  useEffect(() => {
    if (!effectiveUid || !firebaseUser) return;

    const unsubscribeCheckIn = listenToUserActiveCheckIn(effectiveUid, (remoteCheckIn) => {
      setActiveRemoteCheckIn(remoteCheckIn);
      if (!remoteCheckIn) {
        setCheckedInVenue(null);
        setCheckedInSince(null);
        setActiveCheckInId(null);
        try {
          localStorage.removeItem('listco_active_checkin');
        } catch (e) {}
      }
    });

    return () => unsubscribeCheckIn();
  }, [effectiveUid, firebaseUser]);

  // Resolve full Venue object whenever activeRemoteCheckIn or venues list updates
  useEffect(() => {
    if (!activeRemoteCheckIn) return;
    const matchedVenue =
      venues.find((v) => v.id === activeRemoteCheckIn.venueId) ||
      MASTER_TURKEY_VENUES.find((v) => v.id === activeRemoteCheckIn.venueId) ||
      venues[0];

    if (matchedVenue) {
      const checkInDate = activeRemoteCheckIn.createdAtIso
        ? new Date(activeRemoteCheckIn.createdAtIso)
        : activeRemoteCheckIn.timestamp
          ? new Date(activeRemoteCheckIn.timestamp)
          : new Date();

      setCheckedInVenue(matchedVenue);
      setActiveCheckInId(activeRemoteCheckIn.id);
      setCheckedInSince(checkInDate);
      try {
        localStorage.setItem(
          'listco_active_checkin',
          JSON.stringify({
            checkInId: activeRemoteCheckIn.id,
            venue: matchedVenue,
            since: checkInDate.toISOString()
          })
        );
      } catch (e) {}
    }
  }, [activeRemoteCheckIn, venues]);

  // Firestore Real-Time Pro Monthly Airport Lounge Passes Sync
  useEffect(() => {
    if (!effectiveUid || !firebaseUser || !user) {
      setMonthlyLoungePasses([]);
      return;
    }
    const userTier = normalizePassTier(user.activePlan ?? user.membershipTier);
    if (userTier !== 'pro') {
      setMonthlyLoungePasses([]);
      return;
    }

    const unsubscribeLounge = listenToUserMonthlyLoungePasses(
      effectiveUid,
      currentMonthKey,
      (passes) => {
        setMonthlyLoungePasses(passes);
      }
    );

    return () => unsubscribeLounge();
  }, [effectiveUid, firebaseUser, user?.membershipTier, user?.activePlan, currentMonthKey]);

  /**
   * Non-destructive Firestore synchronization on mount + real-time listeners
   * for `venues`, `companies`, `partner_accounts`, `leads`, and `orders`.
   */
  useEffect(() => {
    ensureMasterVenuesAndCompanies(false);

    const unsubscribeVenues = listenToVenues((remoteVenues) => {
      if (remoteVenues && remoteVenues.length > 0) {
        setVenues(remoteVenues);
      }
    });

    const unsubscribeCompanies = listenToCompanies((remoteCompanies) => {
      if (remoteCompanies && remoteCompanies.length > 0) {
        setCompanies(remoteCompanies);
      }
    });

    const unsubscribeAccounts = listenToPartnerAccounts((remoteAccounts) => {
      if (remoteAccounts && remoteAccounts.length > 0) {
        setPartnerAccounts(remoteAccounts);
      }
    });

    const unsubscribeLeads = listenToCorporateLeads((remoteLeads) => {
      if (remoteLeads && remoteLeads.length > 0) {
        setCorporateLeads(remoteLeads);
      }
    });

    const unsubscribeOrders = listenToOrders((remoteOrders) => {
      if (remoteOrders && remoteOrders.length > 0) {
        setOrders(remoteOrders);
      }
    });

    return () => {
      unsubscribeVenues();
      unsubscribeCompanies();
      unsubscribeAccounts();
      unsubscribeLeads();
      unsubscribeOrders();
    };
  }, []);

  const seedDatabase = async (force: boolean = false) => {
    const res = await ensureMasterVenuesAndCompanies(force);
    if (res.success) {
      showToast(
        lang === 'tr'
          ? `✅ Senkronizasyon tamamlandı (${venues.length} şube ve ${companies.length} ana ofis firması aktif).`
          : `✅ Synchronization complete (${venues.length} branches active).`
      );
    } else {
      showToast(`⚠️ Senkronizasyon uyarısı: ${res.error}`);
    }
  };

  const signOutUser = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('Sign out error:', err);
    }
    setUser(null);
    setFirebaseUser(null);
    setCheckedInVenue(null);
    setCheckedInSince(null);
    setActiveCheckInId(null);
    try {
      localStorage.removeItem('listco_active_checkin');
      localStorage.removeItem('listco_user_session');
    } catch (e) {}
    showToast(lang === 'tr' ? 'Oturum güvenli bir şekilde kapatıldı.' : 'Signed out successfully.');
    navigateTo('home');
  };

  // Elapsed session timer calculation
  useEffect(() => {
    if (!checkedInSince) {
      setSessionElapsedText('00:00');
      return;
    }
    const interval = setInterval(() => {
      const now = new Date();
      const diffMs = now.getTime() - checkedInSince.getTime();
      const diffSec = Math.floor(diffMs / 1000);
      const hours = Math.floor(diffSec / 3600);
      const mins = Math.floor((diffSec % 3600) / 60);
      const secs = diffSec % 60;
      if (hours > 0) {
        setSessionElapsedText(`${hours}s ${mins}d`);
      } else {
        setSessionElapsedText(`${mins}d ${secs < 10 ? '0' : ''}${secs}sn`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [checkedInSince]);

  const selectedVenue = venues.find((v) => v.id === selectedVenueId) || venues[0];

  // Cryptographic Pass Token + PIN Generator & Firestore Sync
  const refreshPassToken = useCallback(
    async (targetVenue?: Venue, silent: boolean = false) => {
      const venue = targetVenue || selectedVenue;
      if (!user || !venue) {
        setActivePassToken(null);
        setQrPayload('');
        return;
      }

      const hasActivePlan =
        user.membershipStatus === 'active' &&
        user.activePlan !== null &&
        Boolean(user.activePlan || user.membershipTier);

      if (!hasActivePlan) {
        setActivePassToken(null);
        setQrPayload('');
        return;
      }

      const userTier = normalizePassTier(user.activePlan ?? user.membershipTier);
      const requiredVenueTier = resolveVenuePassTier(venue);

      // Gate: Tier check
      if (!canTierAccessVenue(userTier, requiredVenueTier)) {
        if (activePassTokenIdRef.current) {
          cancelPassTokenInFirestore(activePassTokenIdRef.current);
          activePassTokenIdRef.current = null;
        }
        setActivePassToken(null);
        setQrPayload('');
        return;
      }

      // Gate: Monthly quota check (Pro is unlimited)
      if (!isUnlimitedTier(userTier) && (user.dailyPassRemaining ?? 0) <= 0) {
        if (activePassTokenIdRef.current) {
          cancelPassTokenInFirestore(activePassTokenIdRef.current);
          activePassTokenIdRef.current = null;
        }
        setActivePassToken(null);
        setQrPayload('');
        return;
      }

      // Gate: Double check-in protection (already checked in at another branch)
      if (checkedInVenue && checkedInVenue.id !== venue.id) {
        if (activePassTokenIdRef.current) {
          cancelPassTokenInFirestore(activePassTokenIdRef.current);
          activePassTokenIdRef.current = null;
        }
        setActivePassToken(null);
        setQrPayload('');
        return;
      }

      setIsGeneratingPass(true);
      try {
        const uid = firebaseUser?.uid || user.uid || user.id;
        const generated = generateSecurePassToken({
          uid,
          venueId: venue.id,
          tier: userTier,
          ttlSeconds: 300
        });

        const tokenRecord: PassTokenRecord = {
          tokenId: generated.tokenId,
          uid,
          userEmail: user.email,
          userName: user.name,
          venueId: venue.id,
          venueName: venue.name,
          tier: userTier,
          pin: generated.pin,
          tokenType: 'turnstile',
          status: 'pending',
          expiresAt: generated.expiresAt,
          expiresAtMs: generated.expiresAtMs
        };

        const previousTokenId = activePassTokenIdRef.current;
        activePassTokenIdRef.current = generated.tokenId;

        setActivePassToken(tokenRecord);
        setQrPayload(generated.qrPayload);
        setQrTimestamp(Date.now());
        setPassTimerSeconds(300);

        if (firebaseUser) {
          await savePassTokenToFirestore(tokenRecord, previousTokenId);
        }

        if (!silent) {
          showToast(
            lang === 'tr'
              ? 'Yeni kriptografik turnike QR ve 6 haneli PIN kodu üretildi!'
              : 'New cryptographic turnstile QR and 6-digit PIN generated!'
          );
        }
      } finally {
        setIsGeneratingPass(false);
      }
    },
    [user, firebaseUser, selectedVenue, checkedInVenue, lang]
  );

  // Auto-generate cryptographic token when opening Pass screen or changing selected venue
  useEffect(() => {
    if (currentScreen !== 'pass') return;
    if (!user || checkedInVenue) return;

    const needsNewToken =
      !activePassToken ||
      activePassToken.venueId !== selectedVenue.id ||
      activePassToken.uid !== (firebaseUser?.uid || user.uid || user.id) ||
      activePassToken.expiresAtMs <= Date.now();

    if (needsNewToken) {
      refreshPassToken(selectedVenue, true);
    }
  }, [currentScreen, user?.id, user?.membershipTier, user?.membershipStatus, user?.dailyPassRemaining, selectedVenue.id, checkedInVenue?.id, firebaseUser?.uid]);

  // Auto decrement 5-minute countdown and cryptographically rotate on 0
  useEffect(() => {
    if (currentScreen !== 'pass' || !activePassToken || checkedInVenue) return;

    const timer = setInterval(() => {
      setPassTimerSeconds((prev) => {
        if (prev <= 1) {
          refreshPassToken(selectedVenue, true);
          return 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [currentScreen, activePassToken?.tokenId, checkedInVenue?.id, selectedVenue.id, refreshPassToken]);

  const generateNewPassPin = () => {
    refreshPassToken(selectedVenue, true);
  };

  const resetPassTimer = () => {
    refreshPassToken(selectedVenue, false);
  };

  // Listco Pro Airport Lounge Remaining Quota & Single-Use Code Issuer
  const userProfileMonthUsed =
    user?.loungeMonthKey === currentMonthKey ? user.loungeUsedThisMonth ?? 0 : 0;
  const effectiveLoungeUsed = Math.max(monthlyLoungePasses.length, userProfileMonthUsed);
  const remainingLoungeCount =
    typeof user?.loungeRightsRemaining === 'number'
      ? Math.max(0, user.loungeRightsRemaining)
      : Math.max(0, PRO_MONTHLY_LOUNGE_ALLOWANCE - effectiveLoungeUsed);

  const issueAirportLoungePass = async (
    airportCode: string,
    airportName: string
  ): Promise<PassTokenRecord | null> => {
    if (!user) {
      showToast('Havalimanı lounge kodu üretmek için lütfen giriş yapın.');
      navigateTo('auth');
      return null;
    }

    const userTier = normalizePassTier(user.activePlan ?? user.membershipTier);
    if (user.membershipStatus !== 'active' || userTier !== 'pro') {
      showToast('Havalimanı Lounge erişimi yalnızca aktif Listco Pro üyeleri için geçerlidir.');
      return null;
    }

    if (remainingLoungeCount <= 0) {
      showToast('Bu ayki 2 adet ücretsiz havalimanı lounge geçiş hakkınız dolmuştur.');
      return null;
    }

    const uid = firebaseUser?.uid || user.uid || user.id;
    const generated = generateSecureLoungeToken({
      uid,
      airportCode,
      airportName,
      monthKey: currentMonthKey
    });

    const loungeRecord: PassTokenRecord = {
      tokenId: generated.tokenId,
      uid,
      userEmail: user.email,
      userName: user.name,
      venueId: airportCode,
      venueName: airportName,
      tier: 'pro',
      pin: generated.pin,
      referenceCode: generated.referenceCode,
      tokenType: 'lounge',
      airportCode,
      airportName,
      monthKey: currentMonthKey,
      status: 'used',
      expiresAt: generated.expiresAt,
      expiresAtMs: generated.expiresAtMs
    };

    const nextUsedCount = effectiveLoungeUsed + 1;

    setMonthlyLoungePasses((prev) => [loungeRecord, ...prev.filter((p) => p.tokenId !== loungeRecord.tokenId)]);
    setUser((prev) =>
      prev
        ? {
            ...prev,
            loungeUsedThisMonth: nextUsedCount,
            loungeRightsRemaining: Math.max(0, remainingLoungeCount - 1),
            loungeMonthKey: currentMonthKey
          }
        : null
    );

    if (firebaseUser) {
      await recordAirportLoungePass({
        tokenData: loungeRecord,
        newUsedCount: nextUsedCount,
        monthKey: currentMonthKey
      });
    }

    showToast(`✈️ ${airportName} için tek kullanımlık Lounge QR kodunuz oluşturuldu!`);
    return loungeRecord;
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3800);
  };

  const venuesRef = useRef<Venue[]>(venues);
  useEffect(() => {
    venuesRef.current = venues;
  }, [venues]);

  // Setup popstate listener for clean URL navigation
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const parsed = parseUrlPath(path);
      if (parsed.screen === 'guide-detail') {
        setActiveGuideSlug(parsed.slug || null);
      } else if (parsed.screen === 'detail' && parsed.slug) {
        const matched = venuesRef.current.find(
          (v) => v.slug === parsed.slug || v.id === parsed.slug
        );
        if (matched) setSelectedVenueIdState(matched.id);
      }
      setCurrentScreen(parsed.screen);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (screen: ScreenName, param?: string) => {
    if (screen === 'guide-detail') {
      setActiveGuideSlug(param || null);
    } else if (screen !== 'how-it-works' && param) {
      setSelectedVenueIdState(param);
    }
    setCurrentScreen(screen);
    setMobileMenuOpen(false);
    if (!(screen === 'how-it-works' && param)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (typeof window !== 'undefined') {
      let urlParam = param;
      if (screen === 'detail') {
        const targetVenue = venues.find((v) => v.id === param) || selectedVenue;
        urlParam = targetVenue?.slug || targetVenue?.name;
      }
      const path = getScreenUrl(screen, urlParam);
      window.history.pushState({ screen, param }, '', path);
      if (screen === 'how-it-works' && param) {
        const cleanId = param.replace(/^#+/, '');
        setTimeout(() => {
          const targetEl = document.getElementById(cleanId);
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 80);
      }
    }
  };

  const setSelectedVenueId = (id: string) => {
    setSelectedVenueIdState(id);
  };

  const resetFilters = () => {
    setFilters(initialFilters);
    showToast('Tüm arama ve mekan filtreleri sıfırlandı.');
  };

  const toggleSaveVenue = (id: string) => {
    setSavedVenueIds((prev) => {
      if (prev.includes(id)) {
        showToast('Mekan favorilerden kaldırıldı.');
        return prev.filter((vId) => vId !== id);
      } else {
        showToast('Mekan kayıtlı favorilerinize eklendi! ❤️');
        return [...prev, id];
      }
    });
  };

  const isVenueSaved = (id: string) => savedVenueIds.includes(id);

  // Live Check-in & Capacity Synchronization (with Tier, Quota & Double Check-In Guard)
  const checkInToVenue = async (venue: Venue): Promise<boolean> => {
    if (!user) {
      showToast(
        lang === 'tr'
          ? 'Turnikeden geçiş yapabilmek için lütfen giriş yapın.'
          : 'Please sign in to access turnstile.'
      );
      navigateTo('auth');
      return false;
    }

    const hasActivePlan =
      user.membershipStatus === 'active' &&
      user.activePlan !== null &&
      Boolean(user.activePlan || user.membershipTier);

    if (!hasActivePlan) {
      showToast('Aktif Listco Pass aboneliğiniz bulunmuyor. Lütfen bir paket seçin.');
      navigateTo('pricing');
      return false;
    }

    const userTier = normalizePassTier(user.activePlan ?? user.membershipTier);
    const requiredTier = resolveVenuePassTier(venue);

    if (!canTierAccessVenue(userTier, requiredTier)) {
      showToast(
        `Bu şube ${getPassTierLabel(requiredTier)} ağında yer almaktadır. Giriş yapabilmek için paketinizi yükseltin.`
      );
      setSelectedPlanTier(requiredTier);
      navigateTo('pricing');
      return false;
    }

    if (!isUnlimitedTier(userTier) && (user.dailyPassRemaining ?? 0) <= 0) {
      showToast('Aylık giriş hakkınız dolmuştur. Paketinizi yükseltebilirsiniz.');
      return false;
    }

    // Double Check-In Guard (Local + Live Firestore Check)
    if (checkedInVenue) {
      showToast(
        `Şu an ${checkedInVenue.name} şubesinde aktif girişiniz var. Yeni giriş için önce "Mekandan Çıkış Yap" butonuna basın.`
      );
      return false;
    }

    const uid = firebaseUser?.uid || user.uid || user.id;
    if (firebaseUser) {
      const existingActive = await getActiveCheckInForUser(uid);
      if (existingActive) {
        setActiveRemoteCheckIn(existingActive);
        showToast(
          `Şu an ${existingActive.venueName} şubesinde aktif girişiniz bulunuyor. Önce mevcut şubeden çıkış yapmalısınız.`
        );
        return false;
      }
    }

    // Ensure a valid cryptographic token exists for this venue
    let tokenForCheckIn = activePassToken;
    if (!tokenForCheckIn || tokenForCheckIn.venueId !== venue.id) {
      const generated = generateSecurePassToken({
        uid,
        venueId: venue.id,
        tier: userTier,
        ttlSeconds: 300
      });
      tokenForCheckIn = {
        tokenId: generated.tokenId,
        uid,
        userEmail: user.email,
        userName: user.name,
        venueId: venue.id,
        venueName: venue.name,
        tier: userTier,
        pin: generated.pin,
        tokenType: 'turnstile',
        status: 'pending',
        expiresAt: generated.expiresAt,
        expiresAtMs: generated.expiresAtMs
      };
      if (firebaseUser) {
        await savePassTokenToFirestore(tokenForCheckIn, activePassTokenIdRef.current);
      }
      activePassTokenIdRef.current = generated.tokenId;
      setActivePassToken(tokenForCheckIn);
      setQrPayload(generated.qrPayload);
    }

    const now = new Date();
    setCheckedInVenue(venue);
    setCheckedInSince(now);

    if (!isUnlimitedTier(userTier)) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              dailyPassRemaining: Math.max(0, prev.dailyPassRemaining - 1)
            }
          : null
      );
    }

    setVenues((prevList) =>
      prevList.map((v) =>
        v.id === venue.id
          ? { ...v, availableHotDesks: Math.max(0, v.availableHotDesks - 1) }
          : v
      )
    );

    const newCheckInId = await createCheckIn({
      userId: uid,
      userName: user.name,
      venueId: venue.id,
      venueName: venue.name,
      pinCode: tokenForCheckIn.pin,
      tokenId: tokenForCheckIn.tokenId,
      tier: userTier
    });

    // Token is now consumed; clear active pending token ref
    activePassTokenIdRef.current = null;
    setActivePassToken((prev) => (prev ? { ...prev, status: 'used' } : null));

    if (newCheckInId) {
      setActiveCheckInId(newCheckInId);
      try {
        localStorage.setItem(
          'listco_active_checkin',
          JSON.stringify({
            checkInId: newCheckInId,
            venue,
            since: now.toISOString()
          })
        );
      } catch (e) {}
    }

    const inHouseRecord: ActiveVenueCheckIn = {
      id: newCheckInId || 'chk_' + Date.now(),
      userId: uid,
      userName: user.name,
      userCompany: user.company || 'Bireysel Listco Üyesi',
      userAvatarUrl: user.avatarUrl,
      venueId: venue.id,
      venueName: venue.name,
      planTier: getPassTierLabel(userTier),
      deskNumber: `Hot-Desk #${Math.floor(Math.random() * 25 + 1)}`,
      checkInTime: now.toISOString(),
      checkInTimestamp: now.getTime()
    };
    setActiveVenueCheckIns((prev) => [inHouseRecord, ...prev.filter((c) => c.userId !== uid)]);

    showToast(
      lang === 'tr'
        ? `Danışma QR onaylandı! ${venue.name} şubesine giriş yaptınız. İyi çalışmalar! 🚀`
        : `QR approved! Checked in to ${venue.name}. Have a great work session! 🚀`
    );
    return true;
  };

  // Live Check-out: mark completed in Firestore with serverTimestamp & release desk
  const checkOutVenue = async () => {
    const venueToExit = checkedInVenue;
    const checkInIdToClose = activeCheckInId;

    if (venueToExit) {
      setVenues((prevList) =>
        prevList.map((v) =>
          v.id === venueToExit.id
            ? { ...v, availableHotDesks: v.availableHotDesks + 1 }
            : v
        )
      );

      await completeCheckIn(checkInIdToClose, venueToExit.id);
    }

    const uid = firebaseUser?.uid || user?.uid || user?.id;
    if (uid) {
      setActiveVenueCheckIns((prev) => prev.filter((c) => c.userId !== uid));
    }

    setCheckedInVenue(null);
    setCheckedInSince(null);
    setActiveCheckInId(null);
    setActiveRemoteCheckIn(null);
    setActivePassToken(null);
    setQrPayload('');
    activePassTokenIdRef.current = null;
    try {
      localStorage.removeItem('listco_active_checkin');
    } catch (e) {}

    showToast(
      lang === 'tr'
        ? `${venueToExit?.name || 'Mekandan'} çıkış yapıldı. Oturumunuz tamamlandı olarak kaydedildi.`
        : `Checked out of ${venueToExit?.name || 'venue'}. Saved as completed.`
    );
  };

  // Partner Reception QR check-in & duration tracking
  const checkInMemberByPartner = (
    venueId: string,
    member: { name: string; company?: string; planTier: string; avatarUrl?: string; deskNumber?: string }
  ) => {
    const venue = venues.find((v) => v.id === venueId);
    const now = new Date();
    const newId = 'chk_rep_' + Date.now();
    const newRecord: ActiveVenueCheckIn = {
      id: newId,
      userId: 'user_rep_' + Date.now(),
      userName: member.name,
      userCompany: member.company || 'Bireysel Listco Üyesi',
      userAvatarUrl:
        member.avatarUrl ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      venueId,
      venueName: venue?.name || 'Seçili Şube',
      planTier: member.planTier || 'Standart Listco Pass',
      deskNumber: member.deskNumber || `Hot-Desk #${Math.floor(Math.random() * 25 + 1)}`,
      checkInTime: now.toISOString(),
      checkInTimestamp: now.getTime()
    };

    setActiveVenueCheckIns((prev) => [newRecord, ...prev]);

    setVenues((prevList) =>
      prevList.map((v) =>
        v.id === venueId ? { ...v, availableHotDesks: Math.max(0, v.availableHotDesks - 1) } : v
      )
    );

    showToast(
      lang === 'tr'
        ? `✓ Danışma QR Okutuldu: ${member.name} (${member.company || 'Üye'}) girişi başarıyla onaylandı.`
        : `✓ Reception QR Verified: ${member.name} checked in.`
    );
  };

  const checkOutMemberByPartner = (checkInId: string) => {
    const target = activeVenueCheckIns.find((c) => c.id === checkInId);
    if (target) {
      setVenues((prevList) =>
        prevList.map((v) => (v.id === target.venueId ? { ...v, availableHotDesks: v.availableHotDesks + 1 } : v))
      );
    }
    setActiveVenueCheckIns((prev) => prev.filter((c) => c.id !== checkInId));
    showToast(
      lang === 'tr'
        ? `✓ ${target?.userName || 'Üye'} çıkışı onaylandı. Masa serbest bırakıldı.`
        : `✓ Checked out ${target?.userName || 'member'}. Desk released.`
    );
  };

  const useCoffeeCredit = (): boolean => {
    if (!user) {
      showToast(lang === 'tr' ? 'Barista ikramı için lütfen giriş yapın.' : 'Please sign in to redeem barista coffee.');
      navigateTo('auth');
      return false;
    }
    if (user.coffeeQuotaToday > 0) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              coffeeQuotaToday: prev.coffeeQuotaToday - 1
            }
          : null
      );
      showToast(lang === 'tr' ? 'Barista kuponu onaylandı! Afiyet olsun ☕' : 'Barista coupon redeemed! Enjoy your coffee ☕');
      return true;
    } else {
      showToast(lang === 'tr' ? 'Bugünkü ücretsiz barista kahve kotanız doldu.' : 'Your free barista coffee quota for today has been reached.');
      return false;
    }
  };

  // Admin-only Partner View Switcher (requires active Firebase Auth Super Admin session)
  const loginAsOperator = (operatorEmail: string = 'yonetim@workinton.com') => {
    if (!firebaseUser || user?.role !== 'admin') {
      showToast('⚠️ İş ortağı paneline erişmek için Firebase hesabınızla giriş yapın.');
      navigateTo('is-ortakligi-portali');
      return;
    }

    const normalizedEmail = operatorEmail.trim().toLowerCase();
    const matchedAccount = partnerAccounts.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail
    );
    const matchedCompany = companies.find(
      (comp) =>
        comp.id === matchedAccount?.companyId ||
        comp.authorizedEmails.some((e) => e.toLowerCase() === normalizedEmail) ||
        normalizedEmail.includes(comp.name.toLowerCase().split(' ')[0])
    );

    const brandName = matchedAccount?.brandName || matchedCompany?.name || 'Workinton';

    setUser((prev) =>
      prev
        ? {
            ...prev,
            company: brandName
          }
        : prev
    );
    showToast(`🏢 Super Admin önizlemesi: ${brandName} şubeleri görüntüleniyor.`);
    navigateTo('partner');
  };

  /**
   * 3. TWO-WAY PERSISTENT CRUD METHODS EXPOSED VIA CONTEXT
   */
  const updateVenueData = async (
    venueId: string,
    updatedData: Partial<Venue>,
    modifiedBy?: string
  ): Promise<boolean> => {
    const actor = modifiedBy || user?.email || 'admin@listco.work';
    const timestamp = new Date().toISOString();

    // 1. Optimistic local state update
    setVenues((prevList) =>
      prevList.map((v) =>
        v.id === venueId
          ? {
              ...v,
              ...updatedData,
              features: updatedData.features ? { ...v.features, ...updatedData.features } : v.features,
              contactPerson: updatedData.contactPerson
                ? { ...(v.contactPerson || { name: '', title: '', phoneOrExtension: '' }), ...updatedData.contactPerson }
                : v.contactPerson,
              updatedAt: timestamp,
              lastModifiedBy: actor
            }
          : v
      )
    );

    // 2. Persist to Firestore `venues/{venueId}`
    const ok = await updateVenueInFirestore(venueId, updatedData, actor);
    if (ok) {
      showToast('✅ Şube verileri Firestore veritabanında kalıcı olarak güncellendi.');
    } else {
      showToast('⚠️ Arayüz güncellendi, Firestore bağlantısı kontrol ediliyor.');
    }
    return ok;
  };

  const addNewVenue = async (newVenue: Venue, modifiedBy?: string): Promise<boolean> => {
    const actor = modifiedBy || user?.email || 'admin@listco.work';
    const venueWithMeta: Venue = {
      ...newVenue,
      status: newVenue.status || 'active',
      updatedAt: new Date().toISOString(),
      lastModifiedBy: actor
    };

    // 1. Optimistic local state update (prepend without losing any existing venues)
    setVenues((prevList) => [venueWithMeta, ...prevList.filter((v) => v.id !== venueWithMeta.id)]);

    // 2. Persist to Firestore `venues/{venueId}`
    const ok = await addNewVenueToFirestore(venueWithMeta, actor);
    if (ok) {
      showToast(`✅ "${venueWithMeta.name}" şubesi Firestore veritabanına kalıcı olarak eklendi!`);
    }
    return ok;
  };

  const updateCompanyData = async (
    companyId: string,
    updatedData: Partial<OfficeCompany>
  ): Promise<boolean> => {
    setCompanies((prev) =>
      prev.map((c) => (c.id === companyId ? { ...c, ...updatedData, updatedAt: new Date().toISOString() } : c))
    );
    const ok = await updateCompanyInFirestore(companyId, updatedData);
    if (ok) {
      showToast('✅ Ofis firması ve sözleşme şartları Firestore veritabanında güncellendi.');
    }
    return ok;
  };

  const addNewCompany = async (newCompany: OfficeCompany): Promise<boolean> => {
    setCompanies((prev) => [newCompany, ...prev.filter((c) => c.id !== newCompany.id)]);
    const ok = await addNewCompanyToFirestore(newCompany);
    if (ok) {
      showToast(`✅ "${newCompany.name}" ana ofis firması Firestore'a eklendi.`);
    }
    return ok;
  };

  const updatePartnerAccount = async (
    accountId: string,
    updatedData: Partial<PartnerAccount>
  ): Promise<boolean> => {
    setPartnerAccounts((prev) =>
      prev.map((a) => (a.id === accountId ? { ...a, ...updatedData, updatedAt: new Date().toISOString() } : a))
    );
    const ok = await updatePartnerAccountInFirestore(accountId, updatedData);
    if (ok) {
      showToast('✅ Partner hesap yetkileri (RBAC) Firestore veritabanına kaydedildi.');
    }
    return ok;
  };

  const addPartnerAccount = async (newAccount: PartnerAccount): Promise<boolean> => {
    setPartnerAccounts((prev) => [newAccount, ...prev.filter((a) => a.id !== newAccount.id)]);
    const ok = await addPartnerAccountToFirestore(newAccount);
    if (ok) {
      showToast(`✅ "${newAccount.email}" partner yönetici hesabı oluşturuldu ve Firestore'a kaydedildi.`);
    }
    return ok;
  };

  const updateCorporateLead = async (
    leadId: string,
    updatedData: Partial<CorporateLead>
  ): Promise<boolean> => {
    setCorporateLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, ...updatedData } : l))
    );
    const ok = await updateCorporateLeadInFirestore(leadId, updatedData);
    if (ok) {
      showToast('✅ Kurumsal talep durumu Firestore veritabanında güncellendi.');
    }
    return ok;
  };

  const addCorporateLead = async (newLead: CorporateLead): Promise<boolean> => {
    setCorporateLeads((prev) => [newLead, ...prev.filter((l) => l.id !== newLead.id)]);
    const ok = await addCorporateLeadToFirestore(newLead);
    return ok;
  };

  const addLocalOrder = (newOrder: OrderRecord) => {
    setOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);
  };

  const approveOrder = async (
    order: OrderRecord,
    approvedBy: string = 'admin@listco.work'
  ): Promise<boolean> => {
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: 'approved', approvedBy } : o))
    );
    const res = await approveOrderAndActivatePlan(order, approvedBy);
    if (res.success) {
      showToast(
        res.activatedUserId
          ? `✅ Sipariş onaylandı (${order.referenceNo}) ve kullanıcının paketi otomatik aktifleştirildi!`
          : `✅ Sipariş onaylandı (${order.referenceNo}) ve Firestore'a kaydedildi.`
      );
      return true;
    }
    showToast(`⚠️ Sipariş onaylanırken hata oluştu: ${res.error || 'Yetki hatası'}`);
    return false;
  };

  const cancelOrder = async (
    orderId: string,
    cancelledBy: string = 'admin@listco.work'
  ): Promise<boolean> => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
    );
    const ok = await cancelOrderInFirestore(orderId, cancelledBy);
    if (ok) {
      showToast('Sipariş iptal edildi ve Firestore güncellendi.');
    }
    return ok;
  };

  // Geolocation & Distance Calculation Helpers
  const requestLocation = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        showToast(
          lang === 'tr'
            ? 'Tarayıcınız konum servisini desteklemiyor. Şehir listesinden seçim yapabilirsiniz.'
            : 'Geolocation is not supported by your browser. Please select from the city list.'
        );
        resolve(false);
        return;
      }

      setIsLocating(true);

      const onSuccess = (pos: GeolocationPosition) => {
        setIsLocating(false);
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        try {
          localStorage.setItem('listco_user_coords', JSON.stringify(coords));
        } catch (e) {}

        let nearestCity = 'İstanbul';
        let nearestVenueName = '';
        let minDistance = Infinity;

        venues.forEach((v) => {
          if (v.coordinates && v.coordinates.lat && v.coordinates.lng) {
            const R = 6371;
            const dLat = ((v.coordinates.lat - coords.lat) * Math.PI) / 180;
            const dLon = ((v.coordinates.lng - coords.lng) * Math.PI) / 180;
            const a =
              Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos((coords.lat * Math.PI) / 180) *
                Math.cos((v.coordinates.lat * Math.PI) / 180) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            const dist = R * c;
            if (dist < minDistance) {
              minDistance = dist;
              nearestCity = v.city;
              nearestVenueName = v.name;
            }
          }
        });

        setFilters((prev) => ({ ...prev, city: nearestCity, radiusExpanded: true }));
        const distStr = minDistance < 1 ? `${Math.round(minDistance * 1000)}m` : `${minDistance.toFixed(1)} km`;
        showToast(
          lang === 'tr'
            ? `📍 Konumunuz algılandı! En yakın şehir (${nearestCity}) ve şube (${nearestVenueName} - ${distStr}) otomatik seçildi.`
            : `📍 Location detected! Automatically matched nearest city (${nearestCity}) and venue (${nearestVenueName}).`
        );
        resolve(true);
      };

      const onError = (err: GeolocationPositionError) => {
        console.warn('Geolocation error code:', err.code, err.message);
        if (err.code === err.TIMEOUT || err.code === err.POSITION_UNAVAILABLE) {
          navigator.geolocation.getCurrentPosition(
            onSuccess,
            () => {
              setIsLocating(false);
              showToast(
                lang === 'tr'
                  ? 'Konum servisine erişilemedi. Tarayıcı izinlerinden konumu açabilir veya semt seçebilirsiniz.'
                  : 'Unable to access location. Please check browser permissions.'
              );
              resolve(false);
            },
            { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
          );
          return;
        }

        setIsLocating(false);
        showToast(
          lang === 'tr'
            ? 'Konum izni alınamadı. Şehir ve semt listesinden seçim yapabilirsiniz.'
            : 'Location permission was not granted. Please select a city.'
        );
        resolve(false);
      };

      navigator.geolocation.getCurrentPosition(onSuccess, onError, {
        enableHighAccuracy: false,
        timeout: 6000,
        maximumAge: 60000
      });
    });
  };

  const setUserLocationManual = (coords: { lat: number; lng: number }, label?: string) => {
    setUserLocation(coords);
    try {
      localStorage.setItem('listco_user_coords', JSON.stringify(coords));
    } catch (e) {}
    setFilters((prev) => ({ ...prev, city: 'Tümü' }));
    showToast(`📍 Konum ${label || 'seçili bölgeye'} göre ayarlandı! En yakın mekanlar listelendi.`);
  };

  const clearLocation = () => {
    setUserLocation(null);
    try {
      localStorage.removeItem('listco_user_coords');
    } catch (e) {}
    showToast(lang === 'tr' ? 'Konum filtrelemesi kaldırıldı.' : 'Location filter cleared.');
  };

  const formatDistance = (km: number): string => {
    if (km < 1) {
      const meters = Math.round(km * 1000);
      return `${meters}m`;
    }
    return `${km.toFixed(1)} km`;
  };

  // Filtered venues calculation
  const baseFilteredVenues = venues.filter((venue) => {
    if (venue.status === 'closed') return false;

    if (
      !filters.radiusExpanded &&
      !userLocation &&
      filters.city &&
      filters.city !== 'Tümü' &&
      filters.city !== 'All' &&
      filters.city !== 'Tüm Türkiye'
    ) {
      if (venue.city.toLowerCase() !== filters.city.toLowerCase()) {
        return false;
      }
    }
    if (filters.query.trim()) {
      const q = filters.query.toLowerCase();
      const matchName = venue.name.toLowerCase().includes(q);
      const matchDistrict = venue.district.toLowerCase().includes(q);
      const matchLocation = (venue.shortLocation || '').toLowerCase().includes(q);
      const matchAddress = (venue.address || '').toLowerCase().includes(q);
      const matchPerks = venue.perks.some((p) => p.toLowerCase().includes(q));
      if (!matchName && !matchDistrict && !matchLocation && !matchAddress && !matchPerks) return false;
    }
    // Filter by workspace category
    if (filters.workspaceType && filters.workspaceType !== 'all') {
      if (filters.workspaceType === 'pass') {
        const supportsPass =
          venue.supportedModels?.includes('listco_pass') || venue.instantTurnstileAccess;
        if (!supportsPass) return false;
      }
      if (filters.workspaceType === 'meeting') {
        const hasMeeting =
          venue.supportedModels?.includes('meeting_room') ||
          venue.subUnits.some((u) => u.type === 'meeting') ||
          (venue.hourlyMeetingPrice && venue.hourlyMeetingPrice > 0);
        if (!hasMeeting) return false;
      }
      if (filters.workspaceType === 'ready_office') {
        const hasOffice =
          venue.supportedModels?.includes('private_office') ||
          venue.subUnits.some((u) => u.type === 'private');
        if (!hasOffice) return false;
      }
      if (filters.workspaceType === 'virtual_office') {
        const hasVirtual =
          venue.supportedModels?.includes('virtual_office') || venue.verifiedPartner;
        if (!hasVirtual) return false;
      }
    }
    // Filter by team capacity (for meeting rooms or ready offices)
    if (filters.teamSize && filters.teamSize !== 'all') {
      if (filters.teamSize === '1-4') {
        const matches = venue.subUnits.some((u) => u.capacity >= 1 && u.capacity <= 4);
        if (!matches) return false;
      } else if (filters.teamSize === '5-10') {
        const matches = venue.subUnits.some((u) => u.capacity >= 5 && u.capacity <= 10);
        if (!matches) return false;
      } else if (filters.teamSize === '10-25') {
        const matches = venue.subUnits.some((u) => u.capacity >= 10 && u.capacity <= 25);
        if (!matches) return false;
      } else if (filters.teamSize === '25+') {
        const matches = venue.subUnits.some((u) => u.capacity >= 25);
        if (!matches) return false;
      }
    }
    if (filters.instantPassOnly && !venue.instantTurnstileAccess) {
      return false;
    }
    if (filters.passTier && filters.passTier !== 'all') {
      const venueTier = resolveVenuePassTier(venue);
      if (filters.passTier === 'standart' && venueTier !== 'standart') return false;
      if (filters.passTier === 'plus' && venueTier !== 'plus') return false;
      if (filters.passTier === 'pro' && venueTier !== 'pro') return false;
    }
    if (filters.baristaCoffee && !venue.features.baristaCoffee) return false;
    if (filters.highSpeedFiber && !venue.features.highSpeedFiber) return false;
    if (filters.quietBooths && !venue.features.quietBooths) return false;
    if (filters.parking && !venue.features.parking) return false;
    if (filters.premiumLounge && !venue.features.lounge) return false;

    return true;
  });

  // Calculate distance for all matching venues when location is active
  const venuesWithDistances: Venue[] = baseFilteredVenues.map((v) => {
    if (userLocation && v.coordinates && v.coordinates.lat && v.coordinates.lng) {
      const R = 6371;
      const dLat = ((v.coordinates.lat - userLocation.lat) * Math.PI) / 180;
      const dLon = ((v.coordinates.lng - userLocation.lng) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((userLocation.lat * Math.PI) / 180) *
          Math.cos((v.coordinates.lat * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const dist = R * c;
      return { ...v, distanceKm: dist };
    }
    return { ...v, distanceKm: undefined };
  });

  // Sort by nearest distance if userLocation is active
  const filteredVenues = userLocation
    ? [...venuesWithDistances].sort((a, b) => (a.distanceKm ?? 999999) - (b.distanceKm ?? 999999))
    : venuesWithDistances;

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        activeGuideSlug,
        navigateTo,
        venues,
        companies,
        partnerAccounts,
        corporateLeads,
        orders,
        selectedVenue,
        setSelectedVenueId,
        user,
        setUser,
        firebaseUser,
        signOutUser,
        lang,
        setLang,
        t,
        currency,
        setCurrency,
        formatPrice,
        convertPrice,
        userLocation,
        isLocating,
        requestLocation,
        setUserLocationManual,
        clearLocation,
        formatDistance,
        filters,
        setFilters,
        resetFilters,
        filteredVenues,
        b2bSeats,
        setB2bSeats,
        selectedPlanTier,
        setSelectedPlanTier,
        isAnnualBilling,
        setIsAnnualBilling,
        passTimerSeconds,
        resetPassTimer,
        passPin,
        passTokenId,
        passExpiresAt,
        qrPayload,
        activePassToken,
        isGeneratingPass,
        refreshPassToken,
        qrTimestamp,
        generateNewPassPin,
        checkedInVenue,
        checkedInSince,
        activeCheckInId,
        sessionElapsedText,
        checkInToVenue,
        checkOutVenue,
        useCoffeeCredit,
        monthlyLoungePasses,
        remainingLoungeCount,
        issueAirportLoungePass,
        activeVenueCheckIns,
        checkInMemberByPartner,
        checkOutMemberByPartner,
        mobileMenuOpen,
        setMobileMenuOpen,
        savedVenueIds,
        toggleSaveVenue,
        isVenueSaved,
        toastMessage,
        showToast,
        seedDatabase,
        updateVenueData,
        addNewVenue,
        updateCompanyData,
        addNewCompany,
        updatePartnerAccount,
        addPartnerAccount,
        updateCorporateLead,
        addCorporateLead,
        addLocalOrder,
        approveOrder,
        cancelOrder,
        loginAsOperator
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
