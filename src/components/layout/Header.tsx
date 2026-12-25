import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  X,
  QrCode,
  Building2,
  Search,
  User,
  LogOut,
  Globe,
  LogIn,
  LayoutGrid,
  DoorOpen,
  Share2,
  ChevronRight,
  Check,
  UserPlus,
  Briefcase,
  Bell
} from 'lucide-react';
import { useApp, ScreenName } from '../../context/AppContext';
import { WorkspaceCategory } from '../../types';
import { getPassTierLabel } from '../../utils/tierUtils';
import {
  enableWebPushNotifications,
  getWebPushStatus
} from '../../services/analyticsAndPush';

type SearchPopoverType = 'location' | 'tier' | 'guests' | null;

const CATEGORY_TABS: {
  id: WorkspaceCategory;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'all', label: 'Tümü', icon: LayoutGrid },
  { id: 'pass', label: 'Listco Pass', icon: QrCode },
  { id: 'meeting', label: 'Toplantı Odası', icon: DoorOpen },
  { id: 'ready_office', label: 'Hazır Ofis', icon: Building2 }
];

const SEARCH_LOCATION_GROUPS: {
  city: string;
  districts: string[];
}[] = [
  {
    city: 'İstanbul',
    districts: ['Levent', 'Maslak', 'Kadıköy', 'Beşiktaş', 'Ataşehir', 'Şişli']
  },
  {
    city: 'Ankara',
    districts: ['Çankaya']
  },
  {
    city: 'İzmir',
    districts: ['Alsancak']
  },
  {
    city: 'Bursa',
    districts: ['Nilüfer']
  }
];

const TIER_OPTIONS: { value: string; label: string; desc: string }[] = [
  { value: 'all', label: 'Tümü', desc: 'Tüm erişim katmanları' },
  { value: 'standart', label: 'Standart', desc: 'Ayda 8 gün · ₺2.990/ay' },
  { value: 'plus', label: 'Plus', desc: 'Ayda 15 gün · ₺4.490/ay' },
  { value: 'pro', label: 'Pro', desc: '30 gün sınırsız + Lounge · ₺7.990/ay' }
];

const DATE_OPTIONS = ['Bugün', 'Yarın', 'Bu Hafta'];
const GUEST_OPTIONS: { label: string; teamSize: string }[] = [
  { label: '1 Kişi', teamSize: 'all' },
  { label: '2–4 Kişi', teamSize: '1-4' },
  { label: '5–10 Kişi', teamSize: '5-10' },
  { label: '10+ Kişi', teamSize: '10-25' }
];

