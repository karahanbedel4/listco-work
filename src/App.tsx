/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp, ScreenName } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';

// Pages
import { HomePage } from './pages/HomePage';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { AuthPage } from './pages/AuthPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PassTurnstilePage } from './pages/PassTurnstilePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { VenueDetailPage } from './pages/VenueDetailPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { PartnerDashboardPage } from './pages/PartnerDashboardPage';

import {
  Layers,
  Sparkles,
  MapPin,
  Building2,
  Users,
  CreditCard,
  QrCode,
  FileQuestion,
  X,
  CheckCircle2
} from 'lucide-react';

const ScreenRouter: React.FC = () => {
  const {
    currentScreen,
    toastMessage,
    checkedInVenue,
    sessionElapsedText,
    checkOutVenue,
    navigateTo,
    t
  } = useApp();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      {/* Smart Active Session Alert Bar (Auto Check-Out Warning) */}
      {checkedInVenue && (
        <aside
          aria-label="Aktif Mekan Oturumu"
          className="fixed top-20 left-0 right-0 z-40 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 text-slate-950 px-4 py-2.5 shadow-md border-b border-orange-600/30 animate-in slide-in-from-top-2 duration-200"
        >
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-600 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600" />
              </span>
              <span className="font-extrabold uppercase tracking-wide bg-slate-950 text-white px-2 py-0.5 rounded text-[11px]">
                {checkedInVenue.name.split(' ')[0]}
              </span>
              <span className="font-semibold text-slate-950">
                {t('activeSessionWarning')}
              </span>
              <span className="font-mono font-bold bg-black/15 px-2 py-0.5 rounded text-slate-950">
                ⏱ {sessionElapsedText}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => navigateTo('pass')}
                className="px-3 py-1.5 bg-slate-950 text-white hover:bg-black rounded-lg font-bold text-xs transition-colors"
              >
                Pass Kodu
              </button>
              <button
                onClick={checkOutVenue}
                className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-xs shadow-sm transition-colors flex items-center gap-1 min-h-[36px]"
              >
                <span>{t('checkOutAction')}</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      <main className={`flex-1 ${checkedInVenue ? 'pt-10' : ''}`}>
        {currentScreen === 'home' && <HomePage />}
        {currentScreen === 'discovery' && <DiscoveryPage />}
        {currentScreen === 'onboarding' && <OnboardingPage />}
        {currentScreen === 'auth' && <AuthPage />}
        {currentScreen === 'checkout' && <CheckoutPage />}
        {currentScreen === 'pass' && <PassTurnstilePage />}
        {currentScreen === 'notfound' && <NotFoundPage />}
        {currentScreen === 'detail' && <VenueDetailPage />}
        {currentScreen === 'pricing' && <SubscriptionsPage />}
        {currentScreen === 'dashboard' && <UserDashboardPage />}
        {currentScreen === 'partner' && <PartnerDashboardPage />}
      </main>

      <Footer />

      {/* Global Interactive Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200 text-xs font-semibold max-w-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Quick MVP Screen Switcher Floating Drawer for Instant Verification */}
      <QuickScreenSwitcher />
    </div>
  );
};

const QuickScreenSwitcher: React.FC = () => {
  const { currentScreen, navigateTo } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  const screens: { id: ScreenName; label: string; tag: string; icon: any }[] = [
    { id: 'discovery', label: 'Haritalı Arama & Keşif', tag: 'Ekran 6', icon: MapPin },
    { id: 'onboarding', label: 'Host Şube Sihirbazı', tag: 'Ekran 7', icon: Building2 },
    { id: 'auth', label: 'Giriş & Rol Seçimi', tag: 'Ekran 8', icon: Users },
    { id: 'checkout', label: 'B2B Ekip Checkout', tag: 'Ekran 9', icon: CreditCard },
    { id: 'pass', label: 'Canlı Turnike & QR Pass', tag: 'Ekran 10', icon: QrCode },
    { id: 'notfound', label: '404 & Boş Durum', tag: 'Ekran 11', icon: FileQuestion },
    { id: 'home', label: 'Ana Sayfa (Landing)', tag: 'Vitrin', icon: Sparkles },
    { id: 'detail', label: 'Mekan Detay (Levent 199)', tag: 'Detay', icon: Building2 },
    { id: 'pricing', label: 'Abonelik Paketleri', tag: 'Fiyat', icon: CreditCard },
    { id: 'dashboard', label: 'Üye Paneli (Emre Y.)', tag: 'Portal', icon: Users },
    { id: 'partner', label: 'İş Ortağı Paneli', tag: 'Host', icon: Building2 }
  ];

  return (
    <div className="fixed bottom-5 left-5 z-50">
      {isOpen ? (
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 w-72 mb-2 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100">
            <div className="flex items-center gap-1.5 font-display text-xs font-bold text-slate-900">
              <Layers className="w-4 h-4 text-brand-orange" />
              <span>MVP Ekran Seçici</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 p-1"
              aria-label="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1 max-h-80 overflow-y-auto pr-1">
            {screens.map((s) => {
              const Icon = s.icon;
              const isActive = currentScreen === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    navigateTo(s.id);
                    setIsOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition-colors min-h-[38px] ${
                    isActive
                      ? 'bg-slate-900 text-white font-bold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-brand-orange' : 'text-slate-400'}`} />
                    <span className="truncate">{s.label}</span>
                  </div>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md shrink-0 ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {s.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-slate-900/90 hover:bg-slate-950 text-white px-3.5 py-2.5 rounded-full shadow-lg border border-slate-700/60 flex items-center gap-2 text-xs font-bold backdrop-blur-md transition-all active:scale-95"
          title="Tüm MVP Ekranları Arasında Hızlı Geçiş Yap"
        >
          <Layers className="w-4 h-4 text-brand-orange" />
          <span className="hidden sm:inline">MVP Ekranları ({screens.find((s) => s.id === currentScreen)?.tag})</span>
        </button>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <ScreenRouter />
    </AppProvider>
  );
}
