import React, { useState } from 'react';
import {
  MapPin,
  Wifi,
  Volume2,
  Star,
  CheckCircle2,
  Share2,
  Heart,
  ChevronRight,
  ShieldCheck,
  Zap,
  Compass,
  ArrowRight,
  Building2,
  X,
  FileText
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { useVenueSEO } from '../hooks/useVenueSEO';
import { CorporateLead } from '../types';
import { generateReferenceNo } from '../services/firebase';
import { resolveVenuePassTier, getVenueTierBadgeMeta } from '../utils/tierUtils';

export const VenueDetailPage: React.FC = () => {
  const {
    selectedVenue,
    navigateTo,
    toggleSaveVenue,
    isVenueSaved,
    showToast,
    formatPrice,
    formatDistance,
    requestLocation,
    addCorporateLead,
    user
  } = useApp();

  useVenueSEO(selectedVenue);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  // Real Venue Quote / Inquiry Modal State
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [quoteModel, setQuoteModel] = useState<'private_office' | 'meeting_room' | 'virtual_office' | 'corporate_pass'>('private_office');
  const [quoteCompany, setQuoteCompany] = useState(user?.company && user.company !== 'Bireysel Üye' ? user.company : '');
  const [quoteName, setQuoteName] = useState(user?.name || '');
  const [quoteEmail, setQuoteEmail] = useState(user?.email || '');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteTeamSize, setQuoteTeamSize] = useState<number>(6);
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [quoteReferenceNo, setQuoteReferenceNo] = useState<string | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const images =
    selectedVenue.galleryImages.length > 0
      ? selectedVenue.galleryImages
      : [selectedVenue.coverImage];

  const openQuoteModal = (model: 'private_office' | 'meeting_room' | 'virtual_office' | 'corporate_pass' = 'private_office') => {
    setQuoteModel(model);
    setQuoteReferenceNo(null);
    setQuoteError(null);
    setIsQuoteModalOpen(true);
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuoteError(null);

    if (!quoteName.trim() || !quoteEmail.trim() || !quotePhone.trim()) {
      setQuoteError('Lütfen ad soyad, e-posta ve telefon bilgilerinizi eksiksiz girin.');
      return;
    }

    setQuoteSubmitting(true);
    const refNo = generateReferenceNo();

    const newLead: CorporateLead = {
      id: `lead_${Date.now()}`,
      referenceNo: refNo,
      type: quoteModel,
      companyName: quoteCompany.trim() || `${quoteName.trim()} (Bireysel)`,
      contactPerson: quoteName.trim(),
      contactName: quoteName.trim(),
      contactEmail: quoteEmail.trim(),
      email: quoteEmail.trim(),
      contactPhone: quotePhone.trim(),
      phone: quotePhone.trim(),
      requestedModel: quoteModel,
      teamSize: quoteTeamSize,
      targetVenueId: selectedVenue.id,
      targetVenueName: selectedVenue.name,
      targetBrandName: selectedVenue.brandName || selectedVenue.name.split(' ')[0] || 'Listco Partner',
      city: selectedVenue.city,
      status: 'new',
      estimatedMonthlyBudgetTRY:
        quoteModel === 'private_office'
          ? selectedVenue.monthlyReadyOfficePrice || 35000
          : quoteModel === 'virtual_office'
          ? selectedVenue.monthlyVirtualOfficePrice || 2500
          : (selectedVenue.hourlyMeetingPrice || 450) * 4,
      notes: [
        `Referans: #${refNo}`,
        `Şube: ${selectedVenue.name} (${selectedVenue.district}, ${selectedVenue.city})`,
        quoteNotes.trim()
      ]
        .filter(Boolean)
        .join(' | '),
      userId: user?.id,
      createdAt: new Date().toISOString()
    };

    await addCorporateLead(newLead);
    setQuoteSubmitting(false);
    setQuoteReferenceNo(refNo);
    showToast(`Teklif talebiniz alındı — Referans No: #${refNo}`);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: selectedVenue.name,
        text: `listco.work üzerinden ${selectedVenue.name} çalışma alanını inceleyin.`,
        url: window.location.href
      });
    } else {
      navigator.clipboard?.writeText(window.location.href);
      showToast('Mekan bağlantısı panoya kopyalandı.');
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
        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            {selectedVenue.name}
          </h1>
          {selectedVenue.description && (
            <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
              {selectedVenue.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            {(() => {
              const tierMeta = getVenueTierBadgeMeta(resolveVenuePassTier(selectedVenue));
              return (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-extrabold ${tierMeta.inlineBadgeClass}`}
                >
                  {tierMeta.fullLabel}
                </span>
              );
            })()}
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 font-bold border border-emerald-200/60">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Doğrulanmış Listco İş Ortağı
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-orange-50 text-brand-orange font-bold border border-orange-200/60">
              <Zap className="w-3.5 h-3.5" />
              Listco Pass Geçerli
            </span>
            <span className="text-slate-400">·</span>
            <span className="flex items-center gap-1 text-slate-600 font-medium">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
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

        {/* 2-Column Main Layout: Details (7 cols) + Sticky Pass & Quote Box (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7 space-y-8">
            {/* Honest Infrastructure & Location Highlights */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4 sm:divide-x divide-slate-100">
              <div className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Wifi className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    İNTERNET ALTYAPISI
                  </span>
                  <span className="font-display text-sm font-extrabold text-slate-900 block mt-0.5">
                    Yüksek Hızlı Fiber Wi-Fi
                  </span>
                </div>
              </div>
              <div className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1 sm:pl-4">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    ÇALIŞMA KONFORU
                  </span>
                  <span className="font-display text-sm font-extrabold text-slate-900 block mt-0.5">
                    Sessiz Çalışma Alanı
                  </span>
                </div>
              </div>
              <div className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1 sm:pl-4">
                <div className="w-9 h-9 rounded-xl bg-orange-50 text-brand-orange flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    ULAŞIM
                  </span>
                  <span className="font-display text-sm font-extrabold text-slate-900 block mt-0.5">
                    {selectedVenue.metroDistanceText || `${selectedVenue.district}, ${selectedVenue.city}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Sub-Units & Quote Triggers */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Çalışma Birimleri & Seçenekler
                </h3>
                <button
                  type="button"
                  onClick={() => openQuoteModal('private_office')}
                  className="text-xs font-bold text-brand-orange hover:underline self-start sm:self-auto"
                >
                  Özel Teklif İste →
                </button>
              </div>
              <div className="space-y-3">
                {selectedVenue.subUnits.map((unit) => (
                  <div
                    key={unit.id}
                    className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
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
                    <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">
                      {unit.hourlyPrice ? (
                        <p className="font-display text-base font-bold text-slate-900">
                          {formatPrice(unit.hourlyPrice)}{' '}
                          <span className="text-xs font-normal text-slate-500">/saat</span>
                        </p>
                      ) : unit.type === 'private' && selectedVenue.monthlyReadyOfficePrice ? (
                        <p className="font-display text-sm font-bold text-slate-900">
                          {formatPrice(selectedVenue.monthlyReadyOfficePrice)}{' '}
                          <span className="text-xs font-normal text-slate-500">/aydan başlayan</span>
                        </p>
                      ) : (
                        <p className="text-xs font-bold text-emerald-600">Listco Pass Dahil</p>
                      )}
                      {unit.type !== 'hotdesk' && (
                        <button
                          type="button"
                          onClick={() =>
                            openQuoteModal(unit.type === 'meeting' ? 'meeting_room' : 'private_office')
                          }
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-brand-orange text-white text-[11px] font-bold transition-colors"
                        >
                          Teklif Al
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Campaign */}
            {selectedVenue.activeCampaign && (
              <div className="p-4 sm:p-5 bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border border-orange-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white bg-brand-orange px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      {selectedVenue.activeCampaign.badge}
                    </span>
                    <span className="text-xs text-orange-800 font-semibold">
                      {selectedVenue.activeCampaign.validUntil}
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

            {/* Luma Events Listing */}
            {selectedVenue.lumaEvents && selectedVenue.lumaEvents.length > 0 && (
              <div className="space-y-3">
                {selectedVenue.lumaEvents.map((luma) => (
                  <div
                    key={luma.id}
                    className="p-4 sm:p-5 bg-gradient-to-r from-purple-50 via-indigo-50 to-purple-50 border border-purple-200 rounded-2xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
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
                        <p className="text-xs text-purple-800">
                          Luma Topluluk Takvimi · {luma.remainingSpots} Kontenjan
                        </p>
                      </div>
                    </div>
                    <a
                      href={luma.lumaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-purple-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-xs self-start sm:self-auto"
                    >
                      <span>Luma'da Kayıt Ol →</span>
                    </a>
                  </div>
                ))}
              </div>
            )}

            {/* Host / Community Manager */}
            {selectedVenue.contactPerson && (
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <ImageWithFallback
                    src={
                      selectedVenue.contactPerson.avatarUrl ||
                      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
                    }
                    alt={selectedVenue.contactPerson.name}
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-orange-200 shrink-0"
                  />
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      ŞUBE YETKİLİSİ & TOPLULUK SORUMLUSU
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
                  type="button"
                  onClick={() => openQuoteModal('private_office')}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors self-start sm:self-auto cursor-pointer"
                >
                  Bilgi & Teklif Al
                </button>
              </div>
            )}

            {/* Amenities Checklist */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Mekan Olanakları & İkramlar
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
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
                  <span>Ergonomik Çalışma Masaları & Sandalyeler</span>
                </div>
              </div>
            </div>

            {/* GOOGLE MAPS & LOCATION / DIRECTIONS SECTION */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold text-brand-orange uppercase tracking-wider">
                    KONUM & ULAŞIM
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-slate-900 mt-1">
                    Şube Konumu ve Harita
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedVenue.address}</p>
                </div>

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

              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100 aspect-[16/9] sm:aspect-[21/9] min-h-[300px]">
                <iframe
                  title={`${selectedVenue.name} Haritası`}
                  src={`https://maps.google.com/maps?q=${selectedVenue.coordinates.lat},${selectedVenue.coordinates.lng}&hl=tr&z=16&output=embed`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  allowFullScreen
                />
              </div>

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
                  <span>Apple Haritalar</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(selectedVenue.address);
                    showToast('Adres panoya kopyalandı.');
                  }}
                  className="px-4 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <span>Adresi Kopyala</span>
                </button>
              </div>
            </div>

            {/* Verified Reviews */}
            {selectedVenue.reviews.length > 0 && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Üye Değerlendirmeleri
                  </h3>
                  <span className="text-xs font-semibold text-slate-500">
                    {selectedVenue.reviews.length} Değerlendirme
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
                        <ShieldCheck className="w-3 h-3" /> Doğrulanmış Üye Ziyareti
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Sticky Pass & Corporate Quote Card */}
          <div className="lg:col-span-5 sticky top-28 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-lg space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-brand-orange uppercase tracking-wider block">
                    ESNEK ÇALIŞMA ERİŞİMİ
                  </span>
                  <h3 className="font-display text-xl font-black text-slate-900 mt-0.5">
                    Listco Pass & Teklif
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Müsaitlik: Uygun
                </span>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Üyelik Erişimi:</span>
                  <span className="font-bold text-emerald-700">Listco Pass Geçerli</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Paket Katmanı:</span>
                  {(() => {
                    const tierMeta = getVenueTierBadgeMeta(resolveVenuePassTier(selectedVenue));
                    return (
                      <span className={`px-2.5 py-0.5 rounded-full font-extrabold text-[11px] ${tierMeta.inlineBadgeClass}`}>
                        {tierMeta.fullLabel}
                      </span>
                    );
                  })()}
                </div>
                <div className="flex items-center justify-between">
                  <span>İkramlar:</span>
                  <span className="font-bold text-amber-700">Çay, Filtre & Barista Kahve</span>
                </div>
                {selectedVenue.hourlyMeetingPrice && (
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                    <span>Toplantı Odası:</span>
                    <span className="font-bold text-slate-900">
                      {formatPrice(selectedVenue.hourlyMeetingPrice)} /saat
                    </span>
                  </div>
                )}
              </div>

              {/* Primary Action 1: Hazır Ofis / Toplantı Odası Teklifi Al */}
              <button
                type="button"
                onClick={() => openQuoteModal('private_office')}
                className="w-full py-4 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-sm font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all min-h-[44px] cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                <span>Hazır Ofis / Toplantı Odası Teklifi Al</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Primary Action 2: Listco Pass QR */}
              <button
                type="button"
                onClick={() => navigateTo('pass')}
                className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-xs font-bold flex items-center justify-center gap-2 transition-all min-h-[44px] cursor-pointer"
              >
                <Zap className="w-4 h-4 text-brand-orange fill-brand-orange" />
                <span>Listco Pass QR Kodumu Göster</span>
              </button>

              {/* B2B Team Link */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Ekibiniz için çoklu üyelik?</span>
                <button
                  type="button"
                  onClick={() => navigateTo('checkout')}
                  className="font-bold text-brand-orange hover:underline cursor-pointer"
                >
                  Kurumsal Teklif Al →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* REAL VENUE QUOTE / LEAD MODAL */}
      {isQuoteModalOpen && (
        <div
          onClick={() => setIsQuoteModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8"
          >
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400">
                  {selectedVenue.district}, {selectedVenue.city}
                </span>
                <h3 className="font-display text-base font-bold text-white">
                  {selectedVenue.name} — Teklif Talebi
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsQuoteModalOpen(false)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white"
                aria-label="Kapat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {quoteReferenceNo ? (
              <div className="p-8 text-center space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <span className="inline-block px-3 py-1 rounded-full bg-slate-900 text-white font-mono text-xs font-bold">
                    REFERANS NO: #{quoteReferenceNo}
                  </span>
                  <h4 className="font-display text-xl font-extrabold text-slate-900">
                    Teklif Talebiniz Alındı
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong>{selectedVenue.name}</strong> şubesi için talebiniz kaydedildi. Yetkili ekibimiz en kısa sürede sizinle iletişime geçecektir.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsQuoteModalOpen(false)}
                  className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-xs font-bold"
                >
                  Tamam
                </button>
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="p-6 space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    İlgilendiğiniz Hizmet *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'private_office', label: 'Hazır Ofis' },
                      { id: 'meeting_room', label: 'Toplantı Odası' },
                      { id: 'virtual_office', label: 'Sanal Ofis' },
                      { id: 'corporate_pass', label: 'Kurumsal Pass' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setQuoteModel(
                            opt.id as 'private_office' | 'meeting_room' | 'virtual_office' | 'corporate_pass'
                          )
                        }
                        className={`py-2.5 px-3 rounded-xl border font-bold text-xs transition-all ${
                          quoteModel === opt.id
                            ? 'border-brand-orange bg-orange-50 text-slate-900 ring-1 ring-brand-orange'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Ad Soyad *
                    </label>
                    <input
                      type="text"
                      required
                      value={quoteName}
                      onChange={(e) => setQuoteName(e.target.value)}
                      placeholder="Adınız soyadınız"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Şirket Adı
                    </label>
                    <input
                      type="text"
                      value={quoteCompany}
                      onChange={(e) => setQuoteCompany(e.target.value)}
                      placeholder="Örn: ABC Yazılım A.Ş."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                      İş E-Postası *
                    </label>
                    <input
                      type="email"
                      required
                      value={quoteEmail}
                      onChange={(e) => setQuoteEmail(e.target.value)}
                      placeholder="ornek@sirketiniz.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Telefon *
                    </label>
                    <input
                      type="tel"
                      required
                      value={quotePhone}
                      onChange={(e) => setQuotePhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Kişi / Kapasite Sayısı
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={quoteTeamSize}
                    onChange={(e) => setQuoteTeamSize(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Not
                  </label>
                  <textarea
                    rows={2}
                    value={quoteNotes}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                    placeholder="Tercih ettiğiniz tarih, saat veya özel istekleriniz..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                  />
                </div>

                {quoteError && (
                  <p className="text-red-600 font-semibold text-xs">{quoteError}</p>
                )}

                <button
                  type="submit"
                  disabled={quoteSubmitting}
                  className="w-full py-3.5 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>{quoteSubmitting ? 'Gönderiliyor...' : 'Teklif Talebini Gönder'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
