import React, { useState, useEffect, useRef } from 'react';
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
import { MOCK_HOT_DEALS } from '../data/mockData';
import { useSEO } from '../hooks/useSEO';
import { LocationPermissionModal } from '../components/common/LocationPermissionModal';
import { TURKEY_LOCATIONS } from '../data/locationsData';
import { ChevronDown } from 'lucide-react';

export const HomePage: React.FC = () => {
  useSEO({
    title: 'listco.work | Türkiye Genelinde 250+ Coworking, Toplantı Odası & Listco Pass',
    description: 'Tek abonelikle tüm Türkiye\'de coworking alanlarına, saatlik toplantı odalarına ve hazır ofislere anında QR turnikeyle erişin. Şirketler için tek faturalı kurumsal hibrit çalışma çözümü.',
    canonicalPath: '/'
  });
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
    filteredVenues,
    venues
  } = useApp();

  const [activeTab, setActiveTab] = useState<'pass' | 'meeting' | 'ready_office' | 'virtual_office'>('pass');
  const [searchCity, setSearchCity] = useState('Tüm Türkiye');
  const [searchQuery, setSearchQuery] = useState('');
  const [teamCapacity, setTeamCapacity] = useState('all');
  const [dealSeconds, setDealSeconds] = useState<number>(4320);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  // WeWork Interactive Location Dropdown State
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const locationDropdownRef = useRef<HTMLDivElement | null>(null);
  const [selectedCityTab, setSelectedCityTab] = useState('İstanbul');
  const [dropdownSearch, setDropdownSearch] = useState('');

  useEffect(() => {
    if (!isLocationDropdownOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        locationDropdownRef.current &&
        !locationDropdownRef.current.contains(event.target as Node)
      ) {
        setIsLocationDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isLocationDropdownOpen]);

  const getVenueCountForLocation = (city: string, district?: string) => {
    return venues.filter((v) => {
      if (city !== 'Tüm Türkiye' && v.city !== city) return false;
      if (district && !v.district.toLowerCase().includes(district.toLowerCase()) && !v.name.toLowerCase().includes(district.toLowerCase()) && !v.address.toLowerCase().includes(district.toLowerCase())) return false;
      return true;
    }).length;
  };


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
      {/* HERO SECTION WITH WEWORK-STYLE RADICAL SEARCH UX */}
      <section className="relative z-30 w-full bg-slate-900 py-12 lg:py-24 text-white">
        {/* Immersive Workspace Architectural Backdrop */}
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <div
            className="absolute inset-0 w-full h-full bg-cover bg-center opacity-35"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1920&q=80')`
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/60 to-transparent"></div>
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative z-30 w-full flex flex-col items-center lg:items-start justify-center">
          {/* Floating Ultra-Clean Search Console */}
          <div className="w-full max-w-2xl bg-white text-slate-900 rounded-[28px] p-6 sm:p-9 shadow-2xl transition-all text-left overflow-visible relative z-30">
            
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-800 mb-5 shadow-sm text-xs font-bold">
              <Sparkles className="w-4 h-4 text-brand-orange" />
              <span>Türkiye Genelinde 250+ Prestijli Çalışma Alanı</span>
            </div>

            {/* Headline & Subtitle */}
            <h1 className="font-display text-2xl sm:text-[38px] sm:leading-[46px] text-slate-900 font-extrabold tracking-tight mb-3">
              Siz İşinize Odaklanın, Mekanı Biz Ayarlayalım.
            </h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Freelancer'lardan kurumsal ekiplere kadar, çalışma tarzınıza en uygun esnek ofis çözümlerini keşfedin.
            </p>

            {/* Step 1: WeWork-Style Workspace Type Selector */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">ÇALIŞMA MODELİ SEÇİN</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {/* 1. Listco Pass */}
                <button
                  type="button"
                  onClick={() => setActiveTab('pass')}
                  className={`relative flex flex-col items-center justify-center p-3 sm:py-3.5 rounded-xl transition-all text-center group ${
                    activeTab === 'pass'
                      ? 'bg-orange-50/80 border-2 border-brand-orange shadow-sm'
                      : 'bg-slate-50 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {activeTab === 'pass' && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-orange"></span>}
                  <Zap className={`w-6 h-6 mb-1 ${activeTab === 'pass' ? 'text-brand-orange' : 'text-slate-500'}`} />
                  <span className="text-xs font-bold text-slate-900 leading-tight">Listco Pass</span>
                  <span className="text-[10px] text-slate-500 mt-0.5 font-medium">Paylaşımlı Masa</span>
                </button>

                {/* 2. Hazır Ofis */}
                <button
                  type="button"
                  onClick={() => setActiveTab('ready_office')}
                  className={`relative flex flex-col items-center justify-center p-3 sm:py-3.5 rounded-xl transition-all text-center group ${
                    activeTab === 'ready_office'
                      ? 'bg-orange-50/80 border-2 border-brand-orange shadow-sm'
                      : 'bg-slate-50 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {activeTab === 'ready_office' && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-orange"></span>}
                  <Building2 className={`w-6 h-6 mb-1 ${activeTab === 'ready_office' ? 'text-brand-orange' : 'text-slate-500'}`} />
                  <span className="text-xs font-bold text-slate-900 leading-tight">Hazır Ofis</span>
                  <span className="text-[10px] text-slate-500 mt-0.5 font-medium">Ekip & Şirket</span>
                </button>

                {/* 3. Toplantı Odası */}
                <button
                  type="button"
                  onClick={() => setActiveTab('meeting')}
                  className={`relative flex flex-col items-center justify-center p-3 sm:py-3.5 rounded-xl transition-all text-center group ${
                    activeTab === 'meeting'
                      ? 'bg-orange-50/80 border-2 border-brand-orange shadow-sm'
                      : 'bg-slate-50 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {activeTab === 'meeting' && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-orange"></span>}
                  <Users className={`w-6 h-6 mb-1 ${activeTab === 'meeting' ? 'text-brand-orange' : 'text-slate-500'}`} />
                  <span className="text-xs font-bold text-slate-900 leading-tight">Toplantı Odası</span>
                  <span className="text-[10px] text-slate-500 mt-0.5 font-medium">Saatlik & Günlük</span>
                </button>

                {/* 4. Sanal Ofis */}
                <button
                  type="button"
                  onClick={() => setActiveTab('virtual_office')}
                  className={`relative flex flex-col items-center justify-center p-3 sm:py-3.5 rounded-xl transition-all text-center group ${
                    activeTab === 'virtual_office'
                      ? 'bg-orange-50/80 border-2 border-brand-orange shadow-sm'
                      : 'bg-slate-50 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {activeTab === 'virtual_office' && <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-orange"></span>}
                  <ShieldCheck className={`w-6 h-6 mb-1 ${activeTab === 'virtual_office' ? 'text-brand-orange' : 'text-slate-500'}`} />
                  <span className="text-xs font-bold text-slate-900 leading-tight">Sanal Ofis</span>
                  <span className="text-[10px] text-slate-500 mt-0.5 font-medium">Yasal Adres</span>
                </button>
              </div>
            </div>

            {/* Step 2: WeWork Pure Style Location Dropdown & Search */}
            <form onSubmit={handleSearchSubmit} className="space-y-3 relative">
              <div className="relative bg-slate-100 rounded-2xl shadow-inner p-2 flex flex-col sm:flex-row items-center gap-2 border border-slate-200">
                
                {/* Clickable Location Trigger */}
                <div ref={locationDropdownRef} className="relative w-full z-40">
                  <div
                    onClick={() => setIsLocationDropdownOpen(!isLocationDropdownOpen)}
                    className="flex items-center justify-between w-full px-3 py-2 sm:py-2.5 cursor-pointer hover:bg-slate-200/60 rounded-xl transition-colors select-none"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <MapPin className="w-5 h-5 text-brand-orange flex-shrink-0" />
                      <div className="flex flex-col text-left min-w-0">
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                          KONUM VEYA KAMPÜS
                        </span>
                        <span className="text-sm sm:text-base text-slate-900 font-bold truncate">
                          {searchQuery ? `${searchCity}, ${searchQuery}` : searchCity}
                        </span>
                      </div>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isLocationDropdownOpen ? 'rotate-180' : ''}`} />
                  </div>

                  {/* WeWork Pure Dropdown Popover */}
                  {isLocationDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-slate-200 z-[60] py-2 max-h-72 overflow-y-auto text-slate-900 text-xs font-medium">
                      
                      {/* Tüm Türkiye */}
                      <div
                        onClick={() => {
                          setSearchCity('Tüm Türkiye');
                          setSearchQuery('');
                          setIsLocationDropdownOpen(false);
                        }}
                        className="px-4 py-2.5 hover:bg-orange-50 hover:text-brand-orange font-bold cursor-pointer transition-colors border-b border-slate-100"
                      >
                        Tüm Türkiye
                      </div>

                      {/* İstanbul */}
                      <div className="py-1">
                        <div
                          onClick={() => {
                            setSearchCity('İstanbul');
                            setSearchQuery('');
                            setIsLocationDropdownOpen(false);
                          }}
                          className="px-4 py-2 font-bold text-slate-900 hover:bg-orange-50 hover:text-brand-orange cursor-pointer transition-colors"
                        >
                          İstanbul
                        </div>
                        <div className="pl-4 space-y-0.5">
                          {['Tümü (İstanbul)', 'Levent', 'Maslak', 'Kadıköy', 'Beşiktaş', 'Ataşehir', 'Şişli'].map((item) => (
                            <div
                              key={item}
                              onClick={() => {
                                setSearchCity('İstanbul');
                                setSearchQuery(item === 'Tümü (İstanbul)' ? '' : item);
                                setIsLocationDropdownOpen(false);
                              }}
                              className="px-4 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer transition-colors rounded-lg"
                            >
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Ankara */}
                      <div className="py-1 border-t border-slate-100">
                        <div
                          onClick={() => {
                            setSearchCity('Ankara');
                            setSearchQuery('');
                            setIsLocationDropdownOpen(false);
                          }}
                          className="px-4 py-2 font-bold text-slate-900 hover:bg-orange-50 hover:text-brand-orange cursor-pointer transition-colors"
                        >
                          Ankara
                        </div>
                        <div className="pl-4 space-y-0.5">
                          {['Tümü (Ankara)', 'Çankaya', 'Söğütözü', 'ODTÜ'].map((item) => (
                            <div
                              key={item}
                              onClick={() => {
                                setSearchCity('Ankara');
                                setSearchQuery(item === 'Tümü (Ankara)' ? '' : item);
                                setIsLocationDropdownOpen(false);
                              }}
                              className="px-4 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer transition-colors rounded-lg"
                            >
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* İzmir */}
                      <div className="py-1 border-t border-slate-100">
                        <div
                          onClick={() => {
                            setSearchCity('İzmir');
                            setSearchQuery('');
                            setIsLocationDropdownOpen(false);
                          }}
                          className="px-4 py-2 font-bold text-slate-900 hover:bg-orange-50 hover:text-brand-orange cursor-pointer transition-colors"
                        >
                          İzmir
                        </div>
                        <div className="pl-4 space-y-0.5">
                          {['Tümü (İzmir)', 'Alsancak', 'Bayraklı'].map((item) => (
                            <div
                              key={item}
                              onClick={() => {
                                setSearchCity('İzmir');
                                setSearchQuery(item === 'Tümü (İzmir)' ? '' : item);
                                setIsLocationDropdownOpen(false);
                              }}
                              className="px-4 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer transition-colors rounded-lg"
                            >
                              {item}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Bursa */}
                      <div className="py-1 border-t border-slate-100">
                        <div
                          onClick={() => {
                            setSearchCity('Bursa');
                            setSearchQuery('Nilüfer');
                            setIsLocationDropdownOpen(false);
                          }}
                          className="px-4 py-2 font-bold text-slate-900 hover:bg-orange-50 hover:text-brand-orange cursor-pointer transition-colors flex items-center justify-between"
                        >
                          <span>Bursa</span>
                          <span className="text-slate-400 font-normal pr-2">Nilüfer</span>
                        </div>
                      </div>

                      {/* Antalya */}
                      <div className="py-1 border-t border-slate-100">
                        <div
                          onClick={() => {
                            setSearchCity('Antalya');
                            setSearchQuery('');
                            setIsLocationDropdownOpen(false);
                          }}
                          className="px-4 py-2 font-bold text-slate-900 hover:bg-orange-50 hover:text-brand-orange cursor-pointer transition-colors flex items-center justify-between"
                        >
                          <span>Antalya</span>
                          <span className="text-slate-400 font-normal pr-2">Muratpaşa · Konyaaltı</span>
                        </div>
                      </div>

                      {/* Muğla */}
                      <div className="py-1 border-t border-slate-100">
                        <div
                          onClick={() => {
                            setSearchCity('Muğla');
                            setSearchQuery('Bodrum');
                            setIsLocationDropdownOpen(false);
                          }}
                          className="px-4 py-2 font-bold text-slate-900 hover:bg-orange-50 hover:text-brand-orange cursor-pointer transition-colors flex items-center justify-between"
                        >
                          <span>Muğla</span>
                          <span className="text-slate-400 font-normal pr-2">Bodrum</span>
                        </div>
                      </div>

                      {/* Adana */}
                      <div className="py-1 border-t border-slate-100">
                        <div
                          onClick={() => {
                            setSearchCity('Adana');
                            setSearchQuery('');
                            setIsLocationDropdownOpen(false);
                          }}
                          className="px-4 py-2 font-bold text-slate-900 hover:bg-orange-50 hover:text-brand-orange cursor-pointer transition-colors flex items-center justify-between"
                        >
                          <span>Adana</span>
                          <span className="text-slate-400 font-normal pr-2">Seyhan · Çukurova</span>
                        </div>
                      </div>

                      {/* Gaziantep */}
                      <div className="py-1 border-t border-slate-100">
                        <div
                          onClick={() => {
                            setSearchCity('Gaziantep');
                            setSearchQuery('');
                            setIsLocationDropdownOpen(false);
                          }}
                          className="px-4 py-2 font-bold text-slate-900 hover:bg-orange-50 hover:text-brand-orange cursor-pointer transition-colors flex items-center justify-between"
                        >
                          <span>Gaziantep</span>
                          <span className="text-slate-400 font-normal pr-2">Şehitkamil · Şahinbey</span>
                        </div>
                      </div>

                    </div>
                  )}
                </div>

                {/* Submit Search Button */}
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-brand-orange hover:bg-orange-600 text-white px-7 py-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-xl transition-all flex-shrink-0 group cursor-pointer"
                >
                  <span>Mekanları Bul</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </form>

          </div>
        </div>
      </section>

      {/* B2B CORPORATE / ACCESS STRIP */}
      <section className="w-full bg-slate-100 py-6 border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-orange text-white flex items-center justify-center flex-shrink-0 shadow-md">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                Şirketiniz İçin Tek Kart, Sınırsız Ofis Özgürlüğü
              </h2>
              <p className="text-xs text-slate-600">
                Tüm çalışanlarınıza esnek çalışma modelinde 81 ilde geçerli paylaşımlı çalışma hakkı tanıyın.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0 w-full md:w-auto">
            <button
              type="button"
              onClick={() => navigateTo('checkout')}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-900 text-xs font-semibold shadow-xs transition-all flex items-center gap-2 border border-slate-200 cursor-pointer"
            >
              <span>Tasarruf Hesapla</span>
              <span>🧮</span>
            </button>
              <button
                type="button"
                onClick={() => navigateTo('checkout')}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-xs transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Kurumsal Teklif Al</span>
                <ArrowRight className="w-4 h-4" />
              </button>
          </div>
        </div>
      </section>

      {/* VALUE PROPOSITION STRIP (AVANTAJLAR) */}
      <section className="max-w-[1240px] mx-auto px-4 -mt-6 sm:-mt-8 relative z-10">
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
                <span>Kurumsal Teklif Al</span>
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
            {venues.slice(0, 3).map((venue) => (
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
                      <span>Yüksek Hızlı Fiber Wi-Fi</span>
                      <span className="text-emerald-700 font-bold">Müsaitlik: Uygun</span>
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
                    Listco Pass Geçerli
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange group-hover:text-orange-600 transition-colors">
                    <span>Şubeyi İncele</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VENUE OWNER & PARTNER B2B CALLOUT CARD */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-6 sm:p-10 text-white relative overflow-hidden shadow-xl border border-slate-700/60 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="space-y-3 max-w-2xl relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold border border-orange-500/30">
              <Building2 className="w-3.5 h-3.5 text-brand-orange" />
              <span>Mekan Sahipleri & İşletmeciler İçin</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Coworking Alanınızı, Otel Lobinizi veya Toplantı Odalarınızı listco.work Ağına Katın
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Binlerce kurumsal şirket çalışanı ve dijital göçebe boş masalarınızı doldursun, turnike QR geçişleriyle sıfır operasyonel yükle aylık düzenli gelir elde edin.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 relative z-10 w-full sm:w-auto">
            <button
              onClick={() => navigateTo('onboarding')}
              className="px-6 py-3.5 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
            >
              <span>Yeni Mekan Başvurusu Yap</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigateTo('is-ortakligi-portali')}
              className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 font-display text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-orange-400" />
              <span>İş Ortağı Portal Girişi</span>
            </button>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS (NASIL ÇALIŞIR) */}
      <section className="py-12 sm:py-16 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
          3 Adımda Çalışmaya Başlayın
        </h2>
        <p className="text-slate-500 text-sm max-w-xl mx-auto mb-10">
          Geleneksel ofis sözleşmeleri, depozitolar ve uzun onay süreçleri olmadan esnek çalışın.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-brand-orange font-display text-lg font-extrabold flex items-center justify-center mx-auto">
              01
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">Mekanını Seç</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Konumuna ve çalışma ihtiyaçlarına en uygun şubeyi Türkiye genelindeki ağımızda keşfet.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 font-display text-lg font-extrabold flex items-center justify-center mx-auto">
              02
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">QR Kod ile Giriş Yap</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Mekana vardığında telefonundaki Listco Pass QR kodunu danışmada göster ve hemen giriş yap.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 font-display text-lg font-extrabold flex items-center justify-center mx-auto">
              03
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">İşine Odaklan</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Ergonomik masanı seç, yüksek hızlı fiber Wi-Fi ağına bağlan ve barista kahveni yudumlayarak çalış.
            </p>
          </div>
        </div>
      </section>

      {/* Google Maps style Location Permission Modal */}
      <LocationPermissionModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onAllow={async () => {
          setIsLocationModalOpen(false);
          const ok = await requestLocation();
          if (ok) {
            navigateTo('discovery');
          }
        }}
      />
    </div>
  );
};
