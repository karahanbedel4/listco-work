import React, { useState, useEffect } from 'react';
import {
  Search,
  MapPin,
  Calendar,
  Zap,
  Users,
  ChevronRight,
  ShieldCheck,
  Star,
  Coffee,
  Wifi,
  Volume2,
  Clock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Building2,
  QrCode,
  Compass
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { MOCK_VENUES, MOCK_HOT_DEALS } from '../data/mockData';
import { updatePageSEO } from '../utils/seo';

export const HomePage: React.FC = () => {
  useEffect(() => {
    updatePageSEO({
      title: 'listco.work | Türkiye Genelinde 250+ Coworking, Toplantı Odası & Listco Pass',
      description: 'Tek abonelikle tüm Türkiye\'de coworking alanlarına, saatlik toplantı odalarına ve hazır ofislere anında QR turnikeyle erişin. Şirketler için tek faturalı kurumsal hibrit çalışma çözümü.',
      canonicalPath: '/'
    });
  }, []);
  const {
    navigateTo,
    setSelectedVenueId,
    setFilters,
    filters,
    t,
    formatPrice,
    requestLocation,
    setUserLocationManual,
    clearLocation,
    isLocating,
    userLocation,
    filteredVenues
  } = useApp();

  const [activeTab, setActiveTab] = useState<'pass' | 'meeting' | 'ready_office' | 'virtual_office'>('pass');
  const [searchCity, setSearchCity] = useState('İstanbul');
  const [searchQuery, setSearchQuery] = useState('');
  const [teamCapacity, setTeamCapacity] = useState('all');
  const [dealSeconds, setDealSeconds] = useState<number>(4320);

  // Countdown for hot deals
  useEffect(() => {
    const timer = setInterval(() => {
      setDealSeconds((prev) => (prev > 0 ? prev - 1 : 7200));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDealTime = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h}s ${m}d ${s}sn`;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters({
      ...filters,
      city: searchCity,
      query: searchQuery,
      workspaceType: activeTab,
      teamSize: (activeTab === 'meeting' || activeTab === 'ready_office') ? teamCapacity : 'all'
    });
    navigateTo('discovery');
  };

  const handleOpenMap = () => {
    setFilters({
      ...filters,
      city: searchCity,
      query: searchQuery,
      workspaceType: activeTab,
      teamSize: (activeTab === 'meeting' || activeTab === 'ready_office') ? teamCapacity : 'all'
    });
    navigateTo('discovery');
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      {/* HERO SECTION with modern architectural bright gradient and glassmorphism */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white pt-10 sm:pt-14 pb-14 sm:pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800/60">
        {/* Ambient atmospheric lighting */}
        <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[700px] h-[320px] bg-gradient-to-r from-orange-500/20 via-amber-500/15 to-transparent rounded-full blur-[110px] pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-[450px] h-[280px] bg-gradient-to-l from-indigo-500/20 to-blue-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-[1240px] mx-auto relative z-10 text-center space-y-5">
          {/* Slogan Top Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold text-slate-100 border border-white/20 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-brand-orange animate-ping" />
            <span>Türkiye Genelinde 250+ Prestijli Çalışma Alanı</span>
          </div>

          {/* Monumental Headline */}
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto">
            {t('heroTitle1')} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-orange via-amber-400 to-orange-400">
              {t('heroTitle2')}
            </span>
          </h1>

          <p className="text-slate-200 text-sm sm:text-base max-w-2xl mx-auto font-normal leading-relaxed">
            {t('heroDesc')}
          </p>

          {/* Floating Glassmorphic Smart Search & Booking Bar */}
          <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-xl rounded-2xl p-4 sm:p-5 shadow-2xl text-left border border-white/30 mt-6 space-y-3.5">
            {/* Proactive Geolocation Prompt Banner */}
            {!userLocation ? (
              <div className="p-3 sm:p-3.5 bg-gradient-to-r from-emerald-50 via-teal-50 to-orange-50 rounded-xl border border-emerald-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Compass className={`w-5 h-5 ${isLocating ? 'animate-spin' : ''}`} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span>📍 Size En Yakın Çalışma Alanını Önerelim</span>
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                        Otomatik Mesafe
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Tarayıcınızdan konum izni vererek 250+ şubeyi size olan yürüme ve metro mesafesine göre listeleyin.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    const ok = await requestLocation();
                    if (ok) {
                      navigateTo('discovery');
                    }
                  }}
                  disabled={isLocating}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-display text-xs font-bold transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Compass className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
                  <span>{isLocating ? 'Konum Alınıyor...' : 'Konum İznini Aç & En Yakınları Listele'}</span>
                </button>
              </div>
            ) : (
              <div className="p-3 bg-emerald-50/90 rounded-xl border border-emerald-200 flex items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-xs font-bold text-emerald-950">
                    📍 Konumunuz aktif! Mekanlar size olan mesafesine göre en yakından en uzağa sıralandı.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigateTo('discovery')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors"
                  >
                    En Yakınları Gör ({filteredVenues.length}) →
                  </button>
                  <button
                    type="button"
                    onClick={clearLocation}
                    className="text-emerald-700 hover:text-emerald-900 text-xs font-semibold px-2 py-1 cursor-pointer"
                    title="Konumu Sıfırla"
                  >
                    ✕ Sıfırla
                  </button>
                </div>
              </div>
            )}

            {/* Search Category Tabs (Natural Filtering) */}
            <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab('pass')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all min-h-[40px] ${
                  activeTab === 'pass'
                    ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-800'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-brand-orange fill-brand-orange" />
                <span>Listco Pass (Bireysel Masa)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('meeting')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all min-h-[40px] ${
                  activeTab === 'meeting'
                    ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-800'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-blue-500" />
                <span>Toplantı Odası (Saatlik)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ready_office')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all min-h-[40px] ${
                  activeTab === 'ready_office'
                    ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-800'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Hazır Ofis (Ekip & Şirket)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('virtual_office')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all min-h-[40px] ${
                  activeTab === 'virtual_office'
                    ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-800'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                <span>Sanal Ofis (Yasal Adres)</span>
              </button>
            </div>

            {/* Smart Search Inputs Form Grid */}
            <form onSubmit={handleSearchSubmit} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                {/* Real-time Text Search Input: Branch Name, Neighborhood or Metro */}
                <div className={`${activeTab === 'ready_office' || activeTab === 'meeting' ? 'md:col-span-4' : 'md:col-span-6'} bg-slate-50 hover:bg-slate-100/90 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-orange/40 rounded-xl p-2.5 px-3.5 transition-all border border-slate-200/70`}>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Şube Adı, Semt veya Metro
                  </label>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Search className="w-4 h-4 text-brand-orange shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Örn: Workinton, Kolektif, Levent, Kadıköy, ODTÜ..."
                      className="w-full bg-transparent border-none text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="text-slate-400 hover:text-slate-600 text-xs px-1"
                        aria-label="Aramayı Temizle"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {/* Şehir Seçimi (Right Dropdown strictly for City selection) */}
                <div className={`${activeTab === 'ready_office' || activeTab === 'meeting' ? 'md:col-span-3' : 'md:col-span-3'} bg-slate-50 hover:bg-slate-100/90 rounded-xl p-2.5 px-3.5 transition-colors border border-slate-200/70`}>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Şehir Seçimi
                  </label>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                    <select
                      value={searchCity}
                      onChange={(e) => setSearchCity(e.target.value)}
                      aria-label="Şehir Seçimi"
                      className="w-full bg-transparent border-none text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
                    >
                      <option value="İstanbul">İstanbul (Tümü)</option>
                      <option value="Ankara">Ankara (ODTÜ, Çankaya)</option>
                      <option value="İzmir">İzmir (Alsancak, Çınarlı)</option>
                      <option value="Bursa">Bursa (Nilüfer)</option>
                      <option value="Antalya">Antalya (Muratpaşa)</option>
                      <option value="Eskişehir">Eskişehir (Tepebaşı)</option>
                      <option value="Tümü">Tüm Şehirler (250+ Şube)</option>
                    </select>
                  </div>
                </div>

                {/* Dynamic Capacity Picker: ONLY visible for Hazır Ofis & Toplantı Odası */}
                {(activeTab === 'ready_office' || activeTab === 'meeting') && (
                  <div className="md:col-span-2 bg-slate-50 hover:bg-slate-100/90 rounded-xl p-2.5 px-3.5 transition-colors border border-slate-200/70 animate-in fade-in duration-200">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Kişi Sayısı
                    </label>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Users className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <select
                        value={teamCapacity}
                        onChange={(e) => setTeamCapacity(e.target.value)}
                        className="w-full bg-transparent border-none text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
                      >
                        <option value="all">Kapasite (Tümü)</option>
                        <option value="1-4">1 - 4 Kişilik</option>
                        <option value="5-10">5 - 10 Kişilik</option>
                        <option value="10-25">10 - 25 Kişilik</option>
                        <option value="25+">25+ Kişi (Geniş Ekip)</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Primary Search Submit & Quick Map CTA */}
                <div className={`${activeTab === 'ready_office' || activeTab === 'meeting' ? 'md:col-span-3' : 'md:col-span-3'} flex items-center gap-2`}>
                  <button
                    type="submit"
                    className="flex-1 py-3.5 rounded-xl bg-brand-orange hover:bg-orange-600 active:scale-[0.99] text-white font-display text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all min-h-[46px]"
                  >
                    <Search className="w-4 h-4" />
                    <span>Mekanları Listele</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenMap}
                    title="Mekanları haritada görüntüle"
                    className="px-3 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center transition-colors min-h-[46px]"
                  >
                    <span>🗺️</span>
                  </button>
                </div>
              </div>

              {/* Geolocation Quick Trigger & Popular District Fallbacks */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await requestLocation();
                      if (ok) {
                        navigateTo('discovery');
                      }
                    }}
                    disabled={isLocating}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-xs border border-emerald-200 transition-all shadow-2xs cursor-pointer"
                  >
                    <Compass className={`w-3.5 h-3.5 text-emerald-600 ${isLocating ? 'animate-spin' : ''}`} />
                    <span>{isLocating ? 'Konum Alınıyor...' : userLocation ? '📍 Konumunuza Göre Sıralı' : '📍 Yakınımdaki Ofisleri Bul'}</span>
                  </button>

                  <span className="text-[11px] text-slate-400 mx-1">veya hızlı semt:</span>
                  {[
                    { label: 'Levent', lat: 41.0782, lng: 29.0125 },
                    { label: 'Maslak', lat: 41.1124, lng: 29.0212 },
                    { label: 'Kadıköy', lat: 40.9901, lng: 29.0289 },
                    { label: 'Ataşehir', lat: 40.9833, lng: 29.1167 },
                    { label: 'Çankaya', lat: 39.8912, lng: 32.8541 }
                  ].map((dst) => (
                    <button
                      key={dst.label}
                      type="button"
                      onClick={() => {
                        setUserLocationManual({ lat: dst.lat, lng: dst.lng }, dst.label);
                        navigateTo('discovery');
                      }}
                      className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      {dst.label}
                    </button>
                  ))}
                </div>

                <span className="text-[11px] text-slate-400 hidden lg:inline">
                  {userLocation ? 'Mekanlar mesafeye göre listeleniyor' : 'Tek tıkla konumunuza en yakın alanları listeleyin'}
                </span>
              </div>

              {/* Dynamic Feature Sub-bar & Subscription Boost Callout */}
              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                {activeTab === 'pass' && (
                  <p className="text-slate-600 flex items-center gap-1.5 text-[11px]">
                    <span className="text-brand-orange font-bold">⚡ Listco Pass:</span>
                    <span>Rezervasyona gerek yok. Kapıya gidin, turnikeden QR ile anında geçin.</span>
                  </p>
                )}
                {activeTab === 'meeting' && (
                  <p className="text-slate-600 flex items-center gap-1.5 text-[11px]">
                    <span className="text-blue-600 font-bold">🎯 Toplantı Odaları:</span>
                    <span>Projeksiyon, fiber Wi-Fi, sınırsız Nespresso kahve ve ikramlar dahil.</span>
                  </p>
                )}
                {activeTab === 'ready_office' && (
                  <p className="text-slate-600 flex items-center gap-1.5 text-[11px]">
                    <span className="text-emerald-700 font-bold">🏢 Hazır Ofisler:</span>
                    <span>Özel kapalı oda, şirket tabelası, mobilyalı teslimat, depozitosuz esnek kiralama.</span>
                  </p>
                )}
                {activeTab === 'virtual_office' && (
                  <p className="text-slate-600 flex items-center gap-1.5 text-[11px]">
                    <span className="text-purple-700 font-bold">🏛️ Sanal Ofis:</span>
                    <span>Prestijli plazalarda yasal vergi adresi, kargo karşılama ve stopajsız tek fatura.</span>
                  </p>
                )}

                {/* Direct Subscription Callout Link */}
                <button
                  type="button"
                  onClick={() => navigateTo('pricing')}
                  className="font-bold text-brand-orange hover:text-orange-600 hover:underline flex items-center gap-1 text-[11px] shrink-0 self-start sm:self-auto"
                >
                  <span>💡 Listco Pass Abonelik Avantajlarını Gör</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* VALUE PROPOSITION STRIP (AVANTAJLAR) */}
      <section className="max-w-[1240px] mx-auto px-4 -mt-6 sm:-mt-8 relative z-20">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-lg grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          <div className="flex items-start gap-3.5 pt-4 md:pt-0">
            <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center text-brand-orange shrink-0 mt-0.5">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">Tek Abonelik, 250+ Ofis</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                Şirketiniz veya ekibiniz için sabit kira ödemeyin; Türkiye genelindeki tüm anlaşmalı coworking alanlarına tek üyelikle erişin.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 pt-4 md:pt-0 md:pl-6">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 mt-0.5">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">Toplantı Odası & Hazır Ofis</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                Müşteri görüşmeleriniz için saatlik prestijli toplantı odaları ve yasal şirket adresi kiralayın.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 pt-4 md:pt-0 md:pl-6">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">Tek Fatura & Dinamik Kota</h3>
              <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                Tüm çalışanlarınızın kullanımını tek kurumsal faturada toplayın, dilediğiniz an kişi ekleyip çıkarın.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SUBSCRIPTION MODEL SHOWCASE (ABONELİK ODAKLI ÇALIŞMA MODELİ) */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-6 sm:p-10 text-white relative overflow-hidden shadow-xl border border-slate-700/60">
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-orange/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold border border-orange-500/30">
                <Zap className="w-3.5 h-3.5 text-brand-orange fill-brand-orange" />
                <span>Tek Abonelikle 250+ Ofise Sınırsız Erişim</span>
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Her Mekana Ayrı Kira Ödemeyin, <br className="hidden sm:inline" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-orange to-amber-300">
                  Listco Pass Aboneliğiyle
                </span> Özgürce Çalışın.
              </h2>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                İster bağımsız bir profesyonel olun, ister 50 kişilik hibrit bir ekip; geleneksel sabit ofis kiralarına ve sözleşmelerine bağlı kalmadan Türkiye'nin en prestijli coworking şubelerine tek bir üyelikle hemen geçin.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
                <div className="flex items-center gap-2 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Sıfır Depozito & Taahhüt</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Tüm Şubelerde Barista Kahve</span>
                </div>
                <div className="flex items-center gap-2 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Tek Kurumsal Fatura</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <button
                onClick={() => navigateTo('pricing')}
                className="px-6 py-4 rounded-xl bg-brand-orange hover:bg-orange-600 active:scale-[0.99] text-white font-display text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>Listco Pass Paketlerini İncele</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigateTo('checkout')}
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-display text-xs font-bold flex items-center justify-center gap-2 transition-all"
              >
                <Building2 className="w-4 h-4 text-brand-orange" />
                <span>B2B Ekip & Şirket Teklifi Al</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FLASH DEALS (SICAK FIRSATLAR) TICKER SECTION */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-brand-orange uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Günün Fırsatları</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Sıcak Fırsatlar & Son Dakika İndirimleri
            </h2>
          </div>
          <div className="flex items-center gap-2 bg-orange-50 text-orange-950 px-4 py-2 rounded-xl border border-orange-200 text-xs font-bold self-start sm:self-auto">
            <Clock className="w-4 h-4 text-brand-orange" />
            <span>Kalan Süre: {formatDealTime(dealSeconds)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_HOT_DEALS.map((deal) => (
            <div
              key={deal.id}
              onClick={() => navigateTo('detail', deal.venueId)}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all cursor-pointer group"
            >
              <div className="relative aspect-video bg-slate-100">
                <ImageWithFallback
                  src={deal.imageUrl}
                  alt={deal.venueName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-brand-orange text-white text-xs font-black px-2.5 py-1 rounded-full shadow-sm">
                  %{deal.discountPercent} İNDİRİM
                </div>
                <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                  {deal.tag}
                </div>
              </div>

              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{deal.category}</span>
                  <span className="font-bold text-slate-700">{deal.dealType}</span>
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">{deal.venueName}</h3>
                <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-xs text-slate-400 line-through">
                      {formatPrice(deal.originalPrice)}
                    </span>
                    <span className="font-display text-xl font-black text-brand-orange ml-2">
                      {formatPrice(deal.discountedPrice)}
                    </span>
                    <span className="text-[11px] text-slate-400"> /{deal.unit}</span>
                  </div>
                  <button className="text-xs font-bold text-slate-900 hover:text-brand-orange flex items-center gap-1">
                    <span>Hemen Yakala</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED VENUES (POPÜLER MEKANLAR) */}
      <section className="bg-white py-12 sm:py-14 border-t border-b border-slate-200/80">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Öne Çıkan Şubeler
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                En Çok Tercih Edilen Coworking Alanları
              </h2>
            </div>
            <button
              onClick={() => navigateTo('discovery')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-orange hover:text-orange-600"
            >
              <span>Tüm 250+ Mekanı Gör</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MOCK_VENUES.slice(0, 3).map((venue) => (
              <div
                key={venue.id}
                onClick={() => navigateTo('detail', venue.id)}
                className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all cursor-pointer group bg-white flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <ImageWithFallback
                      src={venue.coverImage}
                      alt={venue.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-slate-900/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Zap className="w-3 h-3 text-brand-orange" />
                      Listco Pass
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-800 flex items-center justify-between shadow-xs">
                      <span>{venue.speedtestMbps} Mbps Fiber</span>
                      <span className="text-emerald-700 font-bold">{venue.availableHotDesks} Boş Masa</span>
                    </div>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{venue.shortLocation}</span>
                      <span className="font-bold text-amber-500 flex items-center gap-1">
                        ★ {venue.rating} ({venue.reviewCount})
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-brand-orange transition-colors">
                      {venue.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-1">{venue.perks.join(' · ')}</p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    Turnike Doğrulanmış
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange group-hover:text-orange-600 transition-colors">
                    <span>Listco Pass ile Masanı Aç</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS (NASIL ÇALIŞIR) */}
      <section className="py-12 sm:py-16 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
          3 Adımda Masanızda Çalışmaya Başlayın
        </h2>
        <p className="text-slate-500 text-sm max-w-xl mx-auto mb-10">
          Geleneksel sözleşmeler, depozitolar ve telefon görüşmelerine veda edin.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-brand-orange font-display text-lg font-extrabold flex items-center justify-center mx-auto">
              01
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">Mekanını Seç</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Konumuna ve ihtiyacına en uygun şubeyi anlık doluluk ve internet hızına göre haritada keşfet.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 font-display text-lg font-extrabold flex items-center justify-center mx-auto">
              02
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">Turnikeden QR ile Geç</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Mekana vardığında telefonundaki 5 dakikalık canlı turnike kodunu okut; kapı saniyeler içinde açılsın.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 font-display text-lg font-extrabold flex items-center justify-center mx-auto">
              03
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">Masanı Kap & Üret</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Ergonomik sandalyeni seç, gigabit Wi-Fi'a bağlan ve ücretsiz barista kahveni yudumlayarak çalış.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
