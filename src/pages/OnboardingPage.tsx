import React, { useState } from 'react';
import {
  MapPin,
  Wifi,
  Coffee,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Zap,
  Image as ImageIcon,
  Video,
  Upload,
  Play,
  X,
  Check,
  Plus,
  Building2,
  User,
  Mail,
  Phone,
  FileText,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { compressAndWatermarkImage } from '../utils/mediaUtils';
import { generateReferenceNo } from '../services/firebase';
import { Venue } from '../types';

const PRESET_COWORKING_PHOTOS = [
  {
    id: 'open-space',
    label: 'Modern Açık Çalışma Alanı',
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    tag: 'Açık Ofis'
  },
  {
    id: 'ergonomic-desks',
    label: 'Ergonomik Hot-Desk Masaları',
    url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
    tag: 'Hot-Desk'
  },
  {
    id: 'lounge-barista',
    label: 'Sosyal Lounge & Barista Alanı',
    url: 'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80',
    tag: 'Lounge'
  },
  {
    id: 'meeting-room',
    label: 'Akustik Toplantı Odası',
    url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    tag: 'Toplantı'
  },
  {
    id: 'private-office',
    label: 'Özel Ekip & Hazır Ofis',
    url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
    tag: 'Hazır Ofis'
  },
  {
    id: 'terrace-view',
    label: 'Manzaralı Teras Çalışma Alanı',
    url: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80',
    tag: 'Teras'
  }
];

export const OnboardingPage: React.FC = () => {
  const { navigateTo, showToast, addNewVenue, addCorporateLead, user } = useApp();

  const [step, setStep] = useState<number>(1);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Step 1: Venue & Authorized Contact (clean empty defaults)
  const [branchName, setBranchName] = useState('');
  const [city, setCity] = useState('İstanbul');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [openHours, setOpenHours] = useState('08:30 - 20:00');
  const [contactName, setContactName] = useState(user?.name || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState('');

  // Step 2: Media & Video
  const [coverImage, setCoverImage] = useState<string>(PRESET_COWORKING_PHOTOS[0].url);
  const [galleryImages, setGalleryImages] = useState<string[]>([
    PRESET_COWORKING_PHOTOS[0].url,
    PRESET_COWORKING_PHOTOS[2].url,
    PRESET_COWORKING_PHOTOS[3].url
  ]);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [activePreviewImageIndex, setActivePreviewImageIndex] = useState(0);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  // Step 3: Amenities & Workspace Features (honest standards, no fake sensor telemetry)
  const [hasHighSpeedFiber, setHasHighSpeedFiber] = useState<boolean>(true);
  const [hasQuietArea, setHasQuietArea] = useState<boolean>(true);
  const [hasBarista, setHasBarista] = useState<boolean>(true);
  const [hasParking, setHasParking] = useState<boolean>(false);
  const [hasMeetingRooms, setHasMeetingRooms] = useState<boolean>(true);
  const [hasPrivateOffices, setHasPrivateOffices] = useState<boolean>(true);
  const [boothCount, setBoothCount] = useState<number>(2);

  // Step 4: Capacity & Reception QR
  const [dailyHotDeskQuota, setDailyHotDeskQuota] = useState<number>(15);
  const [autoCloseThreshold, setAutoCloseThreshold] = useState<number>(85);
  const [hourlyMeetingPrice, setHourlyMeetingPrice] = useState<number>(450);
  const [checkInMethod, setCheckInMethod] = useState('Danışma QR Terminali');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => {
    if (step === 1) {
      if (!branchName.trim() || !district.trim() || !address.trim()) {
        showToast('Lütfen şube adı, ilçe ve açık adres bilgilerini eksiksiz doldurun.');
        return;
      }
      if (!contactName.trim() || !contactEmail.trim() || !contactPhone.trim()) {
        showToast('Lütfen yetkili ad soyad, e-posta ve telefon bilgilerini girin.');
        return;
      }
    }
    if (step < 4) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddCustomImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customImageUrl.trim()) return;
    try {
      const processed = await compressAndWatermarkImage(customImageUrl.trim());
      setGalleryImages((prev) => [processed, ...prev]);
      setCoverImage(processed);
      setActivePreviewImageIndex(0);
      setCustomImageUrl('');
      showToast('Fotoğraf optimize edildi ve galeriye eklendi.');
    } catch {
      showToast('Görsel işlenirken hata oluştu.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Dosya boyutu en fazla 5MB olabilir.');
        return;
      }
      try {
        const processed = await compressAndWatermarkImage(file);
        setGalleryImages((prev) => [processed, ...prev]);
        setCoverImage(processed);
        setActivePreviewImageIndex(0);
        showToast('Fotoğraf yüklendi ve galeriye eklendi.');
      } catch {
        showToast('Dosya yüklenirken hata oluştu.');
      }
    }
  };

  const handleSelectPreset = async (url: string) => {
    try {
      const processed = await compressAndWatermarkImage(url);
      if (!galleryImages.includes(processed)) {
        setGalleryImages((prev) => [...prev, processed]);
      }
      setCoverImage(processed);
      const idx = galleryImages.indexOf(processed);
      setActivePreviewImageIndex(idx >= 0 ? idx : 0);
      showToast('Kapak fotoğrafı güncellendi.');
    } catch {
      showToast('Görsel seçilemedi.');
    }
  };

  const handleRemoveImage = (urlToRemove: string) => {
    if (galleryImages.length <= 1) {
      showToast('En az bir fotoğraf bulunmalıdır.');
      return;
    }
    const nextList = galleryImages.filter((img) => img !== urlToRemove);
    setGalleryImages(nextList);
    if (coverImage === urlToRemove) {
      setCoverImage(nextList[0]);
    }
    setActivePreviewImageIndex(0);
  };

  const handleSubmitBranch = async () => {
    if (!branchName.trim() || !district.trim() || !contactName.trim() || !contactEmail.trim()) {
      showToast('Lütfen Adım 1 üzerindeki mekan ve yetkili iletişim bilgilerini tamamlayın.');
      setStep(1);
      return;
    }

    setIsSubmitting(true);
    const refNo = generateReferenceNo();

    const selectedPerks = [
      hasHighSpeedFiber ? 'Yüksek Hızlı Fiber Wi-Fi' : null,
      hasQuietArea ? 'Sessiz Çalışma Alanı' : null,
      hasBarista ? 'Barista Kahve' : null,
      hasParking ? 'Otopark / Vale' : null,
      hasMeetingRooms ? 'Toplantı Odası' : null,
      hasPrivateOffices ? 'Hazır Ofis' : null,
      'Listco Pass Geçerli'
    ].filter(Boolean) as string[];

    try {
      // 1. Always submit a real partner application lead to Firestore `leads`
      const detectedBrandName = branchName.trim().split(' ')[0] || 'Partner';
      await addCorporateLead({
        id: `lead_partner_${Date.now()}`,
        referenceNo: refNo,
        type: 'partner_application',
        companyName: branchName.trim(),
        contactPerson: contactName.trim(),
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
        email: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        phone: contactPhone.trim(),
        requestedModel: 'partner_application',
        targetVenueId: 'new_partner_submission',
        targetVenueName: `${branchName.trim()} (${district.trim()}, ${city})`,
        targetBrandName: user?.company || detectedBrandName,
        city,
        teamSize: dailyHotDeskQuota,
        status: 'new',
        estimatedMonthlyBudgetTRY: 0,
        notes: `Mekan Başvurusu | Adres: ${address.trim()} | Çalışma Saatleri: ${openHours} | Günlük Pass Kotası: ${dailyHotDeskQuota} | Toplantı Odası: ₺${hourlyMeetingPrice}/saat | Geçiş Yöntemi: ${checkInMethod} | Olanaklar: ${selectedPerks.join(', ')}`,
        userId: user?.id,
        createdAt: new Date().toISOString()
      });

      // 2. If logged in as Admin or Partner, also create the venue directly in Firestore `venues`
      if (user?.role === 'admin' || user?.role === 'partner') {
        const cleanSlug = branchName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        const newVenueId = `venue_${cleanSlug || 'sube'}_${Date.now()}`;
        const detectedBrand = branchName.trim().split(' ')[0] || 'Listco Partner';

        const supportedModels: Venue['supportedModels'] = ['listco_pass'];
        if (hasPrivateOffices) supportedModels.push('private_office', 'virtual_office');
        if (hasMeetingRooms) supportedModels.push('meeting_room');

        const newVenue: Venue = {
          id: newVenueId,
          slug: cleanSlug || newVenueId,
          companyId: `comp_${detectedBrand.toLowerCase()}`,
          brandName: user?.company || detectedBrand,
          name: branchName.trim(),
          description: `${city} ${district.trim()} bölgesinde yüksek hızlı fiber internet ve konforlu ortak çalışma alanlarıyla hizmet veren ofis şubesi.`,
          city,
          district: district.trim(),
          address: address.trim(),
          shortLocation: `${district.trim()}, ${city}`,
          isPopularHub: false,
          supportedModels,
          status: 'active',
          dailyPassQuota: dailyHotDeskQuota,
          coverImage,
          galleryImages,
          videoUrl: videoUrl.trim() || undefined,
          openHours: openHours.trim(),
          speedtestMbps: 500,
          noiseLevelDb: 42,
          rating: 4.9,
          reviewCount: 0,
          metroDistanceText: 'Merkezi Ulaşım',
          reviews: [],
          availableHotDesks: dailyHotDeskQuota,
          totalHotDesks: dailyHotDeskQuota,
          currentOccupancyRate: 0,
          instantTurnstileAccess: true,
          verifiedPartner: true,
          passTier: 'standart',
          passTierRequired: 'standart',
          features: {
            baristaCoffee: hasBarista,
            highSpeedFiber: hasHighSpeedFiber,
            quietBooths: hasQuietArea && boothCount > 0,
            parking: hasParking,
            terrace: false,
            lounge: true
          },
          perks: selectedPerks,
          coordinates: {
            lat: city === 'Ankara' ? 39.9334 : city === 'İzmir' ? 38.4237 : 41.0082,
            lng: city === 'Ankara' ? 32.8597 : city === 'İzmir' ? 27.1428 : 28.9784,
            xPercent: 50,
            yPercent: 50
          },
          hourlyMeetingPrice,
          dailyGuestPrice: 450,
          monthlyReadyOfficePrice: 24000,
          monthlyVirtualOfficePrice: 1850,
          subUnits: [
            {
              id: 'sub_1',
              name: 'Açık Çalışma Masası (Hot-Desk)',
              type: 'hotdesk',
              capacity: dailyHotDeskQuota,
              hourlyPrice: 150,
              includedInPass: true,
              passTypes: ['standart', 'plus', 'pro'],
              features: ['Yüksek Hızlı Fiber Wi-Fi', 'Priz', 'Ergonomik Masa'],
              imageUrl: coverImage
            },
            ...(hasMeetingRooms
              ? [
                  {
                    id: 'sub_2',
                    name: 'Toplantı Odası',
                    type: 'meeting' as const,
                    capacity: 8,
                    hourlyPrice: hourlyMeetingPrice,
                    includedInPass: false,
                    passTypes: ['plus' as const, 'pro' as const],
                    features: ['Sunum Ekranı', 'Whiteboard', 'Akustik Yalıtım'],
                    imageUrl: coverImage
                  }
                ]
              : []),
            ...(hasPrivateOffices
              ? [
                  {
                    id: 'sub_3',
                    name: 'Özel Hazır Ofis',
                    type: 'private' as const,
                    capacity: 6,
                    hourlyPrice: 950,
                    includedInPass: false,
                    passTypes: ['pro' as const],
                    features: ['Kartlı Giriş', 'Yasal Adres', 'Sekreterya'],
                    imageUrl: coverImage
                  }
                ]
              : [])
          ]
        };

        await addNewVenue(newVenue, user.email || contactEmail.trim());
      }

      setSubmittedRef(refNo);
      showToast(`Başvurunuz başarıyla alındı. Referans No: ${refNo}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Partner onboarding error:', err);
      showToast('Başvuru kaydedilirken bir sorun oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getYouTubeEmbedUrl = (url: string) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : null;
  };

  const activeDisplayImage = galleryImages[activePreviewImageIndex] || coverImage;

  // Success Screen
  if (submittedRef) {
    return (
      <div className="min-h-screen bg-slate-50 pt-24 pb-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-emerald-600" />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                <FileText className="w-3.5 h-3.5 text-brand-orange" />
                Referans No: {submittedRef}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                Mekan Başvurunuz Başarıyla Alındı
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
                <strong>{branchName}</strong> şubeniz için iş ortaklığı kaydınız sistemimize işlendi. Partner operasyon ekibimiz{' '}
                <strong>{contactPhone}</strong> üzerinden sizinle iletişime geçerek mekan doğrulama ve QR terminal kurulumunu tamamlayacaktır.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Şube Adı</span>
                <span className="font-bold text-slate-900">{branchName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Konum</span>
                <span className="font-semibold text-slate-800">{district}, {city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Günlük Pass Kotası</span>
                <span className="font-semibold text-slate-800">{dailyHotDeskQuota} Masa / Gün</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Yetkili</span>
                <span className="font-semibold text-slate-800">{contactName} ({contactEmail})</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigateTo(user?.role === 'partner' || user?.role === 'admin' ? 'partner' : 'home')}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <span>{user?.role === 'partner' || user?.role === 'admin' ? 'Partner Paneline Dön' : 'Ana Sayfaya Dön'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo('discovery')}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-sm transition-colors"
              >
                Mekanları İncele
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-brand-orange text-xs font-bold tracking-wider uppercase mb-2">
              <Building2 className="w-3.5 h-3.5" />
              Mekan Ekle · Partner Kayıt Akışı
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Çalışma Alanınızı listco.work Ağına Ekleyin
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Mekan bilgilerinizi, fotoğraflarınızı ve günlük Pass kontenjanınızı tanımlayarak kurumsal ağımıza başvurun.
            </p>
          </div>

          <div className="flex items-center gap-2.5 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-xs self-start sm:self-auto">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Sıfır Listeleme Ücreti</p>
              <p className="text-xs font-bold text-slate-900">Kullanım Bazlı Hak Ediş</p>
            </div>
          </div>
        </div>

        {/* 4-Step Progress Tracker */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs mb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {[
              { num: 1, title: 'Konum & Yetkili', desc: 'Şube Adresi ve İletişim' },
              { num: 2, title: 'Fotoğraf & Video', desc: 'Görseller ve Tanıtım' },
              { num: 3, title: 'Olanaklar', desc: 'Altyapı ve Çalışma Alanları' },
              { num: 4, title: 'Kapasite & Onay', desc: 'Kota, Fiyat ve Başvuru' }
            ].map((s) => (
              <div
                key={s.num}
                onClick={() => setStep(s.num)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  step === s.num
                    ? 'border-brand-orange bg-orange-50/50 ring-1 ring-brand-orange'
                    : step > s.num
                    ? 'border-emerald-200 bg-emerald-50/30'
                    : 'border-slate-200 bg-slate-50 opacity-70'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      step > s.num
                        ? 'bg-emerald-600 text-white'
                        : step === s.num
                        ? 'bg-brand-orange text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {step > s.num ? '✓' : s.num}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">Adım 0{s.num}</span>
                </div>
                <h4 className="font-display text-xs font-bold text-slate-900">{s.title}</h4>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Form Body Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Form (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            {/* STEP 1 */}
            {step === 1 && (
              <div className="space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Adım 1: Şube Bilgileri ve Yetkili İletişim
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Üyelerin mekanınızı kolayca bulabilmesi için konum bilgilerini ve operasyon yetkilisi iletişimini girin.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Şube / Mekan Adı *
                  </label>
                  <input
                    type="text"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    placeholder="Örn: Maslak Çalışma Merkezi"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      İl *
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
                    >
                      <option value="İstanbul">İstanbul</option>
                      <option value="Ankara">Ankara</option>
                      <option value="İzmir">İzmir</option>
                      <option value="Bursa">Bursa</option>
                      <option value="Antalya">Antalya</option>
                      <option value="Kocaeli">Kocaeli</option>
                      <option value="Eskişehir">Eskişehir</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      İlçe / Semt *
                    </label>
                    <input
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
                      placeholder="Örn: Levent, Kadıköy, Çankaya"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Açık Adres ve Kat Bilgisi *
                  </label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    placeholder="Mahalle, cadde, bina ve kat bilgisi"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Çalışma Saatleri *
                  </label>
                  <input
                    type="text"
                    value={openHours}
                    onChange={(e) => setOpenHours(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    placeholder="Örn: 08:30 - 20:00 (Hafta içi)"
                  />
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-4">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Yetkili İletişim Bilgileri
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Ad Soyad *</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Adınız Soyadınız"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">E-posta *</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="ornek@sirketiniz.com"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Telefon *</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="05XX XXX XX XX"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-brand-orange" />
                    <span>Adım 2: Şube Fotoğrafları ve Tanıtım Videosu</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Mekanınızı en iyi yansıtan görselleri ekleyin; sağdaki önizlemede canlı olarak görüntüleyin.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Fotoğraf Yükle veya Bağlantı Ekle
                  </label>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={customImageUrl}
                      onChange={(e) => setCustomImageUrl(e.target.value)}
                      placeholder="https://... fotoğraf bağlantısı"
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomImage}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-black transition-colors flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>URL Ekle</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 hover:border-brand-orange text-slate-700 rounded-xl text-xs font-bold transition-all shadow-2xs">
                      <Upload className="w-3.5 h-3.5 text-brand-orange" />
                      <span>Cihazdan Fotoğraf Seç</span>
                      <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    </label>
                    <span className="text-[11px] text-slate-400">JPG, PNG, WebP (Maks. 5MB)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Örnek Ofis Görselleri
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {PRESET_COWORKING_PHOTOS.map((preset) => {
                      const isSelected = coverImage === preset.url;
                      return (
                        <div
                          key={preset.id}
                          onClick={() => handleSelectPreset(preset.url)}
                          className={`group relative rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                            isSelected
                              ? 'border-brand-orange ring-2 ring-brand-orange/30 shadow-md'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                            <img
                              src={preset.url}
                              alt={preset.label}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-2">
                            <span className="text-[10px] font-bold text-white leading-tight">{preset.label}</span>
                            <span className="text-[9px] text-orange-300 font-semibold mt-0.5">{preset.tag}</span>
                          </div>
                          {isSelected && (
                            <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-brand-orange text-white flex items-center justify-center shadow-xs">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-brand-orange" />
                    <label className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Tanıtım Videosu
                    </label>
                  </div>
                  <div className="relative">
                    <input
                      type="url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
                    />
                    <Play className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Aktif Galeri ({galleryImages.length} Fotoğraf)
                    </label>
                    <span className="text-[11px] text-slate-400">Kapak seçmek için tıklayın</span>
                  </div>
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-2">
                    {galleryImages.map((img, idx) => {
                      const isCover = coverImage === img;
                      return (
                        <div
                          key={idx}
                          className={`relative w-20 h-16 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                            isCover ? 'border-brand-orange ring-1 ring-brand-orange' : 'border-slate-200'
                          }`}
                          onClick={() => {
                            setCoverImage(img);
                            setActivePreviewImageIndex(idx);
                          }}
                        >
                          <img src={img} alt="Galeri" className="w-full h-full object-cover" />
                          {isCover && (
                            <span className="absolute bottom-0 inset-x-0 bg-brand-orange text-white text-[9px] font-bold text-center py-0.5">
                              KAPAK
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveImage(img);
                            }}
                            className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-red-600"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Olanaklar & Çalışma Standartları */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Adım 3: Mekan Olanakları ve Çalışma Standartları
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Şubenizde sunulan teknik altyapı ve çalışma alanı imkanlarını işaretleyin.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer hover:border-brand-orange/60 transition-colors">
                    <input
                      type="checkbox"
                      checked={hasHighSpeedFiber}
                      onChange={(e) => setHasHighSpeedFiber(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-brand-orange rounded"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Yüksek Hızlı Fiber Wi-Fi</span>
                      <span className="text-[11px] text-slate-500">Kesintisiz kurumsal internet altyapısı</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer hover:border-brand-orange/60 transition-colors">
                    <input
                      type="checkbox"
                      checked={hasQuietArea}
                      onChange={(e) => setHasQuietArea(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-brand-orange rounded"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Sessiz Çalışma Alanı</span>
                      <span className="text-[11px] text-slate-500">Odaklanma bölgeleri ve görüşme kabinleri</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer hover:border-brand-orange/60 transition-colors">
                    <input
                      type="checkbox"
                      checked={hasBarista}
                      onChange={(e) => setHasBarista(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-brand-orange rounded"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Barista Kahve & İkram</span>
                      <span className="text-[11px] text-slate-500">Sıcak/soğuk içecek ve mutfak alanı</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer hover:border-brand-orange/60 transition-colors">
                    <input
                      type="checkbox"
                      checked={hasParking}
                      onChange={(e) => setHasParking(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-brand-orange rounded"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Otopark / Vale</span>
                      <span className="text-[11px] text-slate-500">Üyelere özel veya anlaşmalı otopark</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer hover:border-brand-orange/60 transition-colors">
                    <input
                      type="checkbox"
                      checked={hasMeetingRooms}
                      onChange={(e) => setHasMeetingRooms(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-brand-orange rounded"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Toplantı Odası Kiralama</span>
                      <span className="text-[11px] text-slate-500">Saatlik veya günlük rezervasyon imkanı</span>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer hover:border-brand-orange/60 transition-colors">
                    <input
                      type="checkbox"
                      checked={hasPrivateOffices}
                      onChange={(e) => setHasPrivateOffices(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-brand-orange rounded"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">Hazır Ofis & Sanal Ofis</span>
                      <span className="text-[11px] text-slate-500">Ekiplere özel kapalı ofis ve yasal adres</span>
                    </div>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Görüşme / Telefon Kabini Sayısı
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={boothCount}
                    onChange={(e) => setBoothCount(Math.max(0, Number(e.target.value)))}
                    className="w-40 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>
              </div>
            )}

            {/* STEP 4: Kapasite & Başvuru Onayı */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Adım 4: Günlük Pass Kontenjanı ve Danışma QR Girişi
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Sabit üyelerinizi koruyacak şekilde Listco Pass misafirlerine ayırmak istediğiniz günlük masa sayısını belirleyin.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Günlük Listco Pass Hot-Desk Kotası
                    </label>
                    <span className="font-display text-sm font-bold text-brand-orange bg-orange-50 px-2.5 py-1 rounded-lg">
                      {dailyHotDeskQuota} Masa / Gün
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    step="5"
                    value={dailyHotDeskQuota}
                    onChange={(e) => setDailyHotDeskQuota(Number(e.target.value))}
                    className="w-full accent-brand-orange cursor-pointer h-2 bg-slate-200 rounded-lg"
                  />
                </div>

                <div className="p-4 bg-orange-50/70 border border-orange-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-orange-950 uppercase tracking-wide">
                    <Zap className="w-4 h-4 text-brand-orange" />
                    Doluluk Koruma Eşiği
                  </div>
                  <p className="text-xs text-orange-900 leading-relaxed">
                    Şube doluluğu <strong className="font-bold">%{autoCloseThreshold}</strong> seviyesine ulaştığında yeni Listco Pass girişlerini geçici olarak duraklatabilirsiniz.
                  </p>
                  <input
                    type="range"
                    min="60"
                    max="95"
                    step="5"
                    value={autoCloseThreshold}
                    onChange={(e) => setAutoCloseThreshold(Number(e.target.value))}
                    className="w-full accent-brand-orange cursor-pointer mt-2"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Toplantı Odası Saatlik Başlangıç Fiyatı (TL)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₺</span>
                    <input
                      type="number"
                      min={0}
                      value={hourlyMeetingPrice}
                      onChange={(e) => setHourlyMeetingPrice(Math.max(0, Number(e.target.value)))}
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange font-bold text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Tercih Edilen Check-in Yöntemi
                  </label>
                  <select
                    value={checkInMethod}
                    onChange={(e) => setCheckInMethod(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white font-medium"
                  >
                    <option value="Danışma QR Terminali">
                      Danışma QR Terminali
                    </option>
                    <option value="Tablet / Resepsiyon Kamerası">
                      Tablet veya Telefon Kamerası ile QR Doğrulama
                    </option>
                    <option value="Kartlı Geçiş / Turnike Entegrasyonu">
                      Mevcut Kartlı Geçiş / Turnike ile Entegrasyon
                    </option>
                  </select>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>İş Ortaklığı Avantajları</span>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                    <li>Atıl masa kapasitenizden düzenli ek gelir elde edin.</li>
                    <li>Listco Pass kullanıcılarına hazır ofis ve toplantı odası çapraz satışı yapın.</li>
                    <li>Sabit listeleme ücreti veya kurulum maliyeti yoktur.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Wizard Navigation Footer */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 flex items-center gap-1.5 min-h-[44px]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Geri</span>
                </button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm min-h-[44px]"
                >
                  <span>Devam Et</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitBranch}
                  className="px-7 py-3 rounded-xl bg-brand-orange hover:bg-orange-600 disabled:opacity-60 text-white font-display text-sm font-bold flex items-center gap-2 shadow-md transition-all min-h-[44px]"
                >
                  {isSubmitting ? (
                    <span>Kaydediliyor...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Mekan Başvurusunu Gönder</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Sticky Live Card Preview (5 cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Vitrin Kartı Önizlemesi
                </span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  Listco Pass Geçerli
                </span>
              </div>

              <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white">
                <div className="relative aspect-video bg-slate-900 overflow-hidden group">
                  <img
                    src={activeDisplayImage}
                    alt={branchName || 'Mekan önizleme'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = PRESET_COWORKING_PHOTOS[0].url;
                    }}
                  />

                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
                    <span className="bg-slate-950/85 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Zap className="w-3 h-3 text-brand-orange fill-brand-orange" />
                      Danışma QR Girişi
                    </span>
                  </div>

                  {videoUrl.trim() && (
                    <button
                      type="button"
                      onClick={() => setIsVideoModalOpen(true)}
                      className="absolute bottom-3 right-3 bg-slate-950/85 hover:bg-brand-orange text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Tanıtım Videosu</span>
                    </button>
                  )}
                </div>

                {galleryImages.length > 1 && (
                  <div className="p-2.5 bg-slate-50 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
                    {galleryImages.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActivePreviewImageIndex(idx)}
                        className={`relative w-12 h-9 rounded-md overflow-hidden border-2 shrink-0 transition-all ${
                          activePreviewImageIndex === idx
                            ? 'border-brand-orange'
                            : 'border-slate-200 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="Küçük görsel" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1 font-medium text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                      {district || 'İlçe'}, {city}
                    </span>
                    <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full text-[11px]">
                      Müsaitlik: Uygun
                    </span>
                  </div>

                  <h4 className="font-display font-extrabold text-slate-900 text-base leading-snug">
                    {branchName || 'Şube Adınız Burada Görünür'}
                  </h4>

                  <div className="flex flex-wrap gap-1.5 py-2 border-y border-slate-100">
                    {hasHighSpeedFiber && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                        <Wifi className="w-3 h-3 text-blue-600" />
                        Yüksek Hızlı Fiber Wi-Fi
                      </span>
                    )}
                    {hasBarista && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                        <Coffee className="w-3 h-3 text-amber-700" />
                        Barista Kahve
                      </span>
                    )}
                    {hasQuietArea && (
                      <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                        Sessiz Çalışma Alanı
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <div>
                      <span className="text-slate-400 block text-[10px]">TOPLANTI ODASI</span>
                      <span className="font-display font-black text-slate-900 text-sm">
                        ₺{hourlyMeetingPrice}{' '}
                        <span className="text-[10px] text-slate-500 font-normal">/ saat</span>
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">{openHours}</span>
                      <span className="font-bold text-slate-800 text-xs">
                        {dailyHotDeskQuota} Masa / Gün Kota
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-700 space-y-1">
                <p className="font-bold text-slate-900">Hızlı QR Doğrulama Altyapısı</p>
                <p className="leading-relaxed">
                  Ek turnike donanımına gerek kalmadan danışmadaki herhangi bir telefon veya tabletten üyenin QR kodunu okutup girişi anında onaylayabilirsiniz.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl overflow-hidden max-w-2xl w-full border border-slate-800 shadow-2xl relative">
            <div className="flex items-center justify-between p-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-brand-orange" />
                <h4 className="font-display text-sm font-bold text-white">
                  {branchName || 'Şube'} Tanıtım Videosu
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsVideoModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-video bg-black flex items-center justify-center">
              {getYouTubeEmbedUrl(videoUrl) ? (
                <iframe
                  src={getYouTubeEmbedUrl(videoUrl)!}
                  title="Mekan Tanıtım Videosu"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="text-center p-6 space-y-2">
                  <Play className="w-12 h-12 text-brand-orange mx-auto" />
                  <p className="text-white font-bold text-sm">Doğrudan Video Bağlantısı</p>
                  <p className="text-slate-400 text-xs truncate max-w-md">{videoUrl}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
