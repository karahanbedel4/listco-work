import React, { useState } from 'react';
import {
  Building2,
  MapPin,
  Wifi,
  Volume2,
  Coffee,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Zap,
  Sliders,
  DollarSign,
  AlertCircle,
  Sparkles,
  Layers,
  Clock,
  Laptop,
  Image as ImageIcon,
  Video,
  Upload,
  Play,
  X,
  Check,
  Plus
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { compressAndWatermarkImage } from '../utils/mediaUtils';
import { updateVenueInFirestore } from '../services/firebase';
import { Venue } from '../types';

// High-definition curated presets for workspace imagery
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
    label: 'Akustik Akıllı Toplantı Odası',
    url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    tag: 'Toplantı'
  },
  {
    id: 'private-office',
    label: 'Özel Yönetici & Ekip Odası',
    url: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
    tag: 'Hazır Ofis'
  },
  {
    id: 'terrace-view',
    label: 'Panoramik Şehir Manzaralı Teras',
    url: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80',
    tag: 'Teras'
  }
];

export const OnboardingPage: React.FC = () => {
  const { navigateTo, showToast, addNewVenue, user } = useApp();

  const [step, setStep] = useState<number>(1);

  // Form State - Step 1
  const [branchName, setBranchName] = useState('Kolektif House Ataşehir');
  const [city, setCity] = useState('İstanbul');
  const [district, setDistrict] = useState('Ataşehir');
  const [address, setAddress] = useState('Barbaros Mah. Mor Sümbül Sok. No:5, Ataşehir / İstanbul');
  const [openHours, setOpenHours] = useState('08:00 - 21:00');

  // Form State - Step 2 (Visual Media & Video)
  const [coverImage, setCoverImage] = useState<string>(PRESET_COWORKING_PHOTOS[0].url);
  const [galleryImages, setGalleryImages] = useState<string[]>([
    PRESET_COWORKING_PHOTOS[0].url,
    PRESET_COWORKING_PHOTOS[2].url,
    PRESET_COWORKING_PHOTOS[3].url
  ]);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('https://www.youtube.com/watch?v=ScMzIvxBSi4');
  const [activePreviewImageIndex, setActivePreviewImageIndex] = useState(0);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  // Step 3 metrics
  const [downloadSpeed, setDownloadSpeed] = useState<number>(850);
  const [noiseLevel, setNoiseLevel] = useState<number>(44);
  const [boothCount, setBoothCount] = useState<number>(4);
  const [hasBarista, setHasBarista] = useState<boolean>(true);
  const [hasParking, setHasParking] = useState<boolean>(true);

  // Step 4 capacity & reception check-in
  const [dailyHotDeskQuota, setDailyHotDeskQuota] = useState<number>(20);
  const [autoCloseThreshold, setAutoCloseThreshold] = useState<number>(85);
  const [hourlyMeetingPrice, setHourlyMeetingPrice] = useState<number>(450);
  const [checkInMethod, setCheckInMethod] = useState('Danışma QR Terminali (Multinet Modeli - Tavsiye Edilen)');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => {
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
      showToast('⚡ Fotoğraf sıkıştırıldı, 1MB altına düşürüldü, listco.work bandı eklendi ve kaydedildi!');
    } catch (err) {
      showToast('Görsel işlenirken hata oluştu.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('⚠️ Dosya çok büyük (Max 5MB). Lütfen daha küçük bir görsel seçin.');
        return;
      }
      try {
        const processed = await compressAndWatermarkImage(file);
        setGalleryImages((prev) => [processed, ...prev]);
        setCoverImage(processed);
        setActivePreviewImageIndex(0);
        showToast('⚡ Fotoğraf sıkıştırıldı, listco.work bandı işlendi ve veritabanına eklendi!');
      } catch (err) {
        showToast('Dosya sıkıştırma hatası.');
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
      showToast('⚡ Kapak fotoğrafı güncellendi ve listco.work bandı uygulandı!');
    } catch (err) {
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
    setIsSubmitting(true);
    const newVenueId = 'venue_' + branchName.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_' + Date.now();
    const detectedBrand = branchName.split(' ')[0] || 'Workinton';
    const newVenue: Venue = {
      id: newVenueId,
      slug: branchName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      companyId: `comp_${detectedBrand.toLowerCase()}`,
      brandName: user?.company || detectedBrand,
      name: branchName,
      description: `${city} ${district} bölgesinde yüksek hızlı fiber internet ve akustik çalışma alanlarıyla donatılmış prestijli şube.`,
      city: city,
      district: district,
      address: address,
      shortLocation: `${district}, ${city}`,
      isPopularHub: true,
      supportedModels: ['listco_pass', 'private_office', 'meeting_room', 'virtual_office'],
      status: 'active',
      dailyPassQuota: dailyHotDeskQuota,
      coverImage: coverImage,
      galleryImages: galleryImages,
      videoUrl: videoUrl,
      openHours: openHours,
      speedtestMbps: downloadSpeed,
      noiseLevelDb: noiseLevel,
      rating: 4.9,
      reviewCount: 1,
      metroDistanceText: 'Metro çıkışı 1 dk',
      reviews: [],
      availableHotDesks: dailyHotDeskQuota,
      totalHotDesks: dailyHotDeskQuota,
      currentOccupancyRate: 15,
      instantTurnstileAccess: true,
      verifiedPartner: true,
      passTierRequired: 'standard',
      features: {
        baristaCoffee: hasBarista,
        highSpeedFiber: true,
        quietBooths: boothCount > 0,
        parking: hasParking,
        terrace: true,
        lounge: true
      },
      perks: [
        hasBarista ? 'Barista Kahve' : 'Kahve',
        `${downloadSpeed} Mbps Fiber`,
        hasParking ? 'Otopark' : 'Merkezi Konum',
        'QR Turnike'
      ],
      coordinates: {
        lat: city === 'Ankara' ? 39.9334 : city === 'İzmir' ? 38.4237 : 41.0082,
        lng: city === 'Ankara' ? 32.8597 : city === 'İzmir' ? 27.1428 : 28.9784,
        xPercent: 50,
        yPercent: 50
      },
      hourlyMeetingPrice: hourlyMeetingPrice,
      dailyGuestPrice: 450,
      monthlyReadyOfficePrice: 24000,
      monthlyVirtualOfficePrice: 1850,
      subUnits: [
        {
          id: 'sub_1',
          name: 'Hot Desk Alanı',
          type: 'hotdesk',
          capacity: dailyHotDeskQuota,
          hourlyPrice: 150,
          includedInPass: true,
          passTypes: ['standard', 'premium'],
          features: ['Fiber İnternet', 'Priz', 'Ergonomik Masa'],
          imageUrl: coverImage
        },
        {
          id: 'sub_2',
          name: 'Akustik Toplantı Odası',
          type: 'meeting',
          capacity: 8,
          hourlyPrice: hourlyMeetingPrice,
          includedInPass: false,
          passTypes: ['premium'],
          features: ['Sunum Ekranı', 'Whiteboard', 'Akustik Yalıtım'],
          imageUrl: coverImage
        },
        {
          id: 'sub_3',
          name: '6 Kişilik Hazır Ofis',
          type: 'private',
          capacity: 6,
          hourlyPrice: 950,
          includedInPass: false,
          passTypes: ['premium'],
          features: ['7/24 Kartlı Giriş', 'Yasal Adres', 'Sekreterya'],
          imageUrl: coverImage
        }
      ]
    };

    await addNewVenue(newVenue, user?.email || 'partner@listco.work');
    setIsSubmitting(false);
    showToast('🎉 Tebrikler! Şubeniz ve medya dosyalarınız Firebase veritabanına kalıcı olarak kaydedildi!');
    navigateTo('partner');
  };

  // Extract YouTube ID for embed preview
  const getYouTubeEmbedUrl = (url: string) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : null;
  };

  const activeDisplayImage = galleryImages[activePreviewImageIndex] || coverImage;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header Badge & Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-brand-orange text-xs font-bold tracking-wider uppercase mb-2">
              <span className="w-2 h-2 rounded-full bg-brand-orange animate-ping" />
              Partner Portal · Şube & Görsel Sihirbazı
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Yeni Şube, Görsel & Kapasite Kayıt Akışı
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Listco Pass™ ağına katılmak için şube fotoğraflarını, tanıtım videosunu, kapasitesini ve danışma QR sistemini yapılandırın.
            </p>
          </div>

          <div className="flex items-center gap-2.5 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-xs self-start sm:self-auto">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] text-slate-400 font-semibold uppercase">Doğrulama Durumu</p>
              <p className="text-xs font-bold text-slate-900 flex items-center gap-1">
                <span>Kurumsal Partner</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500" />
              </p>
            </div>
          </div>
        </div>

        {/* 4-Step Progress Tracker */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-xs mb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { num: 1, title: 'Konum & Bilgiler', desc: 'Adres & Çalışma Saatleri' },
              { num: 2, title: 'Fotoğraf & Video', desc: 'Görseller & Tanıtım Videosu' },
              { num: 3, title: 'Deneyim Metrikleri', desc: 'Speedtest & Akustik dB' },
              { num: 4, title: 'Kapasite & Danışma QR', desc: 'Multinet Modeli Giriş & Yayın' }
            ].map((s) => (
              <div
                key={s.num}
                onClick={() => setStep(s.num)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  step === s.num
                    ? 'border-brand-orange bg-orange-50/50 ring-1 ring-brand-orange'
                    : step > s.num
                    ? 'border-emerald-200 bg-emerald-50/30'
                    : 'border-slate-200 bg-slate-50 opacity-60'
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

        {/* Form Body Split: 7 Cols Inputs, 5 Cols Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Form (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            {/* STEP 1: Konum & Temel Bilgiler */}
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Adım 1: Şube Konumu ve Çalışma Saatleri
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Üyelerin mekanınızı haritada kolayca bulabilmesi için konum ve açık saatleri girin.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Şube / Coworking Ticari Adı *
                  </label>
                  <input
                    type="text"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    placeholder="Örn: Kolektif House Maslak"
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
                      placeholder="Örn: Ataşehir veya Levent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Tam Açık Adres ve Kat Bilgisi *
                  </label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    placeholder="Plaza adı, kat no ve sokak adresi"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Haftalık Çalışma Saatleri *
                  </label>
                  <input
                    type="text"
                    value={openHours}
                    onChange={(e) => setOpenHours(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    placeholder="Örn: 08:30 - 21:00 (Hafta sonu 09:00 - 18:00)"
                  />
                </div>
              </div>
            )}

            {/* STEP 2: Fotoğraf & Tanıtım Videosu Ekleme */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-brand-orange" />
                    <span>Adım 2: Şube Fotoğrafları & Tanıtım Videosu</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Mekanınızı yayınlamadan önce zengin görseller ve tanıtım videosu ekleyin; sağdaki canlı önizlemede anında görün.
                  </p>
                </div>

                {/* 1. Direct Image URL & File Upload */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Özel Mekan Fotoğrafı Yükle veya Bağlantı Ekle
                  </label>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={customImageUrl}
                      onChange={(e) => setCustomImageUrl(e.target.value)}
                      placeholder="https://... fotoğraf URL bağlantısı yapıştırın"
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
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                    <span className="text-[11px] text-slate-400">JPG, PNG, WebP desteklenir.</span>
                  </div>
                </div>

                {/* 2. Curated High-Quality Presets */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Hızlı Seçim: Doğrulanmış Stüdyo Çekimleri
                  </label>
                  <p className="text-[11px] text-slate-500 mb-3">
                    Henüz profesyonel fotoğrafınız yoksa aşağıdaki yüksek kaliteli stüdyo karelerinden seçip vitrinde sergileyebilirsiniz.
                  </p>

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
                            <span className="text-[10px] font-bold text-white leading-tight">
                              {preset.label}
                            </span>
                            <span className="text-[9px] text-orange-300 font-semibold mt-0.5">
                              {preset.tag}
                            </span>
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

                {/* 3. Promo Video URL */}
                <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-brand-orange" />
                    <label className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Mekan Tanıtım Videosu (YouTube / Vimeo / MP4)
                    </label>
                  </div>
                  <p className="text-xs text-slate-600">
                    Kullanıcılar ilanınıza tıkladığında veya önizlemede mekanın video turunu izleyebilirler.
                  </p>
                  <div className="relative">
                    <input
                      type="url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=... veya Vimeo / MP4 video linki"
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-orange-200 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
                    />
                    <Play className="w-4 h-4 text-brand-orange absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* 4. Active Gallery List */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Aktif Galeri ({galleryImages.length} Fotoğraf)
                    </label>
                    <span className="text-[11px] text-slate-400">Kapak yapmak için fotoğrafa tıklayın</span>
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

            {/* STEP 3: Deneyim ve Donanım Metrikleri */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Adım 3: Donanım ve Akustik Standartları
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Listco Pass üyeleri yüksek hız ve akustik konfor bekler. Doğrulanmış değerleri girin.
                  </p>
                </div>

                {/* Speedtest Slider */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Wifi className="w-4 h-4 text-blue-600" />
                      Speedtest Fiber İndirme Hızı (Mbps)
                    </label>
                    <span className="font-display text-sm font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                      {downloadSpeed} Mbps
                    </span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="1000"
                    step="50"
                    value={downloadSpeed}
                    onChange={(e) => setDownloadSpeed(Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                  />
                </div>

                {/* Noise Level Slider */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-emerald-600" />
                      Akustik Arka Plan Gürültü Seviyesi (dB)
                    </label>
                    <span className="font-display text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                      {noiseLevel} dB (Kütüphane Sessizliği)
                    </span>
                  </div>
                  <input
                    type="range"
                    min="35"
                    max="65"
                    step="1"
                    value={noiseLevel}
                    onChange={(e) => setNoiseLevel(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer text-xs font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      checked={hasBarista}
                      onChange={(e) => setHasBarista(e.target.checked)}
                      className="w-4 h-4 accent-brand-orange rounded"
                    />
                    <span>Barista Kahve</span>
                  </label>
                  <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer text-xs font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      checked={hasParking}
                      onChange={(e) => setHasParking(e.target.checked)}
                      className="w-4 h-4 accent-brand-orange rounded"
                    />
                    <span>Otopark / Vale</span>
                  </label>
                  <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-semibold text-slate-800">
                    <span>Telefon Kabini:</span>
                    <span className="font-bold text-brand-orange">{boothCount} Adet</span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Kapasite, Fiyat ve Danışma QR Terminali (Multinet Modeli) */}
            {step === 4 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Adım 4: Günlük Pass Kontenjanı ve Danışma QR Terminali
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Kendi sabit üyelerinizi mağdur etmemek için Listco Pass üyelerine ayrılan kontenjanı sınırlayabilirsiniz.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Günlük Listco Pass Hot-Desk Masası Kotası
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

                {/* Automatic Capacity Protection */}
                <div className="p-4 bg-orange-50/70 border border-orange-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-orange-950 uppercase tracking-wide">
                    <Zap className="w-4 h-4 text-brand-orange" />
                    Otomatik Giriş Kapatma & Doluluk Koruma Eşiği
                  </div>
                  <p className="text-xs text-orange-900 leading-relaxed">
                    Şubenizdeki genel doluluk oranı{' '}
                    <strong className="font-bold">%{autoCloseThreshold}</strong> seviyesine ulaştığında,
                    sistem yeni Listco Pass girişlerini otomatik olarak kilitler ve uygulamada "Dolu" gösterir.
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
                  <div className="flex justify-between text-[11px] text-orange-800 font-semibold">
                    <span>%60 (Erken Koruma)</span>
                    <span>%{autoCloseThreshold} Seçili</span>
                    <span>%95 (Maksimum Verim)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Harici Toplantı Odası Saatlik Taban Fiyatı (TL)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                      ₺
                    </span>
                    <input
                      type="number"
                      value={hourlyMeetingPrice}
                      onChange={(e) => setHourlyMeetingPrice(Number(e.target.value))}
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange font-bold text-slate-800"
                    />
                  </div>
                </div>

                {/* Check-in Method Selection (Multinet / Ticket / Edenred Reception Model) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Geçiş & Check-in Kontrol Metodu
                  </label>
                  <select
                    value={checkInMethod}
                    onChange={(e) => setCheckInMethod(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white font-medium"
                  >
                    <option value="Danışma QR Terminali (Multinet Modeli - Tavsiye Edilen)">
                      Danışma QR Terminali (Multinet & Edenred Modeli - Donanım Yatırımı Gerektirmez)
                    </option>
                    <option value="Kamera & Tablet Resepsiyon Girişi">
                      Tablet / Banko Resepsiyon Kamerasıyla QR Okutma
                    </option>
                    <option value="Turnike API & Webhook Donanımı">
                      Opsiyonel: Fiziksel Turnike / Kapı Röle Entegrasyonu (Mifare / ZKTeco)
                    </option>
                  </select>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Listco Host Gelir Modeli & Danışma Kolaylığı</span>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                    <li>Listco Pass üzerinden gerçekleşen her tekil giriş başına sabit hak ediş (₺115 net).</li>
                    <li>Bankodaki personel herhangi bir tablet veya telefon kamerasıyla üyenin QR kodunu okutup girişi hemen onaylayabilir.</li>
                    <li>Sıfır sabit listeleme veya turnike altyapı ücreti.</li>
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
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-brand-navy text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm min-h-[44px]"
                >
                  <span>Devam Et</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitBranch}
                  className="px-8 py-3 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-sm font-bold flex items-center gap-2 shadow-md hover:shadow-lg transition-all min-h-[44px]"
                >
                  {isSubmitting ? (
                    <span>Doğrulanıyor...</span>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 fill-white" />
                      <span>Şubeyi Canlıya Al & QR Terminalini Başlat</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Sticky Live Card Simulation Preview (5 cols) */}
          <div className="lg:col-span-5 sticky top-32">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Canlı Vitrin Önizlemesi
                  </span>
                </div>
                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/50">
                  Yayında Görünecek Hali
                </span>
              </div>

              {/* Realistic Mockup Venue Card */}
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white hover:shadow-md transition-shadow">
                {/* Main Image with Badges & Video Play Button */}
                <div className="relative aspect-video bg-slate-900 overflow-hidden group">
                  <img
                    src={activeDisplayImage}
                    alt={branchName}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      // Fallback to high-res open space if broken
                      (e.currentTarget as HTMLImageElement).src = PRESET_COWORKING_PHOTOS[0].url;
                    }}
                  />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
                    <span className="bg-slate-950/85 backdrop-blur-md text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                      <Zap className="w-3 h-3 text-brand-orange fill-brand-orange" />
                      Danışma QR Girişi
                    </span>
                    <span className="bg-emerald-600/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                      Doğrulanmış Mekan
                    </span>
                  </div>

                  {/* Video Play Overlay Button */}
                  {videoUrl && (
                    <button
                      type="button"
                      onClick={() => setIsVideoModalOpen(true)}
                      className="absolute bottom-3 right-3 bg-slate-950/85 hover:bg-brand-orange backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-md transition-all group-hover:scale-105"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Tanıtım Videosu</span>
                    </button>
                  )}
                </div>

                {/* Photo Gallery Thumbnail Switcher */}
                {galleryImages.length > 1 && (
                  <div className="p-2.5 bg-slate-50 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
                    {galleryImages.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActivePreviewImageIndex(idx)}
                        className={`relative w-12 h-9 rounded-md overflow-hidden border-2 shrink-0 transition-all ${
                          activePreviewImageIndex === idx
                            ? 'border-brand-orange ring-1 ring-brand-orange'
                            : 'border-slate-200 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                      </button>
                    ))}
                    <span className="text-[10px] text-slate-400 font-medium ml-1 shrink-0">
                      Fotoğraf {activePreviewImageIndex + 1}/{galleryImages.length}
                    </span>
                  </div>
                )}

                {/* Card Content Details */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1 font-medium text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                      {district}, {city}
                    </span>
                    <span className="text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-full text-[11px]">
                      ★ 4.9 (Yeni Şube)
                    </span>
                  </div>

                  <h4 className="font-display font-extrabold text-slate-900 text-base leading-snug">
                    {branchName || 'Şube Adı'}
                  </h4>

                  {/* Performance Indicators */}
                  <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-100 text-center">
                    <div className="bg-slate-50 rounded-lg p-1.5">
                      <span className="text-[10px] text-slate-400 block font-semibold">FİBER İNTERNET</span>
                      <span className="font-display text-xs font-bold text-blue-600 flex items-center justify-center gap-1 mt-0.5">
                        <Wifi className="w-3 h-3" />
                        {downloadSpeed} Mbps
                      </span>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-1.5">
                      <span className="text-[10px] text-slate-400 block font-semibold">AKUSTİK</span>
                      <span className="font-display text-xs font-bold text-emerald-600 flex items-center justify-center gap-1 mt-0.5">
                        <Volume2 className="w-3 h-3" />
                        {noiseLevel} dB
                      </span>
                    </div>

                    <div className="bg-slate-50 rounded-lg p-1.5">
                      <span className="text-[10px] text-slate-400 block font-semibold">PASS KOTASI</span>
                      <span className="font-display text-xs font-bold text-brand-orange mt-0.5 block">
                        {dailyHotDeskQuota} Masa / Gün
                      </span>
                    </div>
                  </div>

                  {/* Price & Turnstile Status */}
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
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[11px]">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Danışma QR Hazır
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informational reassurance */}
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200/80 text-[11px] text-blue-900 space-y-1">
                <p className="font-bold flex items-center gap-1">
                  <span>💡 Multinet & Edenred Mantığında Kolay Geçiş:</span>
                </p>
                <p className="text-blue-800 leading-relaxed">
                  Turnike donanımına gerek yoktur. Üye bankoya geldiğinde danışmadaki personel telefon veya tablet kamerasıyla QR okutup anında geçişi onaylar.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Modal if user previews promo video */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl overflow-hidden max-w-2xl w-full border border-slate-800 shadow-2xl relative">
            <div className="flex items-center justify-between p-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-brand-orange" />
                <h4 className="font-display text-sm font-bold text-white">{branchName} Tanıtım Videosu</h4>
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
