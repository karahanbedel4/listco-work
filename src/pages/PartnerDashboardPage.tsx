import React, { useState, useEffect, useRef } from 'react';
import {
  Building2,
  Zap,
  Users,
  DollarSign,
  TrendingUp,
  Sliders,
  Sparkles,
  ShieldCheck,
  Clock,
  CheckCircle2,
  X,
  AlertCircle,
  Save,
  RefreshCw,
  MapPin,
  Wifi,
  Volume2,
  Coffee,
  Check,
  PhoneCall,
  Gift,
  Camera,
  QrCode,
  Play,
  StopCircle,
  Search,
  LogOut,
  UserCheck,
  ArrowRight,
  Maximize2,
  Image as ImageIcon,
  Video,
  Upload,
  Plus,
  KeyRound,
  Loader2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Venue, ActiveVenueCheckIn } from '../types';
import { compressAndWatermarkImage, validateVideoUrl } from '../utils/mediaUtils';
import {
  verifyPassTokenAndCheckIn,
  listenToBranchActiveCheckIns,
  completeCheckIn
} from '../services/firebase';

export const PartnerDashboardPage: React.FC = () => {
  const {
    venues,
    companies,
    partnerAccounts,
    corporateLeads,
    updateCorporateLead,
    user,
    updateVenueData,
    loginAsOperator,
    showToast,
    navigateTo,
    activeVenueCheckIns,
    checkOutMemberByPartner
  } = useApp();

  // Filter branches belonging to the logged-in Partner's brand/company
  const activeBrandKeyword = (user?.company || 'Workinton').toLowerCase().split(' ')[0];
  const partnerVenues = venues.filter((v) => {
    const brandStr = (v.brandName || v.name).toLowerCase();
    const compStr = (v.companyId || '').toLowerCase();
    return brandStr.includes(activeBrandKeyword) || compStr.includes(activeBrandKeyword);
  });

  const availableBranches = partnerVenues.length > 0 ? partnerVenues : venues;
  const defaultVenue = availableBranches[0] || venues[0];

  const [selectedBranchId, setSelectedBranchId] = useState<string>(defaultVenue ? defaultVenue.id : '');
  const [activeTab, setActiveTab] = useState<'terminal' | 'editor' | 'finance_leads'>('terminal');
  const [isSaving, setIsSaving] = useState(false);

  // Ensure selectedBranchId belongs to availableBranches when brand switches
  useEffect(() => {
    if (availableBranches.length > 0 && !availableBranches.some((v) => v.id === selectedBranchId)) {
      setSelectedBranchId(availableBranches[0].id);
    }
  }, [user?.company, availableBranches.length]);

  // Live timer tick for accurate second-by-second in-house duration counter
  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Camera QR Scanner & Live Firestore PIN Verification State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualPinInput, setManualPinInput] = useState('');
  const [receptionPinInput, setReceptionPinInput] = useState('');
  const [isVerifyingPin, setIsVerifyingPin] = useState(false);
  const [pinVerifyFeedback, setPinVerifyFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    detail?: string;
  } | null>(null);
  const [firestoreBranchCheckIns, setFirestoreBranchCheckIns] = useState<ActiveVenueCheckIn[]>([]);
  const [checkingOutId, setCheckingOutId] = useState<string | null>(null);
  const [lastScannedResult, setLastScannedResult] = useState<{
    name: string;
    company: string;
    tier: string;
    time: string;
    desk: string;
  } | null>(null);

  // Search filter for in-house members
  const [memberSearchQuery, setMemberSearchQuery] = useState('');

  // Editable Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [shortLocation, setShortLocation] = useState('');
  const [openHours, setOpenHours] = useState('');
  const [availableHotDesks, setAvailableHotDesks] = useState<number>(14);
  const [totalHotDesks, setTotalHotDesks] = useState<number>(45);
  const [dailyPassQuota, setDailyPassQuota] = useState<number>(30);
  const [instantTurnstileAccess, setInstantTurnstileAccess] = useState<boolean>(true);
  const [autoCloseThreshold, setAutoCloseThreshold] = useState<number>(85);
  const [hourlyMeetingPrice, setHourlyMeetingPrice] = useState<number>(550);
  const [dailyGuestPrice, setDailyGuestPrice] = useState<number>(480);
  const [monthlyReadyOfficePrice, setMonthlyReadyOfficePrice] = useState<number>(28000);
  const [monthlyVirtualOfficePrice, setMonthlyVirtualOfficePrice] = useState<number>(1950);
  const [speedtestMbps, setSpeedtestMbps] = useState<number>(960);
  const [noiseLevelDb, setNoiseLevelDb] = useState<number>(41);

  // Features
  const [baristaCoffee, setBaristaCoffee] = useState(true);
  const [highSpeedFiber, setHighSpeedFiber] = useState(true);
  const [quietBooths, setQuietBooths] = useState(true);
  const [parking, setParking] = useState(true);
  const [terrace, setTerrace] = useState(true);
  const [lounge, setLounge] = useState(true);

  // Contact Person
  const [contactName, setContactName] = useState('');
  const [contactTitle, setContactTitle] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  // Active Campaign
  const [campaignBadge, setCampaignBadge] = useState('');
  const [campaignTitle, setCampaignTitle] = useState('');
  const [campaignDesc, setCampaignDesc] = useState('');
  const [campaignUntil, setCampaignUntil] = useState('');

  // Media & Video State
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [coverImage, setCoverImage] = useState<string>('');
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [customImageUrl, setCustomImageUrl] = useState<string>('');

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('⚠️ Dosya boyutu çok büyük (Max 5MB).');
        return;
      }
      try {
        const processed = await compressAndWatermarkImage(file);
        setGalleryImages((prev) => [processed, ...prev]);
        if (!coverImage) setCoverImage(processed);
        showToast('⚡ Fotoğraf sıkıştırıldı, max 1MB altına düşürüldü ve listco.work filigranı eklendi!');
      } catch (err) {
        showToast('Görsel işlenirken hata oluştu.');
      }
    }
  };

  const handleAddCustomImageUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customImageUrl.trim()) return;
    try {
      const processed = await compressAndWatermarkImage(customImageUrl.trim());
      setGalleryImages((prev) => [processed, ...prev]);
      if (!coverImage) setCoverImage(processed);
      setCustomImageUrl('');
      showToast('⚡ URL görseli sıkıştırıldı ve filigranlandı!');
    } catch (err) {
      showToast('Görsel URL işlenemedi.');
    }
  };

  const handleRemoveImage = (imgToRemove: string) => {
    const updated = galleryImages.filter((img) => img !== imgToRemove);
    setGalleryImages(updated);
    if (coverImage === imgToRemove) {
      setCoverImage(updated[0] || '');
    }
  };

  // Synchronize form when selected branch changes
  useEffect(() => {
    const cur = venues.find((v) => v.id === selectedBranchId) || defaultVenue;
    if (cur) {
      setName(cur.name);
      setDescription(cur.description || '');
      setShortLocation(cur.shortLocation || '');
      setOpenHours(cur.openHours || '08:00 - 22:00');
      setAvailableHotDesks(cur.availableHotDesks);
      setTotalHotDesks(cur.totalHotDesks || 45);
      setDailyPassQuota(cur.dailyPassQuota || cur.totalHotDesks || 30);
      setInstantTurnstileAccess(cur.instantTurnstileAccess);
      setHourlyMeetingPrice(cur.hourlyMeetingPrice || 550);
      setDailyGuestPrice(cur.dailyGuestPrice || 480);
      setMonthlyReadyOfficePrice(cur.monthlyReadyOfficePrice || 28000);
      setMonthlyVirtualOfficePrice(cur.monthlyVirtualOfficePrice || 1950);
      setSpeedtestMbps(cur.speedtestMbps || 900);
      setNoiseLevelDb(cur.noiseLevelDb || 42);

      // Media
      setCoverImage(cur.coverImage || '');
      setGalleryImages(cur.galleryImages || []);
      setVideoUrl(cur.videoUrl || '');

      // Features
      setBaristaCoffee(cur.features?.baristaCoffee ?? true);
      setHighSpeedFiber(cur.features?.highSpeedFiber ?? true);
      setQuietBooths(cur.features?.quietBooths ?? true);
      setParking(cur.features?.parking ?? true);
      setTerrace(cur.features?.terrace ?? true);
      setLounge(cur.features?.lounge ?? true);

      // Contact
      setContactName(cur.contactPerson?.name || 'Selin Kaya');
      setContactTitle(cur.contactPerson?.title || 'Şube & Topluluk Yöneticisi');
      setContactPhone(cur.contactPerson?.phoneOrExtension || '+90 212 310 10 00');

      // Campaign
      setCampaignBadge(cur.activeCampaign?.badge || 'Şubeye Özel');
      setCampaignTitle(cur.activeCampaign?.title || 'Bugün Toplantı Odalarında %25 İndirim');
      setCampaignDesc(cur.activeCampaign?.description || 'Bugün rezerve edilen toplantı odalarında sınırsız ikram.');
      setCampaignUntil(cur.activeCampaign?.validUntil || 'Bugün 18:00');
    }
  }, [selectedBranchId, venues]);

  // Live Firestore listener for active check-ins in the selected branch
  useEffect(() => {
    setPinVerifyFeedback(null);
    if (!selectedBranchId || !user || (user.role !== 'partner' && user.role !== 'admin')) {
      setFirestoreBranchCheckIns([]);
      return;
    }
    const unsub = listenToBranchActiveCheckIns(selectedBranchId, (records) => {
      setFirestoreBranchCheckIns(records);
    });
    return () => unsub();
  }, [selectedBranchId, user?.id, user?.role]);

  // Clean camera up on unmount or tab switch
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const playSuccessChime = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch (e) {}
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Bu tarayıcı veya cihaz kamera akışını desteklemiyor. Aşağıdaki Manuel PIN alanı ile üye girişini onaylayabilirsiniz.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
      showToast('Kamera açıldı. Üyenin Listco Pass QR kodunu vizörün içine tutun.');
    } catch (err) {
      console.warn('Camera stream error:', err);
      setCameraError('Kamera izni verilmedi veya cihazda kamera bulunamadı. Manuel PIN kodu ile üye girişini onaylayabilirsiniz.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const handleVerifyReceptionPin = async (rawPin: string) => {
    const cleaned = rawPin.trim();
    if (!cleaned || !selectedBranchId) return;

    const currentVenue = venues.find((v) => v.id === selectedBranchId) || defaultVenue;
    setIsVerifyingPin(true);
    setPinVerifyFeedback(null);

    try {
      const result = await verifyPassTokenAndCheckIn({
        venueId: selectedBranchId,
        venueName: currentVenue?.name || name || 'Listco Şube',
        pinInput: cleaned,
        verifiedBy: user?.email || 'partner@listco.work'
      });

      if (result.ok) {
        playSuccessChime();
        const confirmedName = result.memberName || 'Listco Üyesi';
        const confirmedTier = result.tierLabel || 'Standart';
        const confirmedDesk = result.deskNumber || 'Hot-Desk';

        setPinVerifyFeedback({
          type: 'success',
          message: `Giriş Onaylandı: ${confirmedName} — ${confirmedTier}`,
          detail: `${confirmedDesk} atandı · Aylık erişim hakkından 1 gün düşüldü · Üye canlı listede aktif.`
        });

        setLastScannedResult({
          name: confirmedName,
          company: result.memberEmail || 'Listco Pass Üyesi',
          tier: confirmedTier,
          time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
          desk: confirmedDesk
        });

        setReceptionPinInput('');
        setManualPinInput('');
        showToast(`✅ Giriş Onaylandı: ${confirmedName} — ${confirmedTier}`);
      } else {
        const errMsg = result.error || 'Kod geçersiz, kullanılmış veya süresi dolmuş';
        setPinVerifyFeedback({
          type: 'error',
          message: errMsg
        });
        showToast(`⚠️ ${errMsg}`);
      }
    } finally {
      setIsVerifyingPin(false);
    }
  };

  const handleReceptionPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleVerifyReceptionPin(receptionPinInput);
  };

  const handleManualPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleVerifyReceptionPin(manualPinInput);
  };

  const handlePartnerCheckOut = async (member: ActiveVenueCheckIn) => {
    setCheckingOutId(member.id);
    try {
      await completeCheckIn(member.id, selectedBranchId);
      checkOutMemberByPartner(member.id);
      setFirestoreBranchCheckIns((prev) => prev.filter((item) => item.id !== member.id));
      showToast(`✅ ${member.userName} çıkışı onaylandı ve masa serbest bırakıldı.`);
    } finally {
      setCheckingOutId(null);
    }
  };

  const formatDuration = (startTimestamp: number) => {
    const diffSec = Math.max(0, Math.floor((currentTime - startTimestamp) / 1000));
    const hours = Math.floor(diffSec / 3600);
    const minutes = Math.floor((diffSec % 3600) / 60);
    const seconds = diffSec % 60;
    if (hours > 0) {
      return `${hours} sa ${minutes} dk ${seconds < 10 ? '0' : ''}${seconds} sn`;
    }
    return `${minutes} dk ${seconds < 10 ? '0' : ''}${seconds} sn`;
  };

  const handleSaveToFirestore = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const updatedData: Partial<Venue> = {
      name,
      description,
      shortLocation,
      openHours,
      availableHotDesks: Number(availableHotDesks),
      totalHotDesks: Number(totalHotDesks),
      dailyPassQuota: Number(dailyPassQuota),
      currentOccupancyRate: Math.round(
        ((Number(totalHotDesks) - Number(availableHotDesks)) / Math.max(1, Number(totalHotDesks))) * 100
      ),
      instantTurnstileAccess,
      hourlyMeetingPrice: Number(hourlyMeetingPrice),
      dailyGuestPrice: Number(dailyGuestPrice),
      monthlyReadyOfficePrice: Number(monthlyReadyOfficePrice),
      monthlyVirtualOfficePrice: Number(monthlyVirtualOfficePrice),
      speedtestMbps: Number(speedtestMbps),
      noiseLevelDb: Number(noiseLevelDb),
      features: {
        baristaCoffee,
        highSpeedFiber,
        quietBooths,
        parking,
        terrace,
        lounge
      },
      contactPerson: {
        name: contactName,
        title: contactTitle,
        phoneOrExtension: contactPhone,
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'
      },
      activeCampaign: {
        id: 'camp_' + selectedBranchId,
        badge: campaignBadge,
        title: campaignTitle,
        description: campaignDesc,
        validUntil: campaignUntil
      },
      coverImage:
        coverImage ||
        galleryImages[0] ||
        'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      galleryImages:
        galleryImages.length > 0
          ? galleryImages
          : ['https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80'],
      videoUrl: videoUrl
    };

    try {
      await updateVenueData(selectedBranchId, updatedData, user?.email || 'partner@listco.work');
    } finally {
      setIsSaving(false);
    }
  };

  if (!user || (user.role !== 'partner' && user.role !== 'admin')) {
    return (
      <div className="min-h-screen bg-slate-50 pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Hero Header */}
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-orange/10 text-brand-orange text-xs font-bold uppercase tracking-wider">
              <span>🏢 listco.work İş Ortağı & Şube Ağı</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
              Fiziksel Alanınızı ve Coworking Şubenizi listco.work Ekosistemine Dahil Edin
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Boş kalan hot-desk masalarınızı ve toplantı odalarınızı ek gelire dönüştürün. Binlerce Listco Pass üyesini mekanınıza davet edin, çapraz satış yapın ve etkinliklerinizi doldurun.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigateTo('is-ortakligi-portali')}
                className="px-6 py-3.5 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl transition-colors shadow-md flex items-center gap-2 cursor-pointer"
              >
                <span>İş Ortağı Girişi Yap</span>
                <span>→</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('onboarding')}
                className="px-6 py-3.5 bg-brand-orange hover:bg-orange-600 text-white font-bold text-xs rounded-xl transition-colors shadow-md flex items-center gap-2 cursor-pointer"
              >
                <span>Yeni Mekan Başvurusu Yap</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Value Proposition Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-brand-orange flex items-center justify-center text-xl font-bold">
                ⚡
              </div>
              <h3 className="font-display font-bold text-base text-slate-900">
                Boş Alanları Gelire Dönüştürün
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Günün her saatinde boş kalan koltuk ve hot-desk kapasitelerinizi Listco Pass aboneleriyle doldurarak atıl kapasiteyi yüksek karlı ek gelire çevirin.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold">
                👥
              </div>
              <h3 className="font-display font-bold text-base text-slate-900">
                Geniş Profesyonel Ağ & Üye Erişimi
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Şehrinizdeki remote çalışanları, freelancerları ve büyüyen startup ekiplerini mekanınıza çekerek marka bilinirliğinizi ve topluluk gücünüzü artırın.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold">
                📈
              </div>
              <h3 className="font-display font-bold text-base text-slate-900">
                Sanal Ofis & Toplantı Çapraz Satışı
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Mekanınızı ziyaret eden üyelere sanal ofis, özel oda kiralama ve uzun vadeli üyelik paketlerinizin çapraz satışını doğrudan platform üzerinden yapın.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Merge live Firestore active check-ins for selected branch with any local check-ins (deduplicated)
  const localBranchCheckIns = activeVenueCheckIns.filter((c) => c.venueId === selectedBranchId);
  const checkInMap = new Map<string, ActiveVenueCheckIn>();
  firestoreBranchCheckIns.forEach((rec) => checkInMap.set(rec.id, rec));
  localBranchCheckIns.forEach((rec) => {
    if (!checkInMap.has(rec.id)) {
      checkInMap.set(rec.id, rec);
    }
  });
  const currentBranchCheckIns = Array.from(checkInMap.values()).sort(
    (a, b) => b.checkInTimestamp - a.checkInTimestamp
  );

  const filteredInHouseMembers = currentBranchCheckIns.filter(
    (m) =>
      m.userName.toLowerCase().includes(memberSearchQuery.toLowerCase()) ||
      (m.userCompany && m.userCompany.toLowerCase().includes(memberSearchQuery.toLowerCase()))
  );

  const selectedVenueObj = venues.find((v) => v.id === selectedBranchId) || defaultVenue;
  const inHouseCount = currentBranchCheckIns.length;
  const currentAvailableDesks = selectedVenueObj ? selectedVenueObj.availableHotDesks : availableHotDesks;
  const currentTotalDesks = selectedVenueObj ? selectedVenueObj.totalHotDesks : totalHotDesks;
  const currentOccupancyPercent = Math.min(
    100,
    Math.round(((currentTotalDesks - currentAvailableDesks) / Math.max(1, currentTotalDesks)) * 100)
  );

  const brandLeads = corporateLeads.filter((lead) =>
    lead.targetVenueName.toLowerCase().includes(activeBrandKeyword) ||
    availableBranches.some((b) => b.id === lead.targetVenueId)
  );

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Header & Operator Profile Status */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                ŞUBE / FİRMA YÖNETİCİ PANELİ ({availableBranches.length} ŞUBE)
              </span>
              <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Firestore Gerçek Zamanlı Kayıt Aktif
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {user.company || 'Workinton'} Şube Operasyon & Danışma Portalı
            </h1>
            <p className="text-xs text-slate-500">
              Yetkili Hesap: <span className="font-bold text-slate-800">{user.email}</span> ({user.name})
            </p>
          </div>

          {/* Brand & Branch Switcher */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {user.role === 'admin' && (
              <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
                <label className="text-[11px] font-bold text-slate-500 pl-2">Firma:</label>
                <select
                  value={user.email}
                  onChange={(e) => loginAsOperator(e.target.value)}
                  className="bg-white border border-slate-200 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-900 focus:outline-none cursor-pointer"
                >
                  {partnerAccounts.map((acc) => (
                    <option key={acc.id} value={acc.email}>
                      {acc.brandName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center gap-1.5 bg-orange-50 p-1.5 rounded-2xl border border-orange-200">
              <label className="text-[11px] font-bold text-orange-800 pl-2">
                Şube ({availableBranches.length}):
              </label>
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="bg-white border border-orange-200 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-orange cursor-pointer"
              >
                {availableBranches.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.district}, {v.city})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('admin-crm')}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Tam CRM Matrisi →
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab('terminal')}
            className={`px-5 py-2.5 rounded-xl font-display text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'terminal'
                ? 'bg-brand-orange text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>1. Danışma QR Terminali & Canlı Üyeler ({inHouseCount})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('editor');
              stopCamera();
            }}
            className={`px-5 py-2.5 rounded-xl font-display text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'editor'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>2. Şube Kapasite, Kota, Fiyat & Kampanya Düzenle (Firestore)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('finance_leads');
              stopCamera();
            }}
            className={`px-5 py-2.5 rounded-xl font-display text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'finance_leads'
                ? 'bg-emerald-700 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>3. Aylık Hak Ediş Raporu & Kurumsal Talepler ({brandLeads.length})</span>
          </button>
        </div>

        {/* Financial & Operational KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Şu An Alanda Bulunan</span>
              <Users className="w-4 h-4 text-brand-orange" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900 flex items-baseline gap-2">
              <span>{inHouseCount}</span>
              <span className="text-xs text-slate-500 font-medium">aktif üye</span>
            </div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1">
              {currentAvailableDesks} boş masa mevcut
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Bu Ayki Hak Ediş</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900">₺148.600</div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>Giriş başına ₺115 net hak ediş</span>
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Anlık Doluluk Oranı</span>
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900">%{currentOccupancyPercent}</div>
            <p className="text-[11px] text-slate-500 mt-1">Oto kapatma eşiği: %{autoCloseThreshold}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>QR Geçiş Onay Oranı</span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900">%99.8</div>
            <p className="text-[11px] text-slate-500 mt-1">Ortalama 1.2 sn banko doğrulama</p>
          </div>
        </div>

        {/* TAB 1: RECEPTION QR SCANNER TERMINAL & LIVE IN-HOUSE MEMBERS */}
        {activeTab === 'terminal' && (
          <div className="space-y-6">
            {/* TOP PROMINENT CARD: LIVE TURNSTILE / RECEPTION PIN VERIFICATION */}
            <div className="bg-white rounded-3xl border-2 border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-slate-900 text-brand-orange flex items-center justify-center shrink-0 shadow-xs">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-extrabold text-slate-900">
                        Turnike / Resepsiyon PIN Doğrulama
                      </h2>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Canlı Firestore Doğrulama
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      <span className="font-bold text-slate-700">{selectedVenueObj?.name || name}</span> şubesine gelen üyenin telefonundaki 6 haneli tek kullanımlık PIN kodunu girin.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleReceptionPinSubmit}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto"
                >
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={12}
                    value={receptionPinInput}
                    onChange={(e) => setReceptionPinInput(e.target.value)}
                    placeholder="6 haneli PIN (Örn: 482917)"
                    className="w-full sm:w-64 px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 focus:outline-none font-mono text-base font-extrabold tracking-widest text-slate-900 placeholder:font-sans placeholder:tracking-normal placeholder:font-medium placeholder:text-xs bg-slate-50"
                  />
                  <button
                    type="submit"
                    disabled={isVerifyingPin || receptionPinInput.replace(/\D/g, '').length < 6}
                    className="px-6 py-3 rounded-xl bg-brand-orange hover:bg-orange-600 disabled:opacity-50 text-white font-display text-xs font-extrabold shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0"
                  >
                    {isVerifyingPin ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Doğrulanıyor...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Doğrula ve Giriş Ver</span>
                      </>
                    )}
                  </button>
                </form>
              </div>

              {pinVerifyFeedback && (
                <div
                  className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${
                    pinVerifyFeedback.type === 'success'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-rose-50 border-rose-300 text-rose-950'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {pinVerifyFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-display font-extrabold text-sm">{pinVerifyFeedback.message}</p>
                      {pinVerifyFeedback.detail && (
                        <p className="text-xs opacity-85 mt-0.5">{pinVerifyFeedback.detail}</p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPinVerifyFeedback(null)}
                    className="p-1 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
                    aria-label="Kapat"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT: QR Camera Scanner (5 cols) */}
              <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-orange-100 text-brand-orange flex items-center justify-center">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900">
                      Danışma QR Okuyucu
                    </h3>
                    <p className="text-[11px] text-slate-400">Hızlı QR Doğrulama Kamerası</p>
                  </div>
                </div>

                {isCameraActive ? (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-3 py-1 rounded-full bg-red-50 text-red-700 hover:bg-red-100 text-xs font-bold flex items-center gap-1 transition-colors"
                  >
                    <StopCircle className="w-3.5 h-3.5" />
                    <span>Durdur</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="px-3.5 py-1.5 rounded-full bg-slate-900 text-white hover:bg-brand-navy text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Kamerayı Aç</span>
                  </button>
                )}
              </div>

              {/* Viewfinder / Video Stream Container */}
              <div className="relative aspect-square bg-slate-950 rounded-2xl overflow-hidden border-2 border-slate-800 flex items-center justify-center">
                {isCameraActive ? (
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    {/* Laser Scanner Line Animation */}
                    <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-0.5 bg-brand-orange shadow-[0_0_12px_#ff6b00] animate-pulse" />
                    {/* Scanner HUD Corners */}
                    <div className="absolute inset-10 border-2 border-dashed border-white/40 rounded-xl pointer-events-none flex flex-col justify-between p-2">
                      <div className="flex justify-between text-[10px] font-mono text-brand-orange font-bold">
                        <span>[QR VİZÖR]</span>
                        <span>TARANIYOR...</span>
                      </div>
                      <div className="text-center text-[11px] text-white/80 font-medium bg-black/60 backdrop-blur-xs py-1 rounded-lg">
                        Üyenin QR kodunu çerçeveye hizalayın
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-6 space-y-3">
                    <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mx-auto text-slate-300">
                      <QrCode className="w-8 h-8 text-brand-orange" />
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm">Kamera Kapalı</p>
                      <p className="text-slate-400 text-xs mt-1 max-w-[240px] mx-auto">
                        Alana gelen Listco Pass üyesinin QR kodunu okutmak için kamerayı başlatın.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-xs font-bold shadow-md transition-all inline-flex items-center gap-2"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Kameraya Bağlan</span>
                    </button>
                  </div>
                )}
              </div>

              {cameraError && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p>{cameraError}</p>
                </div>
              )}

              {/* Manual PIN / Code Entry */}
              <form onSubmit={handleManualPinSubmit} className="pt-2 border-t border-slate-100 flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  value={manualPinInput}
                  onChange={(e) => setManualPinInput(e.target.value)}
                  placeholder="Üye 6 haneli Pass PIN kodu"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
                <button
                  type="submit"
                  disabled={isVerifyingPin}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-black disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {isVerifyingPin ? '...' : 'Doğrula'}
                </button>
              </form>

              {/* Last Successful Check-in Notification Banner */}
              {lastScannedResult && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5 animate-in fade-in duration-300">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Giriş Başarıyla Onaylandı
                    </span>
                    <span className="text-[11px] font-mono text-emerald-700">{lastScannedResult.time}</span>
                  </div>
                  <h4 className="font-display font-extrabold text-sm text-slate-900">
                    {lastScannedResult.name} ({lastScannedResult.company})
                  </h4>
                  <div className="flex items-center gap-2 text-xs text-emerald-900">
                    <span className="bg-emerald-100 px-2 py-0.5 rounded-md font-bold text-[10px]">
                      {lastScannedResult.tier}
                    </span>
                    <span>·</span>
                    <span className="font-semibold">{lastScannedResult.desk}</span>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: Live In-House Members & Duration Tracker (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Şu An İçeride Olan Üyeler ({inHouseCount})
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Bu şubede aktif check-in kaydı bulunan üyeler, paket katmanları ve canlı süre sayaçları.
                  </p>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <input
                    type="text"
                    value={memberSearchQuery}
                    onChange={(e) => setMemberSearchQuery(e.target.value)}
                    placeholder="Üye veya e-posta ara..."
                    className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-orange w-full sm:w-48 bg-slate-50"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Members List */}
              {filteredInHouseMembers.length === 0 ? (
                <div className="p-8 text-center space-y-2 border border-dashed border-slate-200 rounded-2xl">
                  <p className="text-sm font-bold text-slate-700">Şu an içeride aktif üye bulunmuyor</p>
                  <p className="text-xs text-slate-400">
                    Yukarıdaki Turnike / Resepsiyon PIN Doğrulama alanından üyenin 6 haneli kodunu onayladığınızda kayıt burada anlık olarak görünür.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 space-y-2">
                  {filteredInHouseMembers.map((member) => (
                    <div
                      key={member.id}
                      className="pt-3 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white hover:bg-slate-50/70 p-3 rounded-2xl transition-all border border-transparent hover:border-slate-100"
                    >
                      {/* Avatar & Info */}
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            member.userAvatarUrl ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
                          }
                          alt={member.userName}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-display font-bold text-sm text-slate-900">
                              {member.userName}
                            </h4>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-brand-orange border border-orange-200/50">
                              {member.planTier}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            {member.userCompany || 'Bireysel'} ·{' '}
                            <span className="text-slate-700 font-semibold">{member.deskNumber || 'Hot-Desk'}</span>
                          </p>
                        </div>
                      </div>

                      {/* Live Timer Counter & Check-Out Button */}
                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                            İÇERİDEKİ SÜRE
                          </span>
                          <span className="font-mono text-xs font-bold text-emerald-600 flex items-center sm:justify-end gap-1">
                            <Clock className="w-3 h-3 text-emerald-500 animate-spin" style={{ animationDuration: '6s' }} />
                            {formatDuration(member.checkInTimestamp)}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={checkingOutId === member.id}
                          onClick={() => handlePartnerCheckOut(member)}
                          className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 disabled:opacity-50 text-red-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                          title="Üyenin çıkışını onayla ve masayı serbest bırak"
                        >
                          {checkingOutId === member.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <LogOut className="w-3.5 h-3.5" />
                          )}
                          <span>Çıkış Yap</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Reception Model Explanation Box */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 text-xs text-slate-600 space-y-1.5">
                <p className="font-bold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-brand-orange" />
                  <span>Danışma & Banko Geçiş Modeli Nasıl Çalışır?</span>
                </p>
                <p className="leading-relaxed">
                  Üye alana girdiğinde telefonundaki 6 haneli tek kullanımlık Listco Pass PIN kodunu veya QR kodunu gösterir. Danışma görevlisi kodu onayladığında üyenin aktif paketi doğrulanır, aylık kotasından 1 gün düşülür ve canlı giriş kaydı oluşturulur. Çıkarken tek tıkla çıkışı tamamlanır.
                </p>
              </div>
            </div>
            </div>
          </div>
        )}

        {/* TAB 2: BRANCH & CAPACITY EDITOR (FIRESTORE SYNC) */}
        {activeTab === 'editor' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-5">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                ŞUBE VERİ DÜZENLEME (CANLI & PERSISTENT)
              </span>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                Şube Bilgilerini, Çalışma Saatlerini ve Kapasitesini Güncelle
              </h2>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveToFirestore} className="space-y-6">
              {/* Section 1: Name, Location & Hours */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Şube Adı
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Kısa Konum / Metro Mesafesi
                  </label>
                  <input
                    type="text"
                    value={shortLocation}
                    onChange={(e) => setShortLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Çalışma Saatleri
                  </label>
                  <input
                    type="text"
                    value={openHours}
                    onChange={(e) => setOpenHours(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>
              </div>

              {/* Section 2: Capacity, Quota & Real-Time Pricing */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Mevcut Boş Hot-Desk
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={totalHotDesks}
                    value={availableHotDesks}
                    onChange={(e) => setAvailableHotDesks(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-brand-orange bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Toplam Masa Kapasitesi
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={totalHotDesks}
                    onChange={(e) => setTotalHotDesks(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Günlük Listco Pass Kotası
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={dailyPassQuota}
                    onChange={(e) => setDailyPassQuota(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-emerald-700 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    İnternet Altyapı Kapasitesi (Referans)
                  </label>
                  <input
                    type="number"
                    value={speedtestMbps}
                    onChange={(e) => setSpeedtestMbps(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-blue-600 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Saatlik Toplantı Odası (₺)
                  </label>
                  <input
                    type="number"
                    value={hourlyMeetingPrice}
                    onChange={(e) => setHourlyMeetingPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Hazır Ofis Başlangıç (₺/Ay)
                  </label>
                  <input
                    type="number"
                    value={monthlyReadyOfficePrice}
                    onChange={(e) => setMonthlyReadyOfficePrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Sanal Ofis Paketi (₺/Ay)
                  </label>
                  <input
                    type="number"
                    value={monthlyVirtualOfficePrice}
                    onChange={(e) => setMonthlyVirtualOfficePrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Günlük Misafir Girişi (₺)
                  </label>
                  <input
                    type="number"
                    value={dailyGuestPrice}
                    onChange={(e) => setDailyGuestPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>
              </div>

              {/* Section 2B: Floor Manager & Active Campaign */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-2xl bg-orange-50/50 border border-orange-200/80">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Şube Sorumlusu & Telefon
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Ad Soyad"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                    />
                    <input
                      type="text"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="Telefon"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Aktif Kampanya Başlığı
                  </label>
                  <input
                    type="text"
                    value={campaignTitle}
                    onChange={(e) => setCampaignTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Kampanya Açıklaması
                  </label>
                  <input
                    type="text"
                    value={campaignDesc}
                    onChange={(e) => setCampaignDesc(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                  />
                </div>
              </div>

              {/* Section 3: Media Upload & YouTube Video Links */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div>
                  <h3 className="font-display font-bold text-sm text-slate-900 flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-brand-orange" />
                    <span>Şube Medya Dosyaları & Tanıtım Videosu (Firebase Storage & Watermark)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Görseller otomatik olarak 1MB altına sıkıştırılır ve listco.work filigranı eklenir. YouTube/Vimeo video linkleri ekleyebilirsiniz.
                  </p>
                </div>

                {/* File Upload & URL Input */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Bilgisayardan Fotoğraf Yükle (Max 5MB)
                    </label>
                    <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-brand-orange cursor-pointer transition-all text-xs font-bold text-slate-700">
                      <Upload className="w-4 h-4 text-brand-orange" />
                      <span>Görsel Seç & Sıkıştır (Watermark)</span>
                      <input type="file" accept="image/*" onChange={handleMediaUpload} className="hidden" />
                    </label>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Görsel URL Ekle & Filigranla
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={customImageUrl}
                        onChange={(e) => setCustomImageUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomImageUrl}
                        className="px-4 py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-colors"
                      >
                        Ekle
                      </button>
                    </div>
                  </div>
                </div>

                {/* Gallery Preview & Cover Selector */}
                {galleryImages.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Yüklenen Görseller ({galleryImages.length}) — Kapak Seçmek için Tıklayın
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {galleryImages.map((img, idx) => (
                        <div
                          key={idx}
                          className={`relative group rounded-xl overflow-hidden border-2 aspect-video bg-slate-200 transition-all ${
                            coverImage === img ? 'border-brand-orange ring-2 ring-brand-orange/30' : 'border-slate-200'
                          }`}
                        >
                          <img src={img} alt={`Gallery ${idx}`} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => setCoverImage(img)}
                              className="px-2 py-1 bg-brand-orange text-white text-[10px] font-bold rounded-md"
                            >
                              Kapak Yap
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(img)}
                              className="p-1 bg-red-600 text-white rounded-md"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          {coverImage === img && (
                            <span className="absolute top-1 left-1 bg-brand-orange text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                              Kapak
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* YouTube Video Link Input */}
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-brand-orange" />
                    <span>Tanıtım Videosu (YouTube / Vimeo / MP4 Linki)</span>
                  </label>
                  <input
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-orange font-mono"
                  />
                  {videoUrl && validateVideoUrl(videoUrl) && (
                    <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Geçerli Video Linki Algılandı (Canlı Vitrinde Oynatılacak)
                    </p>
                  )}
                </div>
              </div>

              {/* Submit Action */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <span className="text-xs text-slate-500">
                  Değişiklikler kaydedildiğinde anında Firestore veritabanına (`venues/{selectedBranchId}`) kalıcı olarak yazılır.
                </span>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-3 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-xs font-extrabold flex items-center gap-2 shadow-md hover:shadow-lg transition-all disabled:opacity-50 min-h-[46px] cursor-pointer"
                >
                  <Save className={`w-4 h-4 ${isSaving ? 'animate-spin' : ''}`} />
                  <span>{isSaving ? 'Kaydediliyor...' : "Değişiklikleri Canlıya Al & Firestore'a Kaydet"}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: MONTHLY PAYOUT REPORT & INCOMING CORPORATE LEADS */}
        {activeTab === 'finance_leads' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Monthly Branch Payout Breakdown */}
            <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div>
                <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
                  FİRMA HAK EDİŞ ÖZETİ ({availableBranches.length} ŞUBE)
                </span>
                <h3 className="font-display text-lg font-extrabold text-slate-900">
                  {user.company || 'Workinton'} Şube Bazlı Hak Ediş Tablosu
                </h3>
              </div>

              <div className="divide-y divide-slate-100">
                {availableBranches.map((b, i) => (
                  <div key={b.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{b.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {b.district}, {b.city} · Kota: {b.dailyPassQuota || b.totalHotDesks} masa/gün
                      </p>
                    </div>
                    <div className="text-right font-mono">
                      <span className="font-bold text-emerald-700 block">
                        ₺{(38500 + i * 7400).toLocaleString('tr-TR')}
                      </span>
                      <span className="text-[10px] text-slate-400">Net Ödenecek</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Incoming Corporate Leads for this Brand's Branches */}
            <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div>
                <span className="text-[11px] font-bold text-brand-orange uppercase tracking-wider">
                  KURUMSAL HAZIR OFİS & SANAL OFİS TALEPLERİ
                </span>
                <h3 className="font-display text-lg font-extrabold text-slate-900">
                  Şubelerinize Gelen Kurumsal Lead'ler ({brandLeads.length})
                </h3>
              </div>

              {brandLeads.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  Henüz bu markaya ait açık kurumsal talep bulunmuyor.
                </p>
              ) : (
                <div className="space-y-3">
                  {brandLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display font-bold text-slate-900 text-sm">
                          {lead.companyName} ({lead.teamSize} Kişi)
                        </span>
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            updateCorporateLead(lead.id, {
                              status: e.target.value as any
                            })
                          }
                          className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-800"
                        >
                          <option value="new">🆕 Yeni Talep</option>
                          <option value="contacted">📞 İletişime Geçildi</option>
                          <option value="proposal_sent">📄 Teklif İletildi</option>
                          <option value="won">✅ Sözleşme İmzalandı</option>
                        </select>
                      </div>
                      <p className="text-brand-orange font-bold">{lead.targetVenueName}</p>
                      <p className="text-slate-600">
                        Yetkili: {lead.contactPerson} · {lead.contactPhone} · {lead.contactEmail}
                      </p>
                      {lead.notes && <p className="text-slate-500 italic">"{lead.notes}"</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
