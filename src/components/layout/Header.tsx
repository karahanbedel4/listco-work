import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  X,
  QrCode,
  Building2,
  ChevronDown,
  CreditCard,
  Search,
  User,
  ShieldCheck,
  CheckCircle2,
  LogOut,
  Sparkles,
  Globe,
  LogIn,
  Heart,
  Settings,
  Mail,
  Users
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getPassTierLabel } from '../../utils/tierUtils';

export const Header: React.FC = () => {
  const {
    currentScreen,
    navigateTo,
    user,
    mobileMenuOpen,
    setMobileMenuOpen,
    checkedInVenue,
    lang,
    setLang,
    t,
    currency,
    setCurrency,
    signOutUser
  } = useApp();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [langCurrencyOpen, setLangCurrencyOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setLangCurrencyOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (currentScreen === 'admin-crm') return null;

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white/95 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-slate-100">
      <div className="h-20 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Logo & Desktop Nav Links */}
        <div className="flex items-center gap-6 lg:gap-10">
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2 group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange rounded-lg"
            aria-label="listco.work Ana Sayfa"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white font-bold text-lg shadow-sm group-hover:bg-slate-800 transition-colors">
              <span className="text-brand-orange">L</span>
            </div>
            <span className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight transition-colors">
              listco<span className="text-brand-orange">.work</span>
            </span>
          </button>

          {/* Desktop Nav: Spacious & Clear */}
          <nav className="hidden lg:flex items-center gap-1.5" aria-label="Ana Gezinti">
            <button
              onClick={() => navigateTo('discovery')}
              className={`px-3.5 py-2 font-display text-sm font-semibold rounded-lg transition-all min-h-[44px] flex items-center gap-1.5 ${
                currentScreen === 'discovery'
                  ? 'bg-slate-100 text-slate-900 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Search className="w-4 h-4 text-brand-orange" />
              <span>{t('discovery')}</span>
            </button>
            <button
              onClick={() => navigateTo('pricing')}
              className={`px-3.5 py-2 font-display text-sm font-semibold rounded-lg transition-all min-h-[44px] flex items-center ${
                currentScreen === 'pricing'
                  ? 'bg-slate-100 text-slate-900 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {t('pricing')}
            </button>
            <button
              onClick={() => navigateTo('checkout')}
              className={`px-3.5 py-2 font-display text-sm font-semibold rounded-lg transition-all min-h-[44px] flex items-center gap-1.5 ${
                currentScreen === 'checkout'
                  ? 'bg-slate-100 text-slate-900 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <CreditCard className="w-4 h-4 text-brand-blue" />
              <span>{t('b2bCheckout')}</span>
            </button>
            <button
              onClick={() => navigateTo('discovery')}
              className="px-3.5 py-2 font-display text-sm font-semibold rounded-lg transition-all min-h-[44px] flex items-center gap-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            >
              <Users className="w-4 h-4 text-purple-600" />
              <span>Topluluk & Etkinlikler</span>
            </button>
            {user && user.role === 'partner' && (
              <button
                onClick={() => navigateTo('partner')}
                className={`px-3.5 py-2 font-display text-sm font-semibold rounded-lg transition-all min-h-[44px] flex items-center gap-1.5 ${
                  currentScreen === 'partner'
                    ? 'bg-slate-100 text-slate-900 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Building2 className="w-4 h-4 text-slate-500" />
                <span>{t('partners')}</span>
              </button>
            )}
          </nav>
        </div>

        {/* Right Section Actions & User Area */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Compact Unified Language & Currency Popover */}
          <div className="relative" ref={popoverRef}>
            <button
              onClick={() => setLangCurrencyOpen(!langCurrencyOpen)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-2xs transition-colors min-h-[38px]"
              aria-label="Dil ve Para Birimi Seçimi"
              aria-expanded={langCurrencyOpen}
            >
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              <span>{lang === 'tr' ? 'TR' : 'EN'}</span>
              <span className="text-slate-300">·</span>
              <span className="font-mono text-slate-900">
                {currency === 'TRY' ? '₺' : currency === 'USD' ? '$' : '€'} {currency}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {langCurrencyOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 space-y-3 animate-in fade-in duration-150">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1.5">
                    Dil / Language
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => {
                        setLang('tr');
                        setLangCurrencyOpen(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        lang === 'tr' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>🇹🇷</span>
                      <span>Türkçe</span>
                    </button>
                    <button
                      onClick={() => {
                        setLang('en');
                        setLangCurrencyOpen(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        lang === 'en' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>🇬🇧</span>
                      <span>English</span>
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1.5">
                    Para Birimi / Currency
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      onClick={() => {
                        setCurrency('TRY');
                        setLangCurrencyOpen(false);
                      }}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-colors ${
                        currency === 'TRY' ? 'bg-brand-orange text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      ₺ TRY
                    </button>
                    <button
                      onClick={() => {
                        setCurrency('USD');
                        setLangCurrencyOpen(false);
                      }}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-colors ${
                        currency === 'USD' ? 'bg-brand-orange text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      $ USD
                    </button>
                    <button
                      onClick={() => {
                        setCurrency('EUR');
                        setLangCurrencyOpen(false);
                      }}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-colors ${
                        currency === 'EUR' ? 'bg-brand-orange text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      € EUR
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Conditional Rendering: Guest vs Authenticated */}
          {user ? (
            <>
              {/* Turnstile Access Status Pill */}
              <button
                onClick={() => navigateTo('pass')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                  checkedInVenue
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 shadow-sm'
                    : 'bg-orange-50 text-orange-800 border-orange-200 hover:bg-orange-100'
                }`}
                title="Canlı Turnike & Dijital Pass Ekranına Git"
              >
                <span className="relative flex h-2 w-2">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full ${
                      checkedInVenue ? 'bg-emerald-400' : 'bg-brand-orange'
                    } opacity-75`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${
                      checkedInVenue ? 'bg-emerald-500' : 'bg-brand-orange'
                    }`}
                  />
                </span>
                <QrCode className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {checkedInVenue
                    ? `${t('insideAt')}: ${checkedInVenue.name.split(' ')[0]}`
                    : t('passActive')}
                </span>
              </button>

              {/* Authenticated User Menu Dropdown */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-orange border border-slate-200/80 bg-white shadow-2xs"
                  aria-expanded={userMenuOpen}
                  aria-label="Kullanıcı Menüsü"
                >
                  {user.avatarUrl ? (
                    <img
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-orange-200"
                      src={user.avatarUrl}
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center ring-2 ring-orange-200">
                      {user.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase() || 'U'}
                    </div>
                  )}
                  <div className="hidden sm:block text-left pr-0.5">
                    <p className="font-display text-xs font-bold text-slate-800 leading-tight truncate max-w-[120px]">
                      {user.name}
                    </p>
                    <p className="text-[10px] text-slate-400 font-semibold leading-none capitalize">
                      {user.role === 'admin' ? 'Yönetici' : user.role === 'partner' ? 'İş Ortağı' : 'Listco Pass'}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    {/* User profile header */}
                    <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 rounded-t-2xl">
                      <p className="font-display text-sm font-extrabold text-slate-900 truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-orange-100 text-brand-orange border border-orange-200">
                        {user.role === 'admin'
                          ? '👑 SUPER ADMIN'
                          : user.role === 'partner'
                          ? '🏢 ŞUBE YÖNETİCİSİ'
                          : getPassTierLabel(user.membershipTier).toUpperCase()}
                      </span>
                    </div>

                    {/* Quick Access Menu Items */}
                    <div className="py-1 text-xs">
                      <button
                        onClick={() => navigateTo('discovery')}
                        className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50 flex items-center gap-2.5 font-semibold transition-colors"
                      >
                        <Search className="w-4 h-4 text-brand-orange" />
                        <span>Mekanları Keşfet</span>
                      </button>

                      <button
                        onClick={() => navigateTo('pass')}
                        className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50 flex items-center gap-2.5 font-semibold transition-colors"
                      >
                        <QrCode className="w-4 h-4 text-emerald-600" />
                        <span>Canlı Turnike QR</span>
                      </button>

                      <button
                        onClick={() => navigateTo('dashboard')}
                        className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50 flex items-center gap-2.5 font-semibold transition-colors"
                      >
                        <User className="w-4 h-4 text-blue-600" />
                        <span>Üye Panelim</span>
                      </button>

                      {user.role === 'partner' && (
                        <>
                          <button
                            onClick={() => navigateTo('partner')}
                            className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50 flex items-center gap-2.5 font-semibold transition-colors"
                          >
                            <Building2 className="w-4 h-4 text-indigo-600" />
                            <span>Şube Yönetim Portalı</span>
                          </button>
                          <button
                            onClick={() => navigateTo('onboarding')}
                            className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50 flex items-center gap-2.5 font-semibold transition-colors"
                          >
                            <Building2 className="w-4 h-4 text-emerald-600" />
                            <span>Yeni Şube & Mekan Ekle</span>
                          </button>
                        </>
                      )}

                      {user.role === 'admin' && (
                        <button
                          onClick={() => navigateTo('admin-crm')}
                          className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50 flex items-center gap-2.5 font-semibold transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-amber-600" />
                          <span>Super Admin CRM Paneli</span>
                        </button>
                      )}
                    </div>

                    {/* Clean Logout Button */}
                    <div className="border-t border-slate-100 pt-1 mt-1">
                      <button
                        onClick={signOutUser}
                        className="w-full px-4 py-2.5 text-left text-xs text-red-600 hover:bg-red-50 flex items-center gap-2.5 font-bold transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-red-500" />
                        <span>Çıkış Yap</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Guest Actions: Only Giriş Yap & Mekanını Listele */}
              <button
                onClick={() => navigateTo('auth')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors min-h-[38px]"
              >
                <LogIn className="w-3.5 h-3.5 text-brand-orange" />
                <span>Giriş Yap</span>
              </button>

              <button
                onClick={() => navigateTo('onboarding')}
                className="hidden sm:inline-flex items-center justify-center bg-brand-orange hover:bg-orange-600 text-white px-3.5 py-2 rounded-xl font-display text-xs font-bold shadow-xs hover:shadow transition-all min-h-[38px]"
              >
                Mekanını Listele
              </button>
            </>
          )}

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-brand-orange"
            aria-label={mobileMenuOpen ? 'Menüyü Kapat' : 'Menüyü Aç'}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3 shadow-xl animate-in slide-in-from-top duration-150">
          {/* If user logged in, show user banner */}
          {user ? (
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-orange-200"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center ring-2 ring-orange-200">
                    {user.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase() || 'U'}
                  </div>
                )}
                <div>
                  <h4 className="font-display text-xs font-bold text-slate-900">{user.name}</h4>
                  <p className="text-[11px] text-slate-500">{user.email}</p>
                </div>
              </div>
              <button
                onClick={signOutUser}
                className="text-red-600 text-xs font-bold px-2 py-1 hover:bg-red-50 rounded-lg flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Çıkış</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pb-1 border-b border-slate-100">
              <button
                onClick={() => navigateTo('auth')}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-900 text-white font-bold text-xs min-h-[44px]"
              >
                <LogIn className="w-4 h-4 text-brand-orange" />
                <span>Giriş Yap / Üye Ol</span>
              </button>
              <button
                onClick={() => navigateTo('onboarding')}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-brand-orange text-white font-bold text-xs min-h-[44px]"
              >
                <Building2 className="w-4 h-4" />
                <span>Mekanını Listele</span>
              </button>
            </div>
          )}

          {/* Mobile Links */}
          <div className="flex flex-col space-y-1 pt-1 text-xs">
            <button
              onClick={() => navigateTo('home')}
              className="px-3 py-2.5 text-left font-display font-medium text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px] flex items-center"
            >
              Ana Sayfa
            </button>
            <button
              onClick={() => navigateTo('discovery')}
              className="px-3 py-2.5 text-left font-display font-medium text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px] flex items-center justify-between"
            >
              <span>Mekanları Keşfet</span>
              <span className="text-[10px] font-bold text-brand-orange bg-orange-50 px-2 py-0.5 rounded-full">
                Tüm Türkiye
              </span>
            </button>
            <button
              onClick={() => navigateTo('pricing')}
              className="px-3 py-2.5 text-left font-display font-medium text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px] flex items-center"
            >
              Abonelik Paketleri
            </button>
            <button
              onClick={() => navigateTo('checkout')}
              className="px-3 py-2.5 text-left font-display font-medium text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px] flex items-center justify-between"
            >
              <span>Kurumsal Ekip</span>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                Kurumsal
              </span>
            </button>

            {user && (
              <>
                <button
                  onClick={() => navigateTo('pass')}
                  className="px-3 py-2.5 text-left font-display font-medium text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px] flex items-center gap-2 text-brand-orange font-bold"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Turnike QR Pass</span>
                </button>
                {user.role === 'partner' ? (
                  <button
                    onClick={() => navigateTo('partner')}
                    className="px-3 py-2.5 text-left font-display font-medium text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px] flex items-center gap-2"
                  >
                    <Building2 className="w-4 h-4 text-blue-600" />
                    <span>Şube Yönetim Portalı</span>
                  </button>
                ) : (
                  <button
                    onClick={() => navigateTo('dashboard')}
                    className="px-3 py-2.5 text-left font-display font-medium text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px] flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-slate-500" />
                    <span>Üye Paneli</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
