import React, { createContext, useContext, useState, useEffect } from 'react';
import { Venue, UserProfile, FilterState, PassTier, Currency, ActiveVenueCheckIn } from '../types';
import { MOCK_VENUES, CURRENT_USER } from '../data/mockData';
import {
  seedAllTurkeyVenues,
  seedInitialVenuesIfEmpty,
  createCheckIn,
  completeCheckIn,
  listenToVenues,
  syncUserProfile,
  updateVenueInFirestore,
  auth,
  onAuthStateChanged,
  signOut,
  FirebaseUser,
  getUserProfileFromFirestore
} from '../services/firebase';
import {
  initGmailAuth,
  gmailSignIn,
  getGmailAccessToken,
  gmailSignOut,
  fetchUserGmailMessages,
  sendGmailNotification,
  GmailMessageItem
} from '../services/gmailService';
import { User as FirebaseUserType } from 'firebase/auth';
import { Language, translations } from '../i18n/translations';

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
  | 'gmail-center'
  | 'admin-crm'
  | 'is-ortakligi-portali';

interface AppContextType {
  currentScreen: ScreenName;
  navigateTo: (screen: ScreenName, venueId?: string) => void;
  venues: Venue[];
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
  // Digital Pass state
  passTimerSeconds: number;
  resetPassTimer: () => void;
  passPin: string;
  qrTimestamp: number;
  generateNewPassPin: () => void;
  checkedInVenue: Venue | null;
  checkedInSince: Date | null;
  activeCheckInId: string | null;
  sessionElapsedText: string;
  checkInToVenue: (venue: Venue) => void;
  checkOutVenue: () => void;
  useCoffeeCredit: () => boolean;
  // Reception & Partner Desk Check-in (Multinet/Edenred model)
  activeVenueCheckIns: ActiveVenueCheckIn[];
  checkInMemberByPartner: (venueId: string, member: { name: string; company?: string; planTier: string; avatarUrl?: string; deskNumber?: string }) => void;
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
  // Admin & Database Seeder & Operator actions
  seedDatabase: (force?: boolean) => Promise<void>;
  updateVenueData: (venueId: string, updatedData: Partial<Venue>) => Promise<boolean>;
  loginAsOperator: (operatorEmail?: string) => void;
  // Gmail & Notification Center
  gmailUser: FirebaseUserType | null;
  gmailAccessToken: string | null;
  isGmailAuthenticated: boolean;
  gmailMessages: GmailMessageItem[];
  isGmailLoading: boolean;
  loginToGmail: () => Promise<void>;
  logoutFromGmail: () => Promise<void>;
  loadGmailInbox: () => Promise<void>;
  sendAutomatedEmail: (to: string, subject: string, body: string) => Promise<boolean>;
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

const INITIAL_ACTIVE_CHECKINS: ActiveVenueCheckIn[] = [
  {
    id: 'chk_init_1',
    userId: 'user_emre',
    userName: 'Emre Yılmaz',
    userCompany: 'Trendyol A.Ş.',
    userAvatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    venueId: 'venue_workinton_levent_199',
    venueName: 'Workinton Levent 199',
    planTier: 'Premium Pass',
    deskNumber: 'Hot-Desk #14',
    checkInTime: new Date(Date.now() - 2 * 3600 * 1000 - 18 * 60 * 1000).toISOString(),
    checkInTimestamp: Date.now() - 2 * 3600 * 1000 - 18 * 60 * 1000
  },
  {
    id: 'chk_init_2',
    userId: 'user_zeynep',
    userName: 'Zeynep Aktaş',
    userCompany: 'Getir',
    userAvatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
    venueId: 'venue_workinton_levent_199',
    venueName: 'Workinton Levent 199',
    planTier: 'Standart Listco Pass',
    deskNumber: 'Hot-Desk #08',
    checkInTime: new Date(Date.now() - 1 * 3600 * 1000 - 45 * 60 * 1000).toISOString(),
    checkInTimestamp: Date.now() - 1 * 3600 * 1000 - 45 * 60 * 1000
  },
  {
    id: 'chk_init_3',
    userId: 'user_selin',
    userName: 'Selin Demir',
    userCompany: 'Studio Mono (Freelance)',
    userAvatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    venueId: 'venue_workinton_levent_199',
    venueName: 'Workinton Levent 199',
    planTier: 'Flexi Pass',
    deskNumber: 'Sessiz Bölge #03',
    checkInTime: new Date(Date.now() - 48 * 60 * 1000).toISOString(),
    checkInTimestamp: Date.now() - 48 * 60 * 1000
  },
  {
    id: 'chk_init_4',
    userId: 'user_murat',
    userName: 'Murat Can',
    userCompany: 'Peak Games',
    userAvatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    venueId: 'venue_kolektif_levent',
    venueName: 'Kolektif House Levent',
    planTier: 'Nomad Weekly Pass',
    deskNumber: 'Hot-Desk #21',
    checkInTime: new Date(Date.now() - 34 * 60 * 1000).toISOString(),
    checkInTimestamp: Date.now() - 34 * 60 * 1000
  }
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentScreen, setCurrentScreen] = useState<ScreenName>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (window.location.hostname.includes('yonetim') || path.startsWith('/yonetim')) return 'admin-crm';
      if (path.startsWith('/kesfet')) return 'discovery';
      if (path.startsWith('/listco-pass-paketler')) return 'pricing';
      if (path.startsWith('/kurumsal-b2b-ofis')) return 'checkout';
      if (path.startsWith('/is-ortakligi-portali')) return 'is-ortakligi-portali';
      if (path.startsWith('/mekanini-listele')) return 'onboarding';
      if (path.startsWith('/mekan/')) return 'detail';
      if (path.startsWith('/pass')) return 'pass';
      if (path.startsWith('/dashboard')) return 'dashboard';
      if (path.startsWith('/partner')) return 'partner';
      if (path.startsWith('/gmail-center')) return 'gmail-center';
    }
    return 'home';
  });
  const [venues, setVenues] = useState<Venue[]>(MOCK_VENUES);
  const [selectedVenueId, setSelectedVenueIdState] = useState<string>(MOCK_VENUES[0].id);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [b2bSeats, setB2bSeats] = useState<number>(12);
  const [selectedPlanTier, setSelectedPlanTier] = useState<PassTier>('standard');
  const [isAnnualBilling, setIsAnnualBilling] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [savedVenueIds, setSavedVenueIds] = useState<string[]>([MOCK_VENUES[0].id]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Gmail & Notification Center state
  const [gmailUser, setGmailUser] = useState<FirebaseUserType | null>(null);
  const [gmailAccessToken, setGmailAccessToken] = useState<string | null>(null);
  const [isGmailAuthenticated, setIsGmailAuthenticated] = useState(false);
  const [gmailMessages, setGmailMessages] = useState<GmailMessageItem[]>([]);
  const [isGmailLoading, setIsGmailLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = initGmailAuth(
      (user, token) => {
        setGmailUser(user);
        setGmailAccessToken(token);
        setIsGmailAuthenticated(true);
      },
      () => {
        setGmailUser(null);
        setGmailAccessToken(null);
        setIsGmailAuthenticated(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const loginToGmail = async () => {
    const res = await gmailSignIn();
    if (res) {
      setGmailUser(res.user);
      setGmailAccessToken(res.accessToken);
      setIsGmailAuthenticated(true);
      await loadGmailInbox();
    }
  };

  const logoutFromGmail = async () => {
    await gmailSignOut();
    setGmailUser(null);
    setGmailAccessToken(null);
    setIsGmailAuthenticated(false);
    setGmailMessages([]);
    showToast('Gmail oturumu kapatıldı.');
  };

  const loadGmailInbox = async () => {
    const token = gmailAccessToken || (await getGmailAccessToken());
    if (!token) return;
    setIsGmailLoading(true);
    try {
      const msgs = await fetchUserGmailMessages(token, 15);
      setGmailMessages(msgs);
    } catch (err: any) {
      showToast(`Mailler yüklenemedi: ${err.message}`);
    } finally {
      setIsGmailLoading(false);
    }
  };

  const sendAutomatedEmail = async (to: string, subject: string, body: string): Promise<boolean> => {
    const token = gmailAccessToken || (await getGmailAccessToken());
    if (!token) {
      throw new Error('Gmail yetki token bulunamadı. Lütfen giriş yapın.');
    }
    return await sendGmailNotification(token, to, subject, body);
  };

  // Active Reception & Partner in-house check-ins
  const [activeVenueCheckIns, setActiveVenueCheckIns] = useState<ActiveVenueCheckIn[]>(() => {
    try {
      const saved = localStorage.getItem('listco_venue_checkins');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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
      navigator.permissions.query({ name: 'geolocation' as PermissionName }).then((res) => {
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
      }).catch(() => {});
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
      if (amountInTRY === 3850) return 115;
      if (amountInTRY === 1250) return 39;
      if (amountInTRY === 1650) return 49;
      if (amountInTRY === 6200) return 185;
      return Math.max(1, Math.round(amountInTRY / 33.5));
    }
    if (currency === 'EUR') {
      if (amountInTRY === 3850) return 105;
      if (amountInTRY === 1250) return 35;
      if (amountInTRY === 1650) return 45;
      if (amountInTRY === 6200) return 170;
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

  // Digital Pass & Turnstile State
  const [passTimerSeconds, setPassTimerSeconds] = useState<number>(300); // 5 min
  const [passPin, setPassPin] = useState<string>('842-915');
  const [qrTimestamp, setQrTimestamp] = useState<number>(() => Date.now());
  const [checkedInVenue, setCheckedInVenue] = useState<Venue | null>(null);
  const [checkedInSince, setCheckedInSince] = useState<Date | null>(null);
  const [activeCheckInId, setActiveCheckInId] = useState<string | null>(null);
  const [sessionElapsedText, setSessionElapsedText] = useState<string>('00:00');

  // Restore active check-in session from localStorage if present
  useEffect(() => {
    try {
      const saved = localStorage.getItem('listco_active_checkin');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.venue) {
          setCheckedInVenue(parsed.venue);
          setActiveCheckInId(parsed.checkInId || null);
          if (parsed.since) {
            setCheckedInSince(new Date(parsed.since));
          }
        }
      }
    } catch (e) {
      console.warn('Session restore error:', e);
    }
  }, []);

  // Firebase Auth State Listener to maintain persistent session across reloads
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        // Load custom profile from Firestore if it exists
        const remoteProfile = await getUserProfileFromFirestore(fbUser.uid);
        if (remoteProfile) {
          setUser(remoteProfile);
        } else {
          // If fresh user, create base profile in Firestore
          const newProfile: UserProfile = {
            id: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Üye',
            email: fbUser.email || '',
            company: 'Bağımsız Üye',
            role: 'member',
            membershipTier: 'premium',
            membershipStatus: 'active',
            dailyPassRemaining: 15,
            totalDailyQuota: 30,
            coffeeQuotaToday: 2,
            communityPoints: 500,
            avatarUrl: fbUser.photoURL || CURRENT_USER.avatarUrl
          };
          setUser(newProfile);
          await syncUserProfile(newProfile);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Seed Turkey coworking spaces & Luma events into Firestore on mount and subscribe to live venues
  useEffect(() => {
    seedAllTurkeyVenues(false);
    const unsubscribeVenues = listenToVenues((remoteVenues) => {
      if (remoteVenues && remoteVenues.length > 0) {
        setVenues(remoteVenues);
      }
    });
    return () => unsubscribeVenues();
  }, []);

  const seedDatabase = async (force: boolean = false) => {
    showToast(
      lang === 'tr'
        ? 'Türkiye geneli coworking mekanları ve Luma etkinlikleri senkronize ediliyor...'
        : 'Syncing Turkey coworking venues & Luma events to Firestore...'
    );
    const res = await seedAllTurkeyVenues(force);
    if (res.success) {
      showToast(
        lang === 'tr'
          ? `✅ Başarılı! ${res.count > 0 ? res.count + ' mekan' : 'Tüm mekanlar'} Firestore'a yüklendi.`
          : `✅ Success! ${res.count > 0 ? res.count + ' venues' : 'All venues'} loaded to Firestore.`
      );
    } else {
      showToast(
        lang === 'tr'
          ? `⚠️ Tohumlama hatası: ${res.error}`
          : `⚠️ Seeding error: ${res.error}`
      );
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
    } catch (e) {}
    showToast(lang === 'tr' ? 'Oturum kapatıldı. Misafir moduna geçildi.' : 'Signed out. You are now in guest mode.');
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

  // Auto decrement countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setPassTimerSeconds((prev) => {
        if (prev <= 1) {
          // auto refresh with new PIN & QR timestamp
          generateNewPassPin();
          return 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const generateNewPassPin = () => {
    const p1 = Math.floor(100 + Math.random() * 900);
    const p2 = Math.floor(100 + Math.random() * 900);
    setPassPin(`${p1}-${p2}`);
    setQrTimestamp(Date.now());
    setPassTimerSeconds(300);
  };

  const resetPassTimer = () => {
    generateNewPassPin();
    showToast(
      lang === 'tr'
        ? 'Dijital turnike QR ve 6 haneli PIN güvenlik kodu yenilendi!'
        : 'Digital turnstile QR and 6-digit PIN refreshed!'
    );
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3800);
  };

  // Setup popstate listener for clean URL navigation
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/' || path === '') setCurrentScreen('home');
      else if (path.startsWith('/kesfet')) setCurrentScreen('discovery');
      else if (path.startsWith('/listco-pass-paketler')) setCurrentScreen('pricing');
      else if (path.startsWith('/kurumsal-b2b-ofis')) setCurrentScreen('checkout');
      else if (path.startsWith('/is-ortakligi-portali')) setCurrentScreen('is-ortakligi-portali');
      else if (path.startsWith('/mekanini-listele')) setCurrentScreen('onboarding');
      else if (path.startsWith('/mekan/')) setCurrentScreen('detail');
      else if (path.startsWith('/yonetim')) setCurrentScreen('admin-crm');
      else if (path.startsWith('/pass')) setCurrentScreen('pass');
      else if (path.startsWith('/dashboard')) setCurrentScreen('dashboard');
      else if (path.startsWith('/partner')) setCurrentScreen('partner');
      else if (path.startsWith('/gmail-center')) setCurrentScreen('gmail-center');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (screen: ScreenName, venueId?: string) => {
    if (venueId) {
      setSelectedVenueIdState(venueId);
    }
    setCurrentScreen(screen);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (typeof window !== 'undefined') {
      let path = '/';
      if (screen === 'home') path = '/';
      else if (screen === 'discovery') path = '/kesfet';
      else if (screen === 'pricing') path = '/listco-pass-paketler';
      else if (screen === 'checkout') path = '/kurumsal-b2b-ofis';
      else if (screen === 'is-ortakligi-portali') path = '/is-ortakligi-portali';
      else if (screen === 'onboarding') path = '/mekanini-listele';
      else if (screen === 'detail') {
        const targetVenue = venues.find((v) => v.id === venueId) || selectedVenue;
        const slug = targetVenue ? targetVenue.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'venue';
        path = `/mekan/${slug}`;
      }
      else if (screen === 'admin-crm') path = '/yonetim';
      else if (screen === 'pass') path = '/pass';
      else if (screen === 'dashboard') path = '/dashboard';
      else if (screen === 'partner') path = '/partner';
      else if (screen === 'gmail-center') path = '/gmail-center';
      else path = `/${screen}`;

      window.history.pushState({ screen, venueId }, '', path);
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

  // Live Check-in & Capacity Synchronization
  const checkInToVenue = async (venue: Venue) => {
    if (!user) {
      showToast(lang === 'tr' ? 'Turnikeden geçiş yapabilmek için lütfen giriş yapın.' : 'Please sign in to access turnstile.');
      navigateTo('auth');
      return;
    }
    const now = new Date();
    setCheckedInVenue(venue);
    setCheckedInSince(now);

    // 1. Local optimistic user daily pass decrement
    setUser((prev) =>
      prev
        ? {
            ...prev,
            dailyPassRemaining: Math.max(0, prev.dailyPassRemaining - 1)
          }
        : null
    );

    // 2. Local optimistic venue capacity decrement
    setVenues((prevList) =>
      prevList.map((v) =>
        v.id === venue.id
          ? { ...v, availableHotDesks: Math.max(0, v.availableHotDesks - 1) }
          : v
      )
    );

    // 3. Persist live turnstile check-in into Firestore and decrement in Firestore
    const newCheckInId = await createCheckIn({
      userId: user.id,
      userName: user.name,
      venueId: venue.id,
      venueName: venue.name,
      pinCode: passPin
    });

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

    // 4. Add to active in-house members list for reception portal
    const inHouseRecord: ActiveVenueCheckIn = {
      id: newCheckInId || 'chk_' + Date.now(),
      userId: user.id,
      userName: user.name,
      userCompany: user.company || 'Bireysel Listco Üyesi',
      userAvatarUrl: user.avatarUrl,
      venueId: venue.id,
      venueName: venue.name,
      planTier:
        user.membershipTier === 'premium'
          ? 'Premium All-Access Pass'
          : user.membershipTier === 'standard'
          ? 'Standart Listco Pass'
          : 'Flexi Pass',
      deskNumber: `Hot-Desk #${Math.floor(Math.random() * 25 + 1)}`,
      checkInTime: now.toISOString(),
      checkInTimestamp: now.getTime()
    };
    setActiveVenueCheckIns((prev) => [inHouseRecord, ...prev.filter((c) => c.userId !== user.id)]);

    showToast(
      lang === 'tr'
        ? `Danışma QR onaylandı! ${venue.name} şubesine giriş yaptınız. İyi çalışmalar! 🚀`
        : `QR approved! Checked in to ${venue.name}. Have a great work session! 🚀`
    );
  };

  // Live Check-out: mark completed in Firestore & release desk
  const checkOutVenue = async () => {
    const venueToExit = checkedInVenue;
    const checkInIdToClose = activeCheckInId;

    if (venueToExit) {
      // 1. Local optimistic venue capacity increment
      setVenues((prevList) =>
        prevList.map((v) =>
          v.id === venueToExit.id
            ? { ...v, availableHotDesks: v.availableHotDesks + 1 }
            : v
        )
      );

      // 2. Complete check-in in Firestore and increment venue capacity
      await completeCheckIn(checkInIdToClose, venueToExit.id);
    }

    if (user) {
      setActiveVenueCheckIns((prev) => prev.filter((c) => c.userId !== user.id));
    }

    setCheckedInVenue(null);
    setCheckedInSince(null);
    setActiveCheckInId(null);
    try {
      localStorage.removeItem('listco_active_checkin');
    } catch (e) {}

    showToast(
      lang === 'tr'
        ? `${venueToExit?.name || 'Mekandan'} çıkış yapıldı. Günlük pass geçmişinize kaydedildi.`
        : `Checked out of ${venueToExit?.name || 'venue'}. Saved to your daily pass history.`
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

  // Dynamic Workspace Operator Login (e.g. yonetim@workinton.com)
  const loginAsOperator = (operatorEmail: string = 'yonetim@workinton.com') => {
    const isWorkinton = operatorEmail.toLowerCase().includes('workinton');
    const operatorProfile: UserProfile = {
      id: 'usr_operator_' + Date.now(),
      name: isWorkinton ? 'Workinton Şube Yönetimi' : 'Mekan Yöneticisi',
      email: operatorEmail,
      company: isWorkinton ? 'Workinton' : 'Ortak Çalışma A.Ş.',
      role: 'partner',
      membershipTier: 'premium',
      membershipStatus: 'active',
      dailyPassRemaining: 999,
      totalDailyQuota: 999,
      coffeeQuotaToday: 99,
      communityPoints: 5000,
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
    };
    setUser(operatorProfile);
    syncUserProfile(operatorProfile);
    showToast(`🏢 ${operatorProfile.company} yetkili profili ile giriş yapıldı (${operatorEmail}).`);
    navigateTo('partner');
  };

  // Dynamic Venue Update: Syncs local state AND Firestore
  const updateVenueData = async (venueId: string, updatedData: Partial<Venue>): Promise<boolean> => {
    // 1. Optimistic local state update
    setVenues((prevList) =>
      prevList.map((v) => (v.id === venueId ? { ...v, ...updatedData } : v))
    );

    // 2. Persist to Firestore
    const ok = await updateVenueInFirestore(venueId, updatedData);
    if (ok) {
      showToast('✅ Şube verileri hem arayüzde hem Firestore veritabanında güncellendi.');
    } else {
      showToast('⚠️ Arayüz güncellendi, Firestore bağlantısı kontrol ediliyor.');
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

        // Find nearest venue to automatically match user's city/location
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
        // If high accuracy or initial request timed out, try once with low accuracy (IP/wifi network)
        if (err.code === err.TIMEOUT || err.code === err.POSITION_UNAVAILABLE) {
          navigator.geolocation.getCurrentPosition(
            onSuccess,
            (fallbackErr) => {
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

      // Call standard geolocation with low accuracy first to prevent 9-second timeout on PCs/laptops
      navigator.geolocation.getCurrentPosition(
        onSuccess,
        onError,
        { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 }
      );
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
    if (!filters.radiusExpanded && !userLocation && filters.city && filters.city !== 'Tümü' && filters.city !== 'All' && filters.city !== 'Tüm Türkiye') {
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
      if (filters.workspaceType === 'pass' && !venue.instantTurnstileAccess) {
        return false;
      }
      if (filters.workspaceType === 'meeting') {
        const hasMeeting = venue.subUnits.some((u) => u.type === 'meeting') || (venue.hourlyMeetingPrice && venue.hourlyMeetingPrice > 0);
        if (!hasMeeting) return false;
      }
      if (filters.workspaceType === 'ready_office') {
        const hasOffice = venue.subUnits.some((u) => u.type === 'private');
        if (!hasOffice) return false;
      }
      if (filters.workspaceType === 'virtual_office') {
        if (!venue.verifiedPartner) return false;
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
      if (filters.passTier === 'starter' && venue.passTierRequired !== 'starter') return false;
      if (filters.passTier === 'standard' && venue.passTierRequired === 'premium') return false;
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
      const R = 6371; // km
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

  const selectedVenue =
    venues.find((v) => v.id === selectedVenueId) || venues[0];

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        navigateTo,
        venues,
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
        qrTimestamp,
        generateNewPassPin,
        checkedInVenue,
        checkedInSince,
        activeCheckInId,
        sessionElapsedText,
        checkInToVenue,
        checkOutVenue,
        useCoffeeCredit,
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
        loginAsOperator,
        gmailUser,
        gmailAccessToken,
        isGmailAuthenticated,
        gmailMessages,
        isGmailLoading,
        loginToGmail,
        logoutFromGmail,
        loadGmailInbox,
        sendAutomatedEmail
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
