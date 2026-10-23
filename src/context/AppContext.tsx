import React, { createContext, useContext, useState, useEffect } from 'react';
import { Venue, UserProfile, FilterState, PassTier } from '../types';
import { MOCK_VENUES, CURRENT_USER } from '../data/mockData';
import {
  seedInitialVenuesIfEmpty,
  recordCheckIn,
  syncUserProfile,
  auth,
  onAuthStateChanged,
  signOut,
  FirebaseUser,
  getUserProfileFromFirestore
} from '../services/firebase';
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
  | 'partner';

interface AppContextType {
  currentScreen: ScreenName;
  navigateTo: (screen: ScreenName, venueId?: string) => void;
  selectedVenue: Venue;
  setSelectedVenueId: (id: string) => void;
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  firebaseUser: FirebaseUser | null;
  signOutUser: () => Promise<void>;
  // Language & i18n
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: keyof (typeof translations)['tr']) => string;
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
  generateNewPassPin: () => void;
  checkedInVenue: Venue | null;
  checkedInSince: Date | null;
  sessionElapsedText: string;
  checkInToVenue: (venue: Venue) => void;
  checkOutVenue: () => void;
  useCoffeeCredit: () => boolean;
  // Mobile UI state
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  savedVenueIds: string[];
  toggleSaveVenue: (id: string) => void;
  isVenueSaved: (id: string) => boolean;
  // Notification toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const initialFilters: FilterState = {
  city: 'İstanbul',
  query: '',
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

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentScreen, setCurrentScreen] = useState<ScreenName>('home');
  const [selectedVenueId, setSelectedVenueIdState] = useState<string>(MOCK_VENUES[0].id);
  const [user, setUser] = useState<UserProfile>(CURRENT_USER);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [b2bSeats, setB2bSeats] = useState<number>(12);
  const [selectedPlanTier, setSelectedPlanTier] = useState<PassTier>('standard');
  const [isAnnualBilling, setIsAnnualBilling] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [savedVenueIds, setSavedVenueIds] = useState<string[]>([MOCK_VENUES[0].id]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  // Digital Pass & Turnstile
  const [passTimerSeconds, setPassTimerSeconds] = useState<number>(298); // ~5 min
  const [passPin, setPassPin] = useState<string>('842-915');
  const [checkedInVenue, setCheckedInVenue] = useState<Venue | null>(null);
  const [checkedInSince, setCheckedInSince] = useState<Date | null>(null);
  const [sessionElapsedText, setSessionElapsedText] = useState<string>('00:00');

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

  const signOutUser = async () => {
    try {
      await signOut(auth);
      setFirebaseUser(null);
      showToast(lang === 'tr' ? 'Oturum kapatıldı.' : 'Signed out successfully.');
      navigateTo('home');
    } catch (err) {
      console.warn('Sign out error:', err);
    }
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
          // auto refresh with new PIN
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
    setPassTimerSeconds(300);
  };

  const resetPassTimer = () => {
    generateNewPassPin();
    showToast(lang === 'tr' ? 'Dijital turnike QR ve 6 haneli PIN güvenlik kodu yenilendi!' : 'Digital turnstile QR and 6-digit PIN refreshed!');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3800);
  };

  const navigateTo = (screen: ScreenName, venueId?: string) => {
    if (venueId) {
      setSelectedVenueIdState(venueId);
    }
    setCurrentScreen(screen);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setSelectedVenueId = (id: string) => {
    setSelectedVenueIdState(id);
  };

  const resetFilters = () => {
    setFilters(initialFilters);
    showToast('Tüm arama ve mekan filtreleri sıfırlandı.');
  };

  // Seed initial venues into Firestore on mount
  useEffect(() => {
    seedInitialVenuesIfEmpty();
  }, []);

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

  const checkInToVenue = (venue: Venue) => {
    setCheckedInVenue(venue);
    setCheckedInSince(new Date());
    // Persist live turnstile check-in into Firestore collection
    recordCheckIn({
      userId: user.id,
      userName: user.name,
      venueId: venue.id,
      venueName: venue.name,
      pinCode: passPin,
      status: 'active'
    });
    showToast(lang === 'tr' ? `Turnike onaylandı! ${venue.name} şubesine giriş yaptınız. İyi çalışmalar! 🚀` : `Turnstile approved! Checked in to ${venue.name}. Have a great work session! 🚀`);
  };

  const checkOutVenue = () => {
    const name = checkedInVenue?.name;
    if (checkedInVenue) {
      recordCheckIn({
        userId: user.id,
        userName: user.name,
        venueId: checkedInVenue.id,
        venueName: checkedInVenue.name,
        pinCode: passPin,
        status: 'completed'
      });
    }
    setCheckedInVenue(null);
    setCheckedInSince(null);
    showToast(lang === 'tr' ? `${name || 'Mekandan'} çıkış yapıldı. Günlük pass geçmişinize kaydedildi.` : `Checked out of ${name || 'venue'}. Saved to your daily pass history.`);
  };

  const useCoffeeCredit = (): boolean => {
    if (user.coffeeQuotaToday > 0) {
      setUser((prev) => ({
        ...prev,
        coffeeQuotaToday: prev.coffeeQuotaToday - 1
      }));
      showToast(lang === 'tr' ? 'Barista kuponu onaylandı! Afiyet olsun ☕' : 'Barista coupon redeemed! Enjoy your coffee ☕');
      return true;
    } else {
      showToast(lang === 'tr' ? 'Bugünkü ücretsiz barista kahve kotanız doldu.' : 'Your free barista coffee quota for today has been reached.');
      return false;
    }
  };

  // Filtered venues calculation
  const filteredVenues = MOCK_VENUES.filter((venue) => {
    // If radius expanded simulated, relax city check or return all
    if (!filters.radiusExpanded && filters.city && filters.city !== 'Tümü' && filters.city !== 'All') {
      if (venue.city.toLowerCase() !== filters.city.toLowerCase()) {
        return false;
      }
    }
    if (filters.query.trim()) {
      const q = filters.query.toLowerCase();
      const matchName = venue.name.toLowerCase().includes(q);
      const matchDistrict = venue.district.toLowerCase().includes(q);
      const matchPerks = venue.perks.some((p) => p.toLowerCase().includes(q));
      if (!matchName && !matchDistrict && !matchPerks) return false;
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

  const selectedVenue =
    MOCK_VENUES.find((v) => v.id === selectedVenueId) || MOCK_VENUES[0];

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        navigateTo,
        selectedVenue,
        setSelectedVenueId,
        user,
        setUser,
        firebaseUser,
        signOutUser,
        lang,
        setLang,
        t,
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
        generateNewPassPin,
        checkedInVenue,
        checkedInSince,
        sessionElapsedText,
        checkInToVenue,
        checkOutVenue,
        useCoffeeCredit,
        mobileMenuOpen,
        setMobileMenuOpen,
        savedVenueIds,
        toggleSaveVenue,
        isVenueSaved,
        toastMessage,
        showToast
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