export const Header: React.FC = () => {
  const {
    currentScreen,
    navigateTo,
    user,
    firebaseUser,
    checkedInVenue,
    lang,
    setLang,
    currency,
    setCurrency,
    signOutUser,
    showToast,
    filters,
    setFilters
  } = useApp();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [langCurrencyOpen, setLangCurrencyOpen] = useState(false);
  const [activePopover, setActivePopover] = useState<SearchPopoverType>(null);
  const [selectedDateLabel, setSelectedDateLabel] = useState<string>('Bugün');
  const [selectedGuestLabel, setSelectedGuestLabel] = useState<string>('1 Kişi');
  const [pushEnabled, setPushEnabled] = useState<boolean>(
    () => getWebPushStatus().permission === 'granted' && getWebPushStatus().hasToken
  );
  const [pushLoading, setPushLoading] = useState(false);

  const handleToggleWebPush = async () => {
    if (pushEnabled) {
      showToast('🔔 Web bildirimleriniz aktif. Yeni kampanya ve duyurulardan anında haberdar olacaksınız.');
      return;
    }
    setPushLoading(true);
    const result = await enableWebPushNotifications({
      uid: firebaseUser?.uid || user?.uid || null,
      email: firebaseUser?.email || user?.email || null,
      currentScreen
    });
    setPushLoading(false);
    if (result.success) {
      setPushEnabled(true);
      showToast('🔔 Bildirimler açıldı! Kampanya ve paket fırsatlarından anında haberdar olacaksınız.');
    } else if (result.reason) {
      showToast(`ℹ️ ${result.reason}`);
    }
  };

  const langPopoverRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (langPopoverRef.current && !langPopoverRef.current.contains(target)) {
        setLangCurrencyOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
      if (searchBarRef.current && !searchBarRef.current.contains(target)) {
        setActivePopover(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (currentScreen === 'admin-crm') return null;

  const isHome = currentScreen === 'home';
  const activeCategory: WorkspaceCategory = filters.workspaceType || 'all';

  const handleSpaNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    screen: ScreenName,
    param?: string
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      setUserMenuOpen(false);
      setActivePopover(null);
      navigateTo(screen, param);
    }
  };

  const handleCategorySelect = (category: WorkspaceCategory) => {
    setFilters((prev) => ({
      ...prev,
      workspaceType: category
    }));
    if (currentScreen !== 'home') {
      navigateTo('home');
    }
  };

  const handleLocationSelect = (city: string, query: string) => {
    setFilters((prev) => ({
      ...prev,
      city,
      query
    }));
    setActivePopover(null);
  };

  const handleTierSelect = (tier: string) => {
    setFilters((prev) => ({
      ...prev,
      passTier: tier
    }));
    setActivePopover(null);
  };

  const handleGuestSelect = (label: string, teamSize: string) => {
    setSelectedGuestLabel(label);
    setFilters((prev) => ({
      ...prev,
      teamSize
    }));
  };

  const handleSearchExecute = () => {
    setActivePopover(null);
    navigateTo('discovery');
  };

  const locationSummary =
    filters.query && filters.city && filters.city !== 'Tüm Türkiye'
      ? `${filters.city} · ${filters.query}`
      : filters.query
      ? filters.query
      : filters.city && filters.city !== 'Tüm Türkiye' && filters.city !== 'Tümü'
      ? filters.city
      : 'İstanbul, Levent veya şube ara';

  const tierSummary =
    filters.passTier && filters.passTier !== 'all'
      ? TIER_OPTIONS.find((item) => item.value === filters.passTier)?.label || 'Tümü'
      : 'Standart, Plus, Pro';

  const currencySymbol = currency === 'TRY' ? '₺' : currency === 'USD' ? '$' : '€';

  return (
    <header
      className={`${
        isHome
          ? 'sticky top-0 z-50 bg-white border-b border-slate-200/80 shadow-[0_1px_6px_rgba(15,23,42,0.04)]'
          : 'fixed top-0 left-0 z-50 bg-white/95 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_8px_rgba(15,23,42,0.04)]'
      } w-full`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col w-full">
        {/* TOP ROW: Compact Single-Row Navigation */}
        <div
          className={`flex items-center justify-between gap-4 w-full ${
            isHome ? 'h-16' : 'h-20'
          }`}
        >
          {/* Left: New Brand Logo */}
          <a
            href="/"
            onClick={(e) => handleSpaNav(e, 'home')}
            className="flex items-center gap-2 group active:scale-95 transition-transform shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-lg"
            aria-label="listco.work Ana Sayfa"
          >
            <div className="w-8 h-8 rounded-lg bg-[#F97316] flex items-center justify-center text-white shadow-xs group-hover:bg-[#ea580c] transition-colors">
              <Share2 className="w-4 h-4 stroke-[2.4]" />
            </div>
            <span className="font-display text-[20px] font-extrabold text-[#F97316] tracking-tight whitespace-nowrap">
              listco.work
            </span>
          </a>

          {/* Center: 4 Compact Horizontal Category Tabs (Desktop) */}
          <nav
            aria-label="Çalışma modeli kategorileri"
            className="hidden md:flex items-center gap-6 lg:gap-7"
          >
            {CATEGORY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = isHome && activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleCategorySelect(tab.id)}
                  className={`flex items-center gap-1.5 text-[14px] pb-1.5 pt-1 whitespace-nowrap shrink-0 transition-all cursor-pointer border-b-2 ${
                    isActive
                      ? 'border-slate-950 text-slate-950 font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-900 font-semibold'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-500'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Paketler, Mekanını Ekle, Compact TR · ₺, User Menu Pill */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <a
              href="/listco-pass-paketler"
              onClick={(e) => handleSpaNav(e, 'pricing')}
              className={`hidden sm:inline-flex items-center text-[14px] font-semibold px-3 py-2 rounded-full whitespace-nowrap transition-colors ${
                currentScreen === 'pricing'
                  ? 'bg-slate-100 text-slate-950 font-bold'
                  : 'text-slate-800 hover:bg-slate-100'
              }`}
            >
              Paketler
            </a>

            <a
              href="/mekanini-listele"
              onClick={(e) => handleSpaNav(e, 'onboarding')}
              className={`hidden lg:inline-flex items-center text-[14px] font-semibold px-3 py-2 rounded-full whitespace-nowrap transition-colors ${
                currentScreen === 'onboarding'
                  ? 'bg-slate-100 text-slate-950 font-bold'
                  : 'text-slate-800 hover:bg-slate-100'
              }`}
            >
              Mekanını Ekle
            </a>

            {/* Compact Web Push Notification Bell */}
            <button
              type="button"
              onClick={handleToggleWebPush}
              disabled={pushLoading}
              aria-label={pushEnabled ? 'Bildirimler aktif' : 'Kampanya bildirimlerini aç'}
              title={pushEnabled ? 'Bildirimler aktif' : 'Kampanya ve duyuru bildirimlerini aç'}
              className="relative flex items-center justify-center w-9 h-9 rounded-full text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
            >
              <Bell className={`w-4 h-4 ${pushEnabled ? 'text-[#F97316]' : 'text-slate-600'}`} />
              {pushEnabled && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
              )}
            </button>

            {/* Compact Language & Currency Selector */}
            <div className="relative" ref={langPopoverRef}>
              <button
                type="button"
                onClick={() => {
                  setLangCurrencyOpen((prev) => !prev);
                  setUserMenuOpen(false);
                  setActivePopover(null);
                }}
                aria-label="Dil ve Para Birimi"
                aria-expanded={langCurrencyOpen}
                className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-700 hover:bg-slate-100 px-2.5 py-2 rounded-full transition-colors whitespace-nowrap cursor-pointer min-h-[38px]"
              >
                <Globe className="w-4 h-4 text-slate-600" />
                <span>
                  {lang === 'tr' ? 'TR' : 'EN'} · {currencySymbol}
                </span>
              </button>

              {langCurrencyOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-[70] space-y-3">
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 block mb-1.5">
                      Dil / Language
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setLang('tr');
                          setLangCurrencyOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          lang === 'tr'
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        Türkçe
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLang('en');
                          setLangCurrencyOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          lang === 'en'
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        English
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-2.5">
                    <span className="text-[11px] font-bold text-slate-500 block mb-1.5">
                      Para Birimi
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['TRY', 'USD', 'EUR'] as const).map((curr) => (
                        <button
                          key={curr}
                          type="button"
                          onClick={() => {
                            setCurrency(curr);
                            setLangCurrencyOpen(false);
                          }}
                          className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            currency === curr
                              ? 'bg-[#F97316] text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {curr === 'TRY' ? '₺ TRY' : curr === 'USD' ? '$ USD' : '€ EUR'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Rounded User Menu Pill (Real Auth State) */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((prev) => !prev);
                  setLangCurrencyOpen(false);
                  setActivePopover(null);
                }}
                aria-label="Kullanıcı menüsü"
                aria-expanded={userMenuOpen}
                className="flex items-center gap-2 border border-slate-300 bg-white hover:shadow-md rounded-full pl-3 pr-1.5 py-1.5 transition-all active:scale-95 cursor-pointer"
              >
                {userMenuOpen ? (
                  <X className="w-4 h-4 text-slate-700" />
                ) : (
                  <Menu className="w-4 h-4 text-slate-700" />
                )}
                {user ? (
                  user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-200"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[#0F172A] text-white text-[11px] font-bold flex items-center justify-center">
                      {user.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase() || 'U'}
                    </div>
                  )
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#0F172A] text-white flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2.5 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-[70]">
                  {user ? (
                    <>
                      <div className="px-4 py-3 border-b border-slate-100">
                        <p className="font-display text-sm font-bold text-slate-900 truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        <p className="text-[11px] font-semibold text-[#F97316] mt-1">
                          {user.role === 'partner'
                            ? 'İş Ortağı Hesabı'
                            : getPassTierLabel(user.membershipTier)}
                        </p>
                      </div>

                      <div className="py-1 text-sm">
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            navigateTo('pass');
                          }}
                          className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50 flex items-center justify-between font-semibold transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <QrCode className="w-4 h-4 text-[#F97316]" />
                            <span>Canlı Turnike Pass</span>
                          </span>
                          {checkedInVenue && (
                            <span className="text-[11px] font-bold text-emerald-700">Aktif</span>
                          )}
                        </button>

                        {user.role === 'partner' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setUserMenuOpen(false);
                              navigateTo('partner');
                            }}
                            className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50 flex items-center gap-2.5 font-semibold transition-colors cursor-pointer"
                          >
                            <Building2 className="w-4 h-4 text-slate-600" />
                            <span>Şube Yönetim Paneli</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setUserMenuOpen(false);
                              navigateTo('dashboard');
                            }}
                            className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50 flex items-center gap-2.5 font-semibold transition-colors cursor-pointer"
                          >
                            <User className="w-4 h-4 text-slate-600" />
                            <span>Üye Paneli</span>
                          </button>
                        )}
                      </div>

                      {/* Mobile quick links */}
                      <div className="lg:hidden border-t border-slate-100 py-1 text-sm">
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            navigateTo('pricing');
                          }}
                          className="w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
                        >
                          Paketler
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            navigateTo('onboarding');
                          }}
                          className="w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
                        >
                          Mekanını Ekle
                        </button>
                      </div>

                      <div className="border-t border-slate-100 pt-1 mt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            signOutUser();
                          }}
                          className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2.5 font-bold transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 text-red-600" />
                          <span>Çıkış Yap</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="py-1 text-sm">
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            navigateTo('auth');
                          }}
                          className="w-full px-4 py-2.5 text-left text-slate-900 hover:bg-slate-50 flex items-center gap-2.5 font-bold transition-colors cursor-pointer"
                        >
                          <LogIn className="w-4 h-4 text-[#F97316]" />
                          <span>Giriş Yap</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            navigateTo('auth');
                          }}
                          className="w-full px-4 py-2.5 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                        >
                          <UserPlus className="w-4 h-4 text-slate-500" />
                          <span>Kayıt Ol</span>
                        </button>
                      </div>

                      <div className="border-t border-slate-100 py-1 text-sm">
                        <a
                          href="/is-ortakligi-portali"
                          onClick={(e) => handleSpaNav(e, 'is-ortakligi-portali')}
                          className="w-full px-4 py-2.5 text-left text-slate-700 hover:bg-slate-50 flex items-center justify-between font-medium transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            <Briefcase className="w-4 h-4 text-slate-500" />
                            <span>İş Ortağı Portalı</span>
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        </a>

                        <a
                          href="/listco-pass-paketler"
                          onClick={(e) => handleSpaNav(e, 'pricing')}
                          className="sm:hidden w-full px-4 py-2.5 text-left text-slate-700 hover:bg-slate-50 block font-medium"
                        >
                          Paketler
                        </a>
                        <a
                          href="/mekanini-listele"
                          onClick={(e) => handleSpaNav(e, 'onboarding')}
                          className="lg:hidden w-full px-4 py-2.5 text-left text-slate-700 hover:bg-slate-50 block font-medium"
                        >
                          Mekanını Ekle
                        </a>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MOBILE CATEGORY TABS (Visible on Home for < md) */}
        {isHome && (
          <nav
            aria-label="Mobil kategoriler"
            className="flex md:hidden items-center gap-5 overflow-x-auto pb-2 pt-0.5 no-scrollbar border-t border-slate-100"
          >
            {CATEGORY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleCategorySelect(tab.id)}
                  className={`flex items-center gap-1.5 text-xs py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isActive
                      ? 'border-slate-950 text-slate-950 font-bold'
                      : 'border-transparent text-slate-500 font-semibold'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* BOTTOM ROW: Floating Pill Search Bar (Visible ONLY on HomePage) */}
        {isHome && (
          <div className="pb-3.5 pt-0.5 flex justify-center w-full" ref={searchBarRef}>
            <div className="relative w-full max-w-3xl">
              <div className="w-full bg-white border border-slate-300/90 rounded-full shadow-md hover:shadow-lg transition-shadow h-14 flex items-center pl-4 sm:pl-6 pr-2 divide-x divide-slate-200">
                {/* Segment 1: Konum */}
                <button
                  type="button"
                  onClick={() =>
                    setActivePopover((prev) => (prev === 'location' ? null : 'location'))
                  }
                  className="flex-1 min-w-0 text-left pr-3 sm:pr-4 py-1.5 focus:outline-none cursor-pointer group"
                >
                  <div className="text-[11px] font-bold text-slate-900 leading-tight">Konum</div>
                  <div className="text-[12px] sm:text-[13px] text-slate-500 group-hover:text-slate-800 truncate leading-snug">
                    {locationSummary}
                  </div>
                </button>

                {/* Segment 2: Erişim Katmanı */}
                <button
                  type="button"
                  onClick={() => setActivePopover((prev) => (prev === 'tier' ? null : 'tier'))}
                  className="flex-1 min-w-0 text-left px-3 sm:px-4 py-1.5 focus:outline-none cursor-pointer group"
                >
                  <div className="text-[11px] font-bold text-slate-900 leading-tight">
                    Erişim Katmanı
                  </div>
                  <div className="text-[12px] sm:text-[13px] text-slate-500 group-hover:text-slate-800 truncate leading-snug">
                    {tierSummary}
                  </div>
                </button>

                {/* Segment 3: Kişi / Tarih */}
                <button
                  type="button"
                  onClick={() => setActivePopover((prev) => (prev === 'guests' ? null : 'guests'))}
                  className="hidden sm:block flex-1 min-w-0 text-left pl-4 pr-2 py-1.5 focus:outline-none cursor-pointer group"
                >
                  <div className="text-[11px] font-bold text-slate-900 leading-tight">
                    Kişi / Tarih
                  </div>
                  <div className="text-[13px] text-slate-500 group-hover:text-slate-800 truncate leading-snug">
                    {selectedDateLabel} · {selectedGuestLabel}
                  </div>
                </button>

                {/* Orange Search Button */}
                <button
                  type="button"
                  onClick={handleSearchExecute}
                  aria-label="Mekanları Ara"
                  className="w-10 h-10 rounded-full bg-[#F97316] hover:bg-[#ea580c] text-white flex items-center justify-center shrink-0 active:scale-95 transition-all shadow-sm ml-1 cursor-pointer"
                >
                  <Search className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>

              {/* POPOVER 1: Location Dropdown */}
              {activePopover === 'location' && (
                <div className="absolute left-0 top-full mt-2 w-full sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-[70] max-h-80 overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => handleLocationSelect('Tüm Türkiye', '')}
                    className={`w-full px-4 py-2.5 text-left text-xs font-bold flex items-center justify-between hover:bg-orange-50 hover:text-[#F97316] transition-colors border-b border-slate-100 cursor-pointer ${
                      (filters.city === 'Tüm Türkiye' || filters.city === 'Tümü') && !filters.query
                        ? 'text-[#F97316] bg-orange-50/60'
                        : 'text-slate-900'
                    }`}
                  >
                    <span>Tüm Türkiye</span>
                    {(filters.city === 'Tüm Türkiye' || filters.city === 'Tümü') &&
                      !filters.query && <Check className="w-3.5 h-3.5" />}
                  </button>

                  {SEARCH_LOCATION_GROUPS.map((group) => (
                    <div key={group.city} className="py-1.5 border-b last:border-b-0 border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleLocationSelect(group.city, '')}
                        className={`w-full px-4 py-1.5 text-left text-xs font-bold hover:bg-orange-50 hover:text-[#F97316] transition-colors cursor-pointer ${
                          filters.city === group.city && !filters.query
                            ? 'text-[#F97316]'
                            : 'text-slate-900'
                        }`}
                      >
                        {group.city}
                      </button>
                      <div className="pl-3 pr-2 mt-0.5 flex flex-wrap gap-1">
                        {group.districts.map((dist) => {
                          const isSelected =
                            filters.city === group.city &&
                            filters.query.toLowerCase() === dist.toLowerCase();
                          return (
                            <button
                              key={dist}
                              type="button"
                              onClick={() => handleLocationSelect(group.city, dist)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-slate-900 text-white font-semibold'
                                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                              }`}
                            >
                              {dist}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* POPOVER 2: Access Tier Dropdown */}
              {activePopover === 'tier' && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-[70] space-y-1">
                  {TIER_OPTIONS.map((option) => {
                    const isSelected = (filters.passTier || 'all') === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleTierSelect(option.value)}
                        className={`w-full px-3.5 py-2.5 rounded-xl text-left flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-900'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-bold">{option.label}</div>
                          <div
                            className={`text-[11px] ${
                              isSelected ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            {option.desc}
                          </div>
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-[#F97316] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* POPOVER 3: Date & Guest Selector */}
              {activePopover === 'guests' && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-[70] space-y-4">
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 block mb-2">Tarih</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {DATE_OPTIONS.map((dateOpt) => (
                        <button
                          key={dateOpt}
                          type="button"
                          onClick={() => setSelectedDateLabel(dateOpt)}
                          className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            selectedDateLabel === dateOpt
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {dateOpt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <span className="text-[11px] font-bold text-slate-500 block mb-2">
                      Kişi Sayısı
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {GUEST_OPTIONS.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => {
                            handleGuestSelect(opt.label, opt.teamSize);
                            setActivePopover(null);
                          }}
                          className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            selectedGuestLabel === opt.label
                              ? 'bg-[#F97316] text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
