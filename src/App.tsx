/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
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
import { SuperAdminCRMPage } from './pages/SuperAdminCRMPage';
import { IsOrtakligiPortaliPage } from './pages/IsOrtakligiPortaliPage';
import { IdentityPage } from './pages/IdentityPage';
import { GeoGuidePage } from './pages/GeoGuidePage';

import { CheckCircle2 } from 'lucide-react';

const ScreenRouter: React.FC = () => {
  const {
    currentScreen,
    toastMessage,
    checkedInVenue,
    sessionElapsedText,
    checkOutVenue,
    navigateTo
  } = useApp();

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      <Header />

      {/* Smart Active Session Sticky Alert Bar (Strictly Single Line, Compact) */}
      {checkedInVenue && (
        <aside
          aria-label="Aktif Mekan Oturumu ve Çıkış Uyarısı"
          className="fixed top-20 left-0 right-0 z-40 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 text-slate-950 h-10 px-4 shadow-sm border-b border-orange-600/30 flex items-center justify-between gap-3 text-xs overflow-hidden"
        >
          <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0 truncate">
              <span className="flex h-2 w-2 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-600 opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600" />
              </span>
              <span className="font-extrabold truncate text-xs text-slate-950">
                ⚠️ Şu an <span className="underline font-black">{checkedInVenue.name}</span> şubesindesiniz · Masadan ayrıldıysanız çıkış yapın
              </span>
              <span className="font-mono font-bold bg-black/15 px-2 py-0.5 rounded text-slate-950 text-[11px] shrink-0">
                ⏱ {sessionElapsedText}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => navigateTo('pass')}
                className="px-2.5 py-1 bg-slate-950 text-white hover:bg-black rounded-lg font-bold text-xs transition-colors shrink-0"
              >
                Turnike Pass
              </button>
              <button
                onClick={checkOutVenue}
                className="px-3 py-1 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-lg font-black text-xs shadow-xs transition-all shrink-0"
              >
                Çıkış Yap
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
        {currentScreen === 'admin-crm' && <SuperAdminCRMPage />}
        {currentScreen === 'is-ortakligi-portali' && <IsOrtakligiPortaliPage />}
        {currentScreen === 'identity' && <IdentityPage />}
        {currentScreen === 'guides' && <GeoGuidePage mode="hub" />}
        {currentScreen === 'guide-detail' && <GeoGuidePage mode="detail" />}
      </main>

      <Footer />

      {/* Global Interactive Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200 text-xs font-semibold max-w-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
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
