import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Wifi,
  Volume2,
  Coffee,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  SlidersHorizontal,
  Map as MapIcon,
  List,
  Sparkles,
  Zap,
  Users,
  Search,
  ExternalLink,
  ShieldCheck,
  Star,
  Eye,
  X,
  Compass
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { Venue } from '../types';
import { useSEO } from '../hooks/useSEO';
import { resolveVenuePassTier, getVenueTierBadgeMeta } from '../utils/tierUtils';

export const DiscoveryPage: React.FC = () => {
  useSEO({
    title: 'Türkiye Geneli Coworking Alanları & Toplantı Odaları | listco.work Keşfet',
    description: 'İstanbul, Ankara, İzmir ve tüm Türkiye\'de 250+ prestijli ortak çalışma alanını, hızlı fiber internetli masaları ve saatlik toplantı odalarını keşfedin.',
    canonicalPath: '/kesfet'
  });
  const {
    filteredVenues,
    selectedVenue,
    setSelectedVenueId,
    navigateTo,
    filters,
    setFilters,
    resetFilters,
    toggleSaveVenue,
    isVenueSaved,
    t,
    requestLocation,
    isLocating,
    userLocation,
    clearLocation,
    formatDistance
  } = useApp();

  // Mobile list vs map toggle (Airbnb style)
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  // Pin popover state on map
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);
  const [selectedMapPin, setSelectedMapPin] = useState<Venue | null>(null);

  // Active image index for each card
  const [activeImageIndexes, setActiveImageIndexes] = useState<Record<string, number>>({});

  const handleNextImage = (venueId: string, max: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIndexes((prev) => ({
      ...prev,
      [venueId]: ((prev[venueId] || 0) + 1) % max
    }));
  };

  const handlePrevImage = (venueId: string, max: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIndexes((prev) => ({
      ...prev,
      [venueId]: ((prev[venueId] || 0) - 1 + max) % max
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-20 flex flex-col">
      {/* Top Search & Filter Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-20 z-40 shadow-xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Quick Filter Inputs */}
            <div className="flex flex-wrap items-center gap-2 flex-1">
              {/* City selector */}
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 transition-colors">
                <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                <select
                  value={filters.city}
                  onChange={(e) => {
                    if (userLocation) clearLocation();
                    setFilters({ ...filters, city: e.target.value });
                  }}
                  aria-label="Şehir Seçimi"
                  className="bg-transparent border-none text-slate-900 font-semibold focus:outline-none cursor-pointer text-xs"
                >
                  <option value="Tüm Türkiye">🇹🇷 Tüm Türkiye (250+ Şube)</option>
                  <option value="İstanbul">İstanbul (Tümü)</option>
                  <option value="Ankara">Ankara</option>
                  <option value="İzmir">İzmir</option>
                  <option value="Bursa">Bursa</option>
                  <option value="Antalya">Antalya</option>
                  <option value="Eskişehir">Eskişehir</option>
                  <option value="Kocaeli">Kocaeli</option>
                  <option value="Muğla">Muğla (Bodrum)</option>
                  <option value="Tümü">Tüm Şehirler</option>
                </select>
              </div>

              {/* Geolocation Button */}
              <button
                type="button"
                onClick={async () => {
                  if (userLocation) {
                    clearLocation();
                  } else {
                    await requestLocation();
                  }
                }}
                disabled={isLocating}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all min-h-[44px] cursor-pointer ${
                  userLocation
                    ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300'
                    : 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100 border border-emerald-200'
                }`}
              >
                <Compass className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
                <span>
                  {isLocating
                    ? 'Konum Alınıyor...'
                    : userLocation
                    ? '📍 Size Göre Sıralı'
                    : '📍 Yakınımdaki Ofisleri Bul'}
                </span>
                {userLocation && (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      clearLocation();
                    }}
                    className="ml-1 text-white/80 hover:text-white px-1 font-bold"
                    title="Konumu Sıfırla"
                  >
                    ✕
                  </span>
                )}
              </button>

              {/* Instant Pass toggle pill */}
              <button
                onClick={() =>
                  setFilters({ ...filters, instantPassOnly: !filters.instantPassOnly })
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all min-h-[44px] ${
                  filters.instantPassOnly
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{t('instantPassOnly')}</span>
              </button>

              {/* Fast Fiber filter */}
              <button
                onClick={() =>
                  setFilters({ ...filters, highSpeedFiber: !filters.highSpeedFiber })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all min-h-[44px] ${
                  filters.highSpeedFiber
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Wifi className="w-3.5 h-3.5 text-blue-500" />
                <span>{t('fastFiber')}</span>
              </button>

              {/* Barista Coffee filter */}
              <button
                onClick={() =>
                  setFilters({ ...filters, baristaCoffee: !filters.baristaCoffee })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all min-h-[44px] ${
                  filters.baristaCoffee
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Coffee className="w-3.5 h-3.5 text-amber-600" />
                <span>{t('baristaCoffee')}</span>
              </button>

              {/* Quiet Pods */}
              <button
                onClick={() =>
                  setFilters({ ...filters, quietBooths: !filters.quietBooths })
                }
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all min-h-[44px] ${
                  filters.quietBooths
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('quietBooths')}</span>
              </button>
            </div>

            {/* Results counter */}
            <div className="flex items-center justify-between md:justify-end gap-3 text-xs text-slate-500">
              <span className="font-medium">
                <strong className="text-slate-900">{filteredVenues.length}</strong> {t('venuesFound')}
              </span>
              {(filters.instantPassOnly ||
                filters.highSpeedFiber ||
                filters.baristaCoffee ||
                filters.quietBooths ||
                filters.query ||
                (filters.passTier && filters.passTier !== 'all') ||
                (filters.workspaceType && filters.workspaceType !== 'all') ||
                (filters.teamSize && filters.teamSize !== 'all')) && (
                <button
                  onClick={resetFilters}
                  className="text-brand-orange hover:underline font-semibold flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  {t('resetFilters')}
                </button>
              )}
            </div>
          </div>

          {/* Paket Katmanı Filter Row */}
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-slate-500 mr-1">Paket Katmanı:</span>
            {[
              { value: 'all', label: 'Tümü' },
              { value: 'standart', label: 'Standart' },
              { value: 'plus', label: 'Plus' },
              { value: 'pro', label: 'Pro' }
            ].map((tierOpt) => {
              const isActive = (filters.passTier || 'all') === tierOpt.value;
              return (
                <button
                  key={tierOpt.value}
                  type="button"
                  onClick={() => setFilters({ ...filters, passTier: tierOpt.value })}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    isActive
                      ? tierOpt.value === 'pro'
                        ? 'bg-slate-900 text-amber-300 border border-amber-400/50 shadow-xs'
                        : tierOpt.value === 'plus'
                        ? 'bg-brand-orange text-white shadow-xs'
                        : 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tierOpt.label}
                </button>
              );
            })}
          </div>

          {/* Active Workspace Category Indicator Banner (if filtered) */}
          {filters.workspaceType && filters.workspaceType !== 'all' && (
            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">Seçili Filtre:</span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white font-bold text-[11px] flex items-center gap-1">
                  {filters.workspaceType === 'pass' && 'Listco Pass'}
                  {filters.workspaceType === 'meeting' && 'Toplantı Odası'}
                  {filters.workspaceType === 'ready_office' && 'Hazır Ofis'}
                  {filters.workspaceType === 'virtual_office' && 'Sanal Ofis'}
                  <button
                    onClick={() => setFilters({ ...filters, workspaceType: 'all', teamSize: 'all' })}
                    className="ml-1 text-slate-300 hover:text-white"
                  >
                    ✕
                  </button>
                </span>
                {filters.teamSize && filters.teamSize !== 'all' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[11px] border border-blue-200">
                    Kapasite: {filters.teamSize} Kişi
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Split Layout: Left List, Right Map */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT LIST COLUMN (Desktop 7 cols, Mobile toggleable) */}
          <div
            className={`lg:col-span-7 flex flex-col gap-6 ${
              mobileView === 'map' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {/* Listco Pass Subscription Boost Banner */}
            <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 rounded-2xl p-4 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5 text-white fill-white" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-white text-sm">
                    Tek Üyelikle Bu Şubelerin Tümüne Sınırsız Girin
                  </h4>
                  <p className="text-orange-100 text-[11px]">
                    Listco Pass aboneliği ile kapılardan turnike QR okutarak rezervasyonsuz geçin.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigateTo('pricing')}
                className="px-4 py-2 bg-slate-950 hover:bg-black text-white rounded-xl font-bold text-xs shrink-0 shadow-xs transition-colors self-start sm:self-auto"
              >
                Abonelik Paketleri →
              </button>
            </div>

            {filteredVenues.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 shadow-xs">
                <p className="font-display text-lg font-bold text-slate-800">
                  Bu kriterlere uygun çalışma alanı bulunamadı.
                </p>
                <p className="text-sm text-slate-500 mt-1 mb-4">
                  Filtreleri esneterek veya yarıçapı genişleterek tekrar deneyin.
                </p>
                <button
                  onClick={resetFilters}
                  className="px-5 py-2.5 bg-slate-900 text-white font-semibold text-sm rounded-xl hover:bg-slate-800 transition-colors"
                >
                  Filtreleri Temizle
                </button>
              </div>
            ) : (
              filteredVenues.map((venue, index) => {
                const imgIdx = activeImageIndexes[venue.id] || 0;
                const images = venue.galleryImages.length > 0 ? venue.galleryImages : [venue.coverImage];
                const currentImg = images[imgIdx] || venue.coverImage;
                const isSelected = selectedVenue.id === venue.id;
                const venueTier = resolveVenuePassTier(venue);
                const tierMeta = getVenueTierBadgeMeta(venueTier);

                return (
                  <article
                    key={venue.id}
                    onClick={() => {
                      setSelectedVenueId(venue.id);
                      setSelectedMapPin(venue);
                    }}
                    className={`bg-white rounded-2xl border transition-all overflow-hidden flex flex-col md:flex-row hover:shadow-lg cursor-pointer ${
                      isSelected
                        ? 'border-brand-orange ring-2 ring-orange-200 shadow-md'
                        : 'border-slate-200/80 shadow-xs'
                    }`}
                  >
                    {/* Carousel / Image Side (Left) */}
                    <div className="relative md:w-5/12 aspect-[4/3] md:aspect-auto shrink-0 bg-slate-100 overflow-hidden group">
                      <ImageWithFallback
                        src={currentImg}
                        alt={venue.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />

                      {/* Tier & Instant Access Badges */}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span
                          className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm backdrop-blur-md ${tierMeta.cardBadgeClass}`}
                        >
                          {tierMeta.label}
                        </span>
                        {venue.instantTurnstileAccess && (
                          <div className="bg-slate-900/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                            <Zap className="w-3 h-3 text-brand-orange fill-brand-orange" />
                            <span>Hemen Giriş</span>
                          </div>
                        )}
                      </div>

                      {/* Purple Luma Event Badge */}
                      {venue.lumaEvents && venue.lumaEvents.length > 0 && (
                        <div className="absolute top-10 left-3 bg-purple-950/90 backdrop-blur-md text-purple-100 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md border border-purple-400/30 max-w-[90%]">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse shrink-0" />
                          <span className="truncate">
                            {venue.lumaEvents[0].highlightText || `🔥 ${venue.lumaEvents[0].title} (Luma)`}
                          </span>
                        </div>
                      )}

                      {/* Favorite Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSaveVenue(venue.id);
                        }}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-slate-700 hover:text-red-500 transition-colors shadow-sm"
                        aria-label="Favoriye Ekle"
                      >
                        <span className={isVenueSaved(venue.id) ? 'text-red-500' : 'text-slate-600'}>
                          {isVenueSaved(venue.id) ? '❤️' : '🤍'}
                        </span>
                      </button>

                      {/* Carousel Arrow Controls */}
                      {images.length > 1 && (
                        <>
                          <button
                            onClick={(e) => handlePrevImage(venue.id, images.length, e)}
                            className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-slate-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                            aria-label="Önceki Fotoğraf"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => handleNextImage(venue.id, images.length, e)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-slate-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                            aria-label="Sonraki Fotoğraf"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>

                          {/* Dots */}
                          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-black/40 backdrop-blur-xs px-2 py-0.5 rounded-full">
                            {images.map((_, idx) => (
                              <span
                                key={idx}
                                className={`w-1.5 h-1.5 rounded-full transition-all ${
                                  idx === imgIdx ? 'bg-white w-3' : 'bg-white/50'
                                }`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Content Side (Right) */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        {/* Rating & Verified Partner line */}
                        <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                          <span className="text-slate-500 flex items-center gap-1 truncate">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {venue.shortLocation}
                          </span>
                          <div className="flex items-center gap-1 font-bold text-slate-900 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60 shrink-0">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>{venue.rating}</span>
                            <span className="text-slate-400 font-normal">({venue.reviewCount})</span>
                          </div>
                        </div>

                        {/* Geolocation Distance Badge */}
                        {venue.distanceKm !== undefined && (
                          <div className="mb-2">
                            {index === 0 ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-300 shadow-2xs">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                                <span>📍 Size {formatDistance(venue.distanceKm)} mesafede (En Yakın Şube)</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                                <span>📍 Size {formatDistance(venue.distanceKm)}</span>
                              </span>
                            )}
                          </div>
                        )}

                        {/* Venue Title */}
                        <h3 className="font-display text-lg font-bold text-slate-900 leading-snug group-hover:text-brand-orange transition-colors">
                          {venue.name}
                        </h3>

                        {/* Specs unboxed metadata */}
                        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-600 mt-2.5">
                          <span className="flex items-center gap-1">
                            <Wifi className="w-3.5 h-3.5 text-blue-600" />
                            <strong className="text-slate-800">Yüksek Hızlı Fiber Wi-Fi</strong>
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="flex items-center gap-1">
                            <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                            <strong className="text-slate-800">Sessiz Çalışma Alanı</strong>
                          </span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-700 font-medium">
                            {venue.openHours.split('(')[0]}
                          </span>
                        </div>

                        {/* Perks line */}
                        <p className="text-xs text-slate-500 mt-2 line-clamp-1">
                          {venue.perks.join(' · ')}
                        </p>
                      </div>

                      {/* Footer Info: Availability & Action Button */}
                      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>Müsaitlik: Uygun</span>
                          </div>
                          <span className="text-[11px] text-slate-500 hidden sm:inline font-medium">
                            Listco Pass Geçerli
                          </span>
                        </div>

                        {/* View Details CTA */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateTo('detail', venue.id);
                          }}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-brand-orange text-white text-xs font-semibold transition-colors min-h-[44px]"
                        >
                          <span>{t('detailsAndEnter')}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* RIGHT MAP COLUMN (Desktop 5 cols sticky, Mobile toggleable) */}
          <div
            className={`lg:col-span-5 sticky top-36 ${
              mobileView === 'list' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm relative h-[680px]">
              {/* Map Header Status */}
              <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
                <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-md text-xs font-semibold text-slate-800 flex items-center gap-2 pointer-events-auto">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Listco Çalışma Ağı · {filteredVenues.length} Aktif Şube</span>
                </div>
                <button
                  onClick={() => resetFilters()}
                  className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full shadow-md text-xs font-semibold text-slate-700 hover:text-slate-900 pointer-events-auto"
                >
                  Alanı Yenile
                </button>
              </div>

              {/* Stylized Interactive Vector Map Container */}
              <div className="w-full h-full bg-[#E5ECEF] relative overflow-hidden select-none">
                {/* SVG Blueprint Background Grid & Roads */}
                <svg
                  className="w-full h-full opacity-60"
                  viewBox="0 0 500 700"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <pattern id="city-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#CBD5E1" strokeWidth="0.8" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#city-grid)" />
                  {/* Stylized Bosphorus / River Curve */}
                  <path
                    d="M 120 0 C 180 150, 140 320, 230 450 C 300 550, 360 620, 390 700"
                    fill="none"
                    stroke="#BAE6FD"
                    strokeWidth="36"
                    strokeLinecap="round"
                  />
                  {/* Highway arterials */}
                  <path
                    d="M 0 160 Q 250 180, 500 120"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="6"
                  />
                  <path
                    d="M 50 0 Q 220 350, 480 500"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="5"
                  />
                  <path
                    d="M 0 380 Q 250 400, 500 360"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="6"
                  />
                </svg>

                {/* Interactive Map Pins */}
                {filteredVenues.map((venue) => {
                  const isSelected = selectedVenue.id === venue.id;
                  const isHovered = hoveredPinId === venue.id;

                  return (
                    <div
                      key={venue.id}
                      style={{
                        left: `${venue.coordinates.xPercent}%`,
                        top: `${venue.coordinates.yPercent}%`
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 z-10 transition-transform cursor-pointer"
                      onClick={() => {
                        setSelectedVenueId(venue.id);
                        setSelectedMapPin(venue);
                      }}
                      onMouseEnter={() => setHoveredPinId(venue.id)}
                      onMouseLeave={() => setHoveredPinId(null)}
                    >
                      {/* Pin Button */}
                      <button
                        className={`px-3 py-1.5 rounded-full font-display text-xs font-bold transition-all shadow-md flex items-center gap-1.5 ${
                          isSelected || isHovered
                            ? 'bg-slate-900 text-white scale-110 ring-4 ring-orange-400 z-30'
                            : 'bg-white text-slate-900 hover:bg-slate-50 hover:scale-105'
                        }`}
                        aria-label={`${venue.name} harita konumu`}
                      >
                        <Zap
                          className={`w-3 h-3 ${
                            isSelected ? 'text-brand-orange fill-brand-orange' : 'text-slate-500'
                          }`}
                        />
                        <span>{venue.name.split(' ')[0]}</span>
                        <span className="text-[10px] opacity-75 font-normal">
                          {venue.district}
                        </span>
                      </button>

                      {/* Pulsing beacon if selected */}
                      {isSelected && (
                        <span className="absolute -inset-1 rounded-full bg-orange-400/30 animate-ping -z-10" />
                      )}
                    </div>
                  );
                })}

                {/* Pin Detail Popover Overlay Card */}
                {selectedMapPin && (
                  <div className="absolute bottom-5 left-5 right-5 z-30 bg-white rounded-2xl p-4 shadow-xl border border-slate-200 animate-in fade-in slide-in-from-bottom-2 duration-200">
                    <button
                      onClick={() => setSelectedMapPin(null)}
                      className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 p-1"
                      aria-label="Kapat"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-3.5">
                      <ImageWithFallback
                        src={selectedMapPin.coverImage}
                        alt={selectedMapPin.name}
                        className="w-18 h-18 rounded-xl object-cover shrink-0 shadow-xs"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <span>{selectedMapPin.shortLocation}</span>
                          {selectedMapPin.distanceKm !== undefined && (
                            <>
                              <span>·</span>
                              <span className="text-emerald-700 font-bold">📍 {formatDistance(selectedMapPin.distanceKm)}</span>
                            </>
                          )}
                          <span>·</span>
                          <span className="text-amber-600 font-bold flex items-center">
                            ★ {selectedMapPin.rating}
                          </span>
                        </div>
                        <h4 className="font-display font-bold text-slate-900 text-sm truncate">
                          {selectedMapPin.name}
                        </h4>
                        <div className="flex items-center gap-3 text-xs text-slate-600 mt-1">
                          <span className="text-emerald-700 font-semibold">
                            Müsaitlik: Uygun
                          </span>
                          <span>·</span>
                          <span>Yüksek Hızlı Fiber Wi-Fi</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
                      <button
                        onClick={() => navigateTo('pass')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-orange hover:text-orange-600"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Hemen QR Turnikeye Git</span>
                      </button>
                      <button
                        onClick={() => navigateTo('detail', selectedMapPin.id)}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors"
                      >
                        Detayları Gör
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE FLOATING STICKY TOGGLE (Airbnb Style) */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
        <button
          onClick={() => setMobileView(mobileView === 'list' ? 'map' : 'list')}
          className="bg-slate-900 hover:bg-black text-white px-5 py-3 rounded-full font-display text-xs font-bold shadow-xl flex items-center gap-2 transition-transform active:scale-95 min-h-[44px]"
        >
          {mobileView === 'list' ? (
            <>
              <MapIcon className="w-4 h-4 text-brand-orange" />
              <span>{t('showMap')}</span>
            </>
          ) : (
            <>
              <List className="w-4 h-4 text-brand-orange" />
              <span>{t('showList')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
