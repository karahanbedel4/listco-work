import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Wifi,
  Volume2,
  Coffee,
  Star,
  CheckCircle2,
  Share2,
  Heart,
  ChevronRight,
  ShieldCheck,
  Zap,
  Clock,
  Users,
  Compass,
  ArrowRight,
  Building2,
  MessageSquare,
  Lock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { updatePageSEO, getVenueSEOData } from '../utils/seo';

export const VenueDetailPage: React.FC = () => {
  const {
    selectedVenue,
    navigateTo,
    toggleSaveVenue,
    isVenueSaved,
    showToast,
    formatPrice,
    userLocation,
    formatDistance,
    requestLocation
  } = useApp();

  useEffect(() => {
    if (selectedVenue) {
      const seo = getVenueSEOData(selectedVenue);
      updatePageSEO(seo);
    }
  }, [selectedVenue]);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const images =
    selectedVenue.galleryImages.length > 0
      ? selectedVenue.galleryImages
      : [selectedVenue.coverImage];

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: selectedVenue.name,
        text: `listco.work üzerinden ${selectedVenue.name} çalışma alanını inceleyin.`,
        url: window.location.href
      });
    } else {
      navigator.clipboard?.writeText(window.location.href);
      showToast('Mekan bağlantısı panoya kopyalandı!');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Breadcrumb & Share Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <nav className="flex items-center gap-2 text-slate-500 font-medium">
            <button onClick={() => navigateTo('home')} className="hover:text-slate-900">
              Ana Sayfa
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <button onClick={() => navigateTo('discovery')} className="hover:text-slate-900">
              {selectedVenue.city}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-bold truncate max-w-[200px]">
              {selectedVenue.name}
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-1.5 shadow-2xs transition-colors min-h-[44px]"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Paylaş</span>
            </button>
            <button
              onClick={() => toggleSaveVenue(selectedVenue.id)}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-1.5 shadow-2xs transition-colors min-h-[44px]"
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  isVenueSaved(selectedVenue.id) ? 'fill-red-500 text-red-500' : 'text-slate-500'
                }`}
              />
              <span>{isVenueSaved(selectedVenue.id) ? 'Kaydedildi' : 'Kaydet'}</span>
            </button>
          </div>
        </div>

        {/* Title & Badges Strip */}
        <div>
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            {selectedVenue.name} — Panoramik Şehir Manzaralı Akıllı Çalışma Alanı
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-3 text-xs">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 font-bold border border-emerald-200/60">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Doğrulanmış Listco İş Ortağı
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-orange-50 text-brand-orange font-bold border border-orange-200/60">
              <Zap className="w-3.5 h-3.5" />
              Anında Turnike Geçişi
            </span>
            <span className="text-slate-400">·</span>
            <span className="flex items-center gap-1 text-slate-600 font-medium">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {selectedVenue.address}
            </span>
            <span className="text-slate-400">·</span>
            <span className="font-bold text-amber-600 flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {selectedVenue.rating} ({selectedVenue.reviewCount} Değerlendirme)
            </span>
          </div>
        </div>

        {/* High-Resolution Photo Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-3 aspect-[16/10] bg-slate-100 rounded-2xl overflow-hidden shadow-sm relative">
            <ImageWithFallback
              src={images[activePhotoIndex]}
              alt={selectedVenue.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActivePhotoIndex(idx)}
                className={`relative aspect-[16/10] md:h-28 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                  activePhotoIndex === idx
                    ? 'border-brand-orange ring-2 ring-orange-200'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <ImageWithFallback
                  src={img}
                  alt={`${selectedVenue.name} ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Main Layout: Details (7 cols) + Sticky Pass Box (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Specs & Sub-units & Reviews */}
          <div className="lg:col-span-7 space-y-8">
            {/* Live Telemetry Bento */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-3 gap-4 text-center divide-x divide-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  FİBER İNTERNET
                </span>
                <span className="font-display text-xl font-extrabold text-blue-600 block mt-0.5">
                  {selectedVenue.speedtestMbps} Mbps
                </span>
                <span className="text-[11px] text-slate-500">Çift Hat Yedekli</span>
              </div>
              <div className="pl-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  AKUSTİK SEVİYE
                </span>
                <span className="font-display text-xl font-extrabold text-emerald-600 block mt-0.5">
                  {selectedVenue.noiseLevelDb} dB
                </span>
                <span className="text-[11px] text-slate-500">Kütüphane Sessizliği</span>
              </div>
              <div className="pl-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  METROYA MESAFE
                </span>
                <span className="font-display text-xl font-extrabold text-slate-900 block mt-0.5">
                  1 Dk
                </span>
                <span className="text-[11px] text-slate-500">Levent M2 Kapısı</span>
              </div>
            </div>

            {/* Sub-Units & Desk Capacities */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Çalışma Birimleri & Kapasiteler
              </h3>
              <div className="space-y-3">
                {selectedVenue.subUnits.map((unit) => (
                  <div
                    key={unit.id}
                    className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-display text-sm font-bold text-slate-900">
                          {unit.name}
                        </h4>
                        {unit.includedInPass && (
                          <span className="text-[10px] font-bold text-brand-orange bg-orange-100 px-2 py-0.5 rounded-full">
                            Pass Dahil
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {unit.features.join(' · ')}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      {unit.hourlyPrice ? (
                        <p className="font-display text-base font-bold text-slate-900">
                          {formatPrice(unit.hourlyPrice)} <span className="text-xs font-normal text-slate-500">/saat</span>
                        </p>
                      ) : (
                        <p className="text-xs font-bold text-emerald-600">Üyelik Hakkıyla Ücretsiz</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Campaign (strictly conditional) */}
            {selectedVenue.activeCampaign && (
              <div className="p-4 sm:p-5 bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border border-orange-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white bg-brand-orange px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      {selectedVenue.activeCampaign.badge}
                    </span>
                    <span className="text-xs text-orange-800 font-semibold">
                      ⏳ {selectedVenue.activeCampaign.validUntil}
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-slate-900 text-sm">
                    {selectedVenue.activeCampaign.title}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedVenue.activeCampaign.description}
                  </p>
                </div>
              </div>
            )}

            {/* Upcoming Community Events (strictly conditional) */}
            {selectedVenue.upcomingEvents && selectedVenue.upcomingEvents.length > 0 && (
              <div className="space-y-3">
                {selectedVenue.upcomingEvents.map((ev) => (
                  <div key={ev.id} className="p-4 sm:p-5 bg-white border border-indigo-100 rounded-2xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 font-display font-black text-sm flex items-center justify-center shrink-0">
                        🚀
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                            {ev.category}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500 font-medium">{ev.dateText}</span>
                        </div>
                        <h4 className="font-display font-bold text-slate-900 text-sm mt-0.5">
                          {ev.title}
                        </h4>
                        <p className="text-xs text-slate-500">Düzenleyen: {ev.speakerOrHost}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-right">
                      <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg">
                        {ev.freeForMembers ? 'Üyelere Ücretsiz' : 'Biletli'}
                      </span>
                      <button
                        onClick={() => showToast(`${ev.title} için kaydınız alındı!`)}
                        className="px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors"
                      >
                        Kaydol ({ev.remainingSpots} Yer)
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Luma Events Listing (strictly rendered ONLY if active Luma events exist) */}
            {selectedVenue.lumaEvents && selectedVenue.lumaEvents.length > 0 && (
              <div className="space-y-3">
                {selectedVenue.lumaEvents.map((luma) => (
                  <div key={luma.id} className="p-4 sm:p-5 bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 border border-purple-200 rounded-2xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-purple-900 text-white font-display font-black text-xs flex items-center justify-center shrink-0">
                        lu.ma
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded">
                            {luma.category}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="text-slate-500 font-medium">{luma.dateText}</span>
                        </div>
                        <h4 className="font-display font-bold text-slate-900 text-sm mt-0.5">
                          {luma.title}
                        </h4>
                        <p className="text-xs text-purple-800">Luma Topluluk Takvimi · {luma.remainingSpots} Boş Kontenjan</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-right">
                      <button
                        onClick={() => showToast(`Luma etkinliğine yönlendiriliyorsunuz (${luma.lumaUrl})`)}
                        className="px-4 py-2 bg-purple-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
                      >
                        <span>Luma'da Kayıt Ol →</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Host / Community Manager */}
            {selectedVenue.contactPerson && (
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedVenue.contactPerson.avatarUrl}
                    alt={selectedVenue.contactPerson.name}
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-orange-200"
                  />
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      ŞUBE HOSTU & TOPLULUK SORUMLUSU
                    </span>
                    <h4 className="font-display font-bold text-slate-900 text-sm">
                      {selectedVenue.contactPerson.name}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {selectedVenue.contactPerson.title} · {selectedVenue.contactPerson.phoneOrExtension}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => showToast('Mekan yöneticisine çağrı/mesaj talebi iletildi.')}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors"
                >
                  İletişime Geç
                </button>
              </div>
            )}

            {/* Amenities Checklist */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Mekan Olanakları & İkramlar
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs text-slate-700">
                {selectedVenue.perks.map((perk, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{perk}</span>
                  </div>
                ))}
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Çalışma Saatleri: {selectedVenue.openHours}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Ergonomik Herman Miller Aeron Masalar</span>
                </div>
              </div>
            </div>

            {/* GOOGLE MAPS & LOCATION / DIRECTIONS SECTION */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-brand-orange animate-pulse" />
                    <span className="text-[11px] font-bold text-brand-orange uppercase tracking-wider">
                      GOOGLE HARİTALAR & KONUM
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-extrabold text-slate-900 mt-1">
                    Şube Konumu ve Canlı Harita
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedVenue.address}
                  </p>
                </div>

                {/* Distance Badge if user location is active, or trigger button if not */}
                {selectedVenue.distanceKm !== undefined ? (
                  <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1.5 shrink-0">
                    <Compass className="w-4 h-4 text-emerald-600" />
                    <span>Bulunduğunuz yere {formatDistance(selectedVenue.distanceKm)}</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      await requestLocation();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-brand-orange" />
                    <span>Bana Olan Mesafeyi Hesapla</span>
                  </button>
                )}
              </div>

              {/* Interactive Google Maps Embed with Venue Coordinates */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100 aspect-[16/9] sm:aspect-[21/9] min-h-[300px]">
                <iframe
                  title={`${selectedVenue.name} Google Haritası`}
                  src={`https://maps.google.com/maps?q=${selectedVenue.coordinates.lat},${selectedVenue.coordinates.lng}&hl=tr&z=16&output=embed`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  allowFullScreen
                />
              </div>

              {/* Action Buttons for External Maps & Directions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${selectedVenue.coordinates.lat},${selectedVenue.coordinates.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-brand-navy text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
                >
                  <MapPin className="w-4 h-4 text-brand-orange" />
                  <span>Google Haritalar'da Yol Tarifi Al</span>
                </a>

                <a
                  href={`https://maps.apple.com/?daddr=${selectedVenue.coordinates.lat},${selectedVenue.coordinates.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-2 transition-colors"
                >
                  <span> Apple Haritalar</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(selectedVenue.address);
                    showToast('Adres panoya kopyalandı! 📋');
                  }}
                  className="px-4 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <span>Adresi Kopyala</span>
                </button>
              </div>

              {/* Transit & Parking Details Bento */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    METRO & TOPLU TAŞIMA
                  </span>
                  <p className="text-xs font-bold text-slate-800">
                    {selectedVenue.metroDistanceText || `${selectedVenue.district} Merkez 2 dk`}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    OTOPARK & VALE
                  </span>
                  <p className="text-xs font-bold text-slate-800">
                    {selectedVenue.features.parking ? 'Kapalı Otopark & Vale Mevcut' : 'Cadde Üzeri / Çevre Otoparklar'}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    GPS KOORDİNATLARI
                  </span>
                  <p className="text-xs font-mono font-bold text-slate-700">
                    {selectedVenue.coordinates.lat.toFixed(4)}° N, {selectedVenue.coordinates.lng.toFixed(4)}° E
                  </p>
                </div>
              </div>
            </div>

            {/* Verified Reviews */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Doğrulanmış Üye Yorumları
                </h3>
                <span className="text-xs font-semibold text-slate-500">
                  {selectedVenue.reviews.length} Gerçek Değerlendirme
                </span>
              </div>

              <div className="space-y-4">
                {selectedVenue.reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-900">{rev.userName}</span>
                        <span className="text-slate-400 text-[11px] ml-2">· {rev.userRoleTitle}</span>
                      </div>
                      <div className="flex items-center text-amber-500 font-bold">
                        ★ {rev.rating}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                    <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Turnikeden Geçiş Doğrulandı
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Sticky Instant Pass Turnstile Card */}
          <div className="lg:col-span-5 sticky top-28 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-brand-orange uppercase tracking-wider block">
                    GÜNLÜK SERBEST ERİŞİM
                  </span>
                  <h3 className="font-display text-xl font-black text-slate-900 mt-0.5">
                    Listco Pass ile Masanı Aç
                  </h3>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {selectedVenue.availableHotDesks} Boş Masa
                  </span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Turnike Durumu:</span>
                  <span className="font-bold text-emerald-600">API Çevrimiçi (18ms)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Gerekli Üyelik:</span>
                  <span className="font-bold text-slate-900 uppercase">
                    {selectedVenue.passTierRequired} Pass veya Üzeri
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Ücretsiz Barista İkramı:</span>
                  <span className="font-bold text-amber-700">Dahil (Günde 2 Adet)</span>
                </div>
              </div>

              {/* Direct Route to Live Turnstile & Pass */}
              <button
                type="button"
                onClick={() => navigateTo('pass')}
                className="w-full py-4 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-sm font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all min-h-[44px]"
              >
                <Zap className="w-4 h-4 text-brand-orange fill-brand-orange" />
                <span>Turnikeden Hemen Geç</span>
                <ArrowRight className="w-4 h-4 text-brand-orange" />
              </button>

              <div className="text-center">
                <p className="text-[11px] text-slate-400">
                  Rezervasyona gerek yok · Kapıya gidin ve QR kodu turnikeye okutun
                </p>
              </div>

              {/* B2B Ekip link */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Ekibiniz için mi arıyorsunuz?</span>
                <button
                  type="button"
                  onClick={() => navigateTo('checkout')}
                  className="font-bold text-brand-orange hover:underline"
                >
                  B2B Ekip Satın Al →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
