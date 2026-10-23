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
  QrCode
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { MOCK_VENUES, MOCK_HOT_DEALS } from '../data/mockData';

export const HomePage: React.FC = () => {
  const { navigateTo, setSelectedVenueId, setFilters, filters, t } = useApp();

  const [activeTab, setActiveTab] = useState<'pass' | 'meeting' | 'office'>('pass');
  const [searchCity, setSearchCity] = useState('İstanbul');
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
      city: searchCity
    });
    navigateTo('discovery');
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      {/* HERO SECTION with architectural ambient backdrop */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white pt-16 pb-28 px-4 sm:px-6 lg:px-8">
        {/* Ambient glow lights */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-brand-orange/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-48 right-10 w-[300px] h-[300px] bg-blue-600/10 rounded-full blur-[90px] pointer-events-none" />

        <div className="max-w-[1240px] mx-auto relative z-10 text-center space-y-6">
          {/* Multisport tag */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-slate-200 border border-white/15">
            <span className="w-2 h-2 rounded-full bg-brand-orange animate-ping" />
            <span>{t('heroTag')}</span>
          </div>

          {/* Monumental Headline */}
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto">
            {t('heroTitle1')} <br />
            <span className="text-brand-orange">{t('heroTitle2')}</span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto font-light leading-relaxed">
            {t('heroDesc')}
          </p>

          {/* Floating Glassmorphic Search & Booking Bar */}
          <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-xl rounded-2xl p-4 sm:p-5 shadow-2xl text-left border border-white/20 mt-8">
            {/* Search Category Tabs */}
            <div className="flex flex-wrap items-center gap-2 mb-4 pb-3 border-b border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab('pass')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all min-h-[44px] ${
                  activeTab === 'pass'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-brand-orange fill-brand-orange" />
                <span>{t('tabInstantPass')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('meeting')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all min-h-[44px] ${
                  activeTab === 'meeting'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-blue-500" />
                <span>{t('tabMeetingRoom')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('office')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all min-h-[44px] ${
                  activeTab === 'office'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('tabReadyOffice')}</span>
              </button>
            </div>

            {/* Inputs Row */}
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* Lokasyon */}
              <div className="md:col-span-4 bg-slate-50 hover:bg-slate-100 rounded-xl p-2.5 px-4 transition-colors">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {t('locationLabel')}
                </label>
                <select
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                  className="w-full bg-transparent border-none text-xs font-bold text-slate-900 focus:outline-none cursor-pointer mt-0.5"
                >
                  <option value="İstanbul">İstanbul (Levent, Maslak, Kadıköy)</option>
                  <option value="Ankara">Ankara (Çankaya, ODTÜ)</option>
                  <option value="İzmir">İzmir (Alsancak, Konak)</option>
                  <option value="Tümü">Tüm Şehirler (250+ Şube)</option>
                </select>
              </div>

              {/* Tarih / Hemen Giriş */}
              <div className="md:col-span-3 bg-slate-50 hover:bg-slate-100 rounded-xl p-2.5 px-4 transition-colors">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {t('timeLabel')}
                </label>
                <div className="flex items-center gap-1.5 mt-0.5 text-xs font-bold text-slate-900">
                  <Clock className="w-3.5 h-3.5 text-brand-orange" />
                  <span>{t('todayInstant')}</span>
                </div>
              </div>

              {/* Kişi & Model */}
              <div className="md:col-span-3 bg-slate-50 hover:bg-slate-100 rounded-xl p-2.5 px-4 transition-colors">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {t('modelLabel')}
                </label>
                <div className="flex items-center gap-1.5 mt-0.5 text-xs font-bold text-slate-900">
                  <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('turnstileQr')}</span>
                </div>
              </div>

              {/* Search CTA Button */}
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-xs font-bold flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg transition-all min-h-[44px]"
                >
                  <Search className="w-4 h-4" />
                  <span>{t('findSpace')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* QUICK VALUE PROPOSITIONS STRIP */}
      <section className="max-w-[1240px] mx-auto px-4 -mt-10 relative z-20">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-lg grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100">
          <div className="flex items-center gap-4 pt-4 md:pt-0">
            <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-brand-orange shrink-0">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">3 Saniyede Turnike Geçişi</h3>
              <p className="text-xs text-slate-500">Resepsiyonda beklemeden QR ile kapıdan anında girin.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
              <Wifi className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">Doğrulanmış Gigabit Fiber</h3>
              <p className="text-xs text-slate-500">Kesintisiz 800+ Mbps indirme hızı ve yedekli hatlar.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
              <Coffee className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">Ücretsiz Barista İkramları</h3>
              <p className="text-xs text-slate-500">Her gün taze espresso, latte ve nitelikli çay çeşitleri.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FLASH DEALS (SICAK FIRSATLAR) TICKER SECTION */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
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
                      ₺{deal.originalPrice}
                    </span>
                    <span className="font-display text-xl font-black text-brand-orange ml-2">
                      ₺{deal.discountedPrice}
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
      <section className="bg-white py-16 border-t border-b border-slate-200/80">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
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
                className="rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all cursor-pointer group bg-white"
              >
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <ImageWithFallback
                    src={venue.coverImage}
                    alt={venue.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-slate-900/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Zap className="w-3 h-3 text-brand-orange" />
                    Hemen Giriş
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
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS (NASIL ÇALIŞIR) */}
      <section className="py-20 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
          3 Adımda Masanızda Çalışmaya Başlayın
        </h2>
        <p className="text-slate-500 text-sm max-w-xl mx-auto mb-12">
          Geleneksel sözleşmeler, depozitolar ve telefon görüşmelerine veda edin.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
