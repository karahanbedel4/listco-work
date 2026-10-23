import React, { useState } from 'react';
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
  Sparkles
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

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
    firebaseUser,
    signOutUser,
    loginAsOperator
  } = useApp();

  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-white/95 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-slate-100">
      <div className="h-20 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Logo & Navigation */}
        <div className="flex items-center gap-6 lg:gap-10">
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2 group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange rounded-lg"
            aria-label="listco.work Ana Sayfa"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white font-bold text-lg shadow-sm group-hover:bg-brand-navy transition-colors">
              <span className="text-brand-orange">L</span>
            </div>
            <span className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight group-hover:text-brand-navy transition-colors">
              listco<span className="text-brand-orange">.work</span>
            </span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-1.5" aria-label="Ana Gezinti">
            <button
              onClick={() => navigateTo('home')}
              className={`px-3.5 py-2 font-display text-sm font-semibold rounded-lg transition-all min-h-[44px] flex items-center ${
                currentScreen === 'home'
                  ? 'bg-slate-100 text-slate-900 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {t('home')}
            </button>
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
          </nav>
        </div>

        {/* Right Section Actions & User */}
        <div className="flex items-center gap-3">
          {/* Interactive Language Selector (TR / EN) */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-700">
            <button
              onClick={() => setLang('tr')}
              className={`px-2.5 py-1.5 rounded-lg transition-all min-h-[36px] flex items-center gap-1 ${
                lang === 'tr'
                  ? 'bg-white text-slate-950 shadow-xs font-extrabold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Türkçe"
            >
              <span>🇹🇷</span>
              <span>TR</span>
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-2.5 py-1.5 rounded-lg transition-all min-h-[36px] flex items-center gap-1 ${
                lang === 'en'
                  ? 'bg-white text-slate-950 shadow-xs font-extrabold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
              title="English"
            >
              <span>🇬🇧</span>
              <span>EN</span>
            </button>
          </div>

          {/* Active Pass Turnstile Badge */}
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
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${checkedInVenue ? 'bg-emerald-400' : 'bg-brand-orange'} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${checkedInVenue ? 'bg-emerald-500' : 'bg-brand-orange'}`}></span>
            </span>
            <QrCode className="w-3.5 h-3.5" />
            <span className="hidden md:inline">
              {checkedInVenue ? `${t('insideAt')}: ${checkedInVenue.name.split(' ')[0]}` : t('passActive')}
            </span>
          </button>

          {/* Host Onboarding Button (Ekran 7) */}
          <button
            onClick={() => navigateTo('onboarding')}
            className="hidden lg:inline-flex items-center justify-center bg-brand-orange hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-display text-sm font-semibold shadow-sm hover:shadow transition-all min-h-[44px]"
          >
            Mekanını Listele
          </button>

          {/* User Profile Pill & Dropdown */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-orange"
              aria-expanded={userMenuOpen}
              aria-label="Kullanıcı Menüsü"
            >
              <div className="text-right hidden sm:block leading-tight max-w-[130px]">
                <div className="font-display text-xs font-bold text-slate-900 truncate">{user.name}</div>
                <div className="font-sans text-[11px] text-brand-orange font-semibold truncate">
                  {user.role === 'partner' ? '🏢 Şube Yöneticisi' : user.membershipTier === 'premium' ? 'Premium Üye' : 'Standart Üye'}
                </div>
              </div>
              <img
                alt={user.name}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-orange-200"
                src={user.avatarUrl}
              />
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {/* Dropdown Menu */}
            {userMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                onClick={() => setUserMenuOpen(false)}
              >
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="font-display text-sm font-bold text-slate-900 truncate">{user.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  <p className="text-[11px] text-brand-orange font-semibold mt-0.5 truncate">
                    {user.company || 'Bireysel Üye'}
                  </p>
                </div>

                <div className="py-1">
                  {/* Operator Dashboard Button */}
                  <button
                    onClick={() => navigateTo('partner')}
                    className="w-full px-4 py-2 text-left text-xs text-blue-700 bg-blue-50/70 hover:bg-blue-100 flex items-center gap-2 font-bold transition-colors"
                  >
                    <Building2 className="w-4 h-4 text-blue-600" />
                    <span>Şube Yönetim Portalı (Partner)</span>
                  </button>

                  {user.email !== 'yonetim@workinton.com' && (
                    <button
                      onClick={() => loginAsOperator('yonetim@workinton.com')}
                      className="w-full px-4 py-2 text-left text-xs text-slate-600 hover:bg-slate-50 flex items-center gap-2 font-medium"
                    >
                      <span>🏢</span>
                      <span>Demo Şirket Girişi (yonetim@workinton.com)</span>
                    </button>
                  )}

                  <button
                    onClick={() => navigateTo('pass')}
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 font-medium"
                  >
                    <QrCode className="w-4 h-4 text-brand-orange" />
                    <span>Canlı Turnike Pass</span>
                  </button>
                  <button
                    onClick={() => navigateTo('dashboard')}
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 font-medium"
                  >
                    <User className="w-4 h-4 text-slate-500" />
                    <span>Üye Kontrol Paneli</span>
                  </button>
                  <button
                    onClick={() => navigateTo('checkout')}
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 font-medium"
                  >
                    <CreditCard className="w-4 h-4 text-brand-blue" />
                    <span>B2B Ekip Satın Al</span>
                  </button>
                  <button
                    onClick={() => navigateTo('onboarding')}
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 font-medium"
                  >
                    <Building2 className="w-4 h-4 text-emerald-600" />
                    <span>Mekan & Şube Ekle</span>
                  </button>
                  <button
                    onClick={() => navigateTo('discovery')}
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 font-medium"
                  >
                    <Search className="w-4 h-4 text-slate-400" />
                    <span>Tüm Mekanları Keşfet</span>
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-1">
                  <button
                    onClick={() => {
                      signOutUser();
                      navigateTo('auth');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2.5 font-medium transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-red-500" />
                    <span>{t('signOut')}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-brand-orange"
            aria-label={mobileMenuOpen ? 'Menüyü Kapat' : 'Menüyü Aç'}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-3 shadow-lg">
          <div className="grid grid-cols-2 gap-2 pb-2 border-b border-slate-100">
            <button
              onClick={() => navigateTo('pass')}
              className="flex items-center gap-2 p-3 rounded-xl bg-orange-50 text-orange-900 font-semibold text-xs min-h-[48px]"
            >
              <QrCode className="w-4 h-4 text-brand-orange" />
              <span>Turnike QR Pass</span>
            </button>
            <button
              onClick={() => navigateTo('onboarding')}
              className="flex items-center gap-2 p-3 rounded-xl bg-slate-900 text-white font-semibold text-xs min-h-[48px]"
            >
              <Building2 className="w-4 h-4 text-brand-orange" />
              <span>Mekanını Listele</span>
            </button>
          </div>

          <div className="flex flex-col space-y-1">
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
              <span>Mekanları Keşfet (Harita)</span>
              <span className="text-xs font-bold text-brand-orange bg-orange-50 px-2.5 py-0.5 rounded-full">
                250+ Şube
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
              <span>B2B Ekip Satın Al</span>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                Kurumsal
              </span>
            </button>
            <button
              onClick={() => navigateTo('onboarding')}
              className="px-3 py-2.5 text-left font-display font-medium text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px] flex items-center justify-between"
            >
              <span>Mekanını Listele</span>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                İş Ortaklığı
              </span>
            </button>
            <button
              onClick={() => navigateTo('auth')}
              className="px-3 py-2.5 text-left font-display font-medium text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px] flex items-center justify-between"
            >
              <span>Giriş Yap / Kayıt Ol</span>
            </button>
            <button
              onClick={() => navigateTo('partner')}
              className="px-3 py-2.5 text-left font-display font-medium text-slate-800 hover:bg-slate-50 rounded-lg min-h-[44px] flex items-center"
            >
              İş Ortakları Paneli
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
