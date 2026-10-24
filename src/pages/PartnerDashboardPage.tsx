import React, { useState, useEffect } from 'react';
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
  Gift
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Venue } from '../types';

export const PartnerDashboardPage: React.FC = () => {
  const { venues, user, updateVenueData, loginAsOperator, showToast, navigateTo } = useApp();

  // Find default branch (Workinton Levent 199 or first branch)
  const defaultVenue =
    venues.find((v) => v.id === 'venue_workinton_levent_199') ||
    venues.find((v) => v.name.toLowerCase().includes('workinton')) ||
    venues[0];

  const [selectedBranchId, setSelectedBranchId] = useState<string>(defaultVenue ? defaultVenue.id : '');
  const [isSaving, setIsSaving] = useState(false);

  // Editable Form State
  const [name, setName] = useState('');
  const [shortLocation, setShortLocation] = useState('');
  const [openHours, setOpenHours] = useState('');
  const [availableHotDesks, setAvailableHotDesks] = useState<number>(14);
  const [totalHotDesks, setTotalHotDesks] = useState<number>(45);
  const [instantTurnstileAccess, setInstantTurnstileAccess] = useState<boolean>(true);
  const [hourlyMeetingPrice, setHourlyMeetingPrice] = useState<number>(450);
  const [dailyGuestPrice, setDailyGuestPrice] = useState<number>(550);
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

  // Synchronize form when selected branch changes
  useEffect(() => {
    const cur = venues.find((v) => v.id === selectedBranchId) || defaultVenue;
    if (cur) {
      setName(cur.name);
      setShortLocation(cur.shortLocation || '');
      setOpenHours(cur.openHours || '08:00 - 22:00');
      setAvailableHotDesks(cur.availableHotDesks);
      setTotalHotDesks(cur.totalHotDesks || 45);
      setInstantTurnstileAccess(cur.instantTurnstileAccess);
      setHourlyMeetingPrice(cur.hourlyMeetingPrice || 450);
      setDailyGuestPrice(cur.dailyGuestPrice || 550);
      setSpeedtestMbps(cur.speedtestMbps || 900);
      setNoiseLevelDb(cur.noiseLevelDb || 42);

      // Features
      setBaristaCoffee(cur.features?.baristaCoffee ?? true);
      setHighSpeedFiber(cur.features?.highSpeedFiber ?? true);
      setQuietBooths(cur.features?.quietBooths ?? true);
      setParking(cur.features?.parking ?? true);
      setTerrace(cur.features?.terrace ?? true);
      setLounge(cur.features?.lounge ?? true);

      // Contact
      setContactName(cur.contactPerson?.name || 'Melis Yılmaz');
      setContactTitle(cur.contactPerson?.title || 'Şube & Topluluk Yöneticisi');
      setContactPhone(cur.contactPerson?.phoneOrExtension || 'Dahili: 104');

      // Campaign
      setCampaignBadge(cur.activeCampaign?.badge || 'Şubeye Özel');
      setCampaignTitle(cur.activeCampaign?.title || 'Bugün Toplantı Odalarında %25 İndirim');
      setCampaignDesc(cur.activeCampaign?.description || 'Bugün rezerve edilen toplantı odalarında sınırsız ikram.');
      setCampaignUntil(cur.activeCampaign?.validUntil || 'Bugün 18:00');
    }
  }, [selectedBranchId, venues]);

  const handleSaveToFirestore = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const updatedData: Partial<Venue> = {
      name,
      shortLocation,
      openHours,
      availableHotDesks: Number(availableHotDesks),
      totalHotDesks: Number(totalHotDesks),
      currentOccupancyRate: Math.round(((Number(totalHotDesks) - Number(availableHotDesks)) / Math.max(1, Number(totalHotDesks))) * 100),
      instantTurnstileAccess,
      hourlyMeetingPrice: Number(hourlyMeetingPrice),
      dailyGuestPrice: Number(dailyGuestPrice),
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
      }
    };

    try {
      await updateVenueData(selectedBranchId, updatedData);
    } finally {
      setIsSaving(false);
    }
  };

  if (!user || user.role !== 'partner') {
    return (
      <div className="min-h-screen bg-slate-50 pt-32 pb-16 flex items-center justify-center">
        <div className="max-w-md w-full mx-auto px-4 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto text-2xl font-black">
            🏢
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Şube Yönetim Portalı
          </h2>
          <p className="text-slate-600 text-sm">
            Bu alana yalnızca yetkili ortak çalışma alanı işletmecileri ve şube müdürleri erişebilir.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => navigateTo('auth')}
              className="w-full py-3.5 bg-slate-900 hover:bg-black text-white font-bold text-sm rounded-xl transition-colors shadow-md"
            >
              İş Ortağı Girişi Yap
            </button>
            <button
              onClick={() => navigateTo('onboarding')}
              className="w-full py-3 bg-white border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-50 transition-colors"
            >
              Yeni Mekan & Şube Başvurusu Yap
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header & Operator Profile Status */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-xs font-bold text-brand-orange uppercase tracking-wider">
                ŞİRKET & MEKAN YÖNETİM PORTALI
              </span>
              <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Firestore Canlı Senkronize
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              {user.company || 'Ortak Çalışma Alanı'} Şube Yönetimi
            </h1>
            <p className="text-xs text-slate-500">
              Yetkili Profil:{' '}
              <span className="font-bold text-slate-800">{user.email}</span> ({user.name})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>İş Ortağı Yetkisi Doğrulandı</span>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('discovery')}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              Vitrin / Mekanları Gör
            </button>
          </div>
        </div>

        {/* Financial & Operational KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Bu Ayki Hak Ediş</span>
              <DollarSign className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900">₺148.600</div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>Geçen aya göre +%18 artış</span>
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Listco Pass Girişleri</span>
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900">1.284</div>
            <p className="text-[11px] text-slate-500 mt-1">Giriş başına sabit ₺115 net</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Ortalama Doluluk</span>
              <TrendingUp className="w-4 h-4 text-brand-orange" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900">%68.4</div>
            <p className="text-[11px] text-slate-500 mt-1">Oto kapatma eşiği: %85</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Üye Memnuniyet Puanı</span>
              <Sparkles className="w-4 h-4 text-amber-500" />
            </div>
            <div className="font-display text-2xl font-black text-slate-900">4.92 / 5</div>
            <p className="text-[11px] text-slate-500 mt-1">324 doğrulanmış turnike oyu</p>
          </div>
        </div>

        {/* Dynamic Branch Editor Card (Firestore Sync) */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                ŞUBE VERİ DÜZENLEME (CANLI & PERSISTENT)
              </span>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                Şube Bilgilerini ve Kapasitesini Güncelle
              </h2>
            </div>

            {/* Branch Selector */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-500 shrink-0">Yönetilen Şube:</label>
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="bg-slate-50 border border-slate-300 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-orange cursor-pointer"
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.district})
                  </option>
                ))}
              </select>
            </div>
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
                  placeholder="Örn: Levent · M2 Metro 1 dk"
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
                  placeholder="08:00 - 22:00"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>
            </div>

            {/* Section 2: Capacity & Turnstile Status */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Anlık Boş Masa (Hot-Desk)
                </label>
                <input
                  type="number"
                  min="0"
                  max="150"
                  value={availableHotDesks}
                  onChange={(e) => setAvailableHotDesks(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold text-emerald-700 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Toplam Masa Kapasitesi
                </label>
                <input
                  type="number"
                  min="1"
                  max="250"
                  value={totalHotDesks}
                  onChange={(e) => setTotalHotDesks(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-orange"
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
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>

              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={instantTurnstileAccess}
                    onChange={(e) => setInstantTurnstileAccess(e.target.checked)}
                    className="w-4 h-4 accent-brand-orange rounded"
                  />
                  <span>Turnike Anında Geçiş Açık</span>
                </label>
              </div>
            </div>

            {/* Section 3: Telemetry: Wi-Fi Speed & Noise dB */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-blue-600" />
                  <span>Fiber Hız Testi (Mbps Simetrik)</span>
                </label>
                <input
                  type="number"
                  value={speedtestMbps}
                  onChange={(e) => setSpeedtestMbps(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-blue-700 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Gürültü Seviyesi (dB)</span>
                </label>
                <input
                  type="number"
                  value={noiseLevelDb}
                  onChange={(e) => setNoiseLevelDb(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-emerald-700 focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>
            </div>

            {/* Section 4: Host Contact Person */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-brand-orange" />
                <span>Kat Sorumlusu & Topluluk Yöneticisi</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Host Adı (Örn: Melis Yılmaz)"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
                <input
                  type="text"
                  placeholder="Görevi (Örn: Şube Yöneticisi)"
                  value={contactTitle}
                  onChange={(e) => setContactTitle(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
                <input
                  type="text"
                  placeholder="Telefon / Dahili (Örn: Dahili: 104)"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>
            </div>

            {/* Section 5: Active Campaign / Announcement */}
            <div className="bg-orange-50/60 p-5 rounded-2xl border border-orange-200/80 space-y-3">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-orange-950 flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-brand-orange" />
                <span>Aktif Şube Kampanyası / İndirim Duyurusu</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Etiket (Örn: %30 İndirim)"
                  value={campaignBadge}
                  onChange={(e) => setCampaignBadge(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-orange-300 bg-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
                <input
                  type="text"
                  placeholder="Kampanya Başlığı"
                  value={campaignTitle}
                  onChange={(e) => setCampaignTitle(e.target.value)}
                  className="md:col-span-2 px-3.5 py-2 rounded-xl border border-orange-300 bg-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
                <input
                  type="text"
                  placeholder="Kampanya Detay Açıklaması"
                  value={campaignDesc}
                  onChange={(e) => setCampaignDesc(e.target.value)}
                  className="md:col-span-2 px-3.5 py-2 rounded-xl border border-orange-300 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
                <input
                  type="text"
                  placeholder="Geçerlilik (Örn: Bugün 18:00'e kadar)"
                  value={campaignUntil}
                  onChange={(e) => setCampaignUntil(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-orange-300 bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-orange"
                />
              </div>
            </div>

            {/* Section 6: Features Checkbox Matrix */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Şube Olanakları & İkramlar
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={baristaCoffee}
                    onChange={(e) => setBaristaCoffee(e.target.checked)}
                    className="w-4 h-4 accent-brand-orange rounded"
                  />
                  <span>Barista & Nespresso Kahve</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={highSpeedFiber}
                    onChange={(e) => setHighSpeedFiber(e.target.checked)}
                    className="w-4 h-4 accent-brand-orange rounded"
                  />
                  <span>1000 Mbps Simetrik Fiber</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={quietBooths}
                    onChange={(e) => setQuietBooths(e.target.checked)}
                    className="w-4 h-4 accent-brand-orange rounded"
                  />
                  <span>Sessiz Telefon Kabinleri</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={parking}
                    onChange={(e) => setParking(e.target.checked)}
                    className="w-4 h-4 accent-brand-orange rounded"
                  />
                  <span>Otopark & Vale Hizmeti</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={terrace}
                    onChange={(e) => setTerrace(e.target.checked)}
                    className="w-4 h-4 accent-brand-orange rounded"
                  />
                  <span>Açık Teras & Sigara Alanı</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={lounge}
                    onChange={(e) => setLounge(e.target.checked)}
                    className="w-4 h-4 accent-brand-orange rounded"
                  />
                  <span>Lounge & Mutfak Alanı</span>
                </label>
              </div>
            </div>

            {/* Submit Action */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                Kaydettiğinizde veriler anında hem Firestore veritabanına yazılır hem de sitede güncellenir.
              </span>
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-3.5 rounded-xl bg-brand-orange hover:bg-orange-600 active:scale-[0.99] text-white font-display text-xs font-extrabold flex items-center gap-2 shadow-md hover:shadow-lg transition-all disabled:opacity-50 min-h-[46px]"
              >
                <Save className={`w-4 h-4 ${isSaving ? 'animate-spin' : ''}`} />
                <span>{isSaving ? 'Firestore Kaydediliyor...' : 'Değişiklikleri Canlıya Al & Firestore\'a Kaydet'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Live Turnstile Stream & Check-ins */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h3 className="font-display text-lg font-bold text-slate-900">
                Canlı Turnike Geçiş Akışı (Realtime Logs)
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400">Canlı Bağlantı: SSE OK</span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {[
              {
                name: 'Emre Yılmaz',
                company: 'TechVentures A.Ş.',
                time: '12 sn önce',
                gate: 'Turnike 01 (Ana Giriş)',
                status: 'Geçiş İzni Verildi',
                type: 'Premium Pass'
              },
              {
                name: 'Zeynep Aktaş',
                company: 'Getir',
                time: '4 dk önce',
                gate: 'Turnike 02',
                status: 'Geçiş İzni Verildi',
                type: 'Standart Pass'
              },
              {
                name: 'Canberk Öz',
                company: 'Bireysel Freelancer',
                time: '18 dk önce',
                gate: 'Turnike 01',
                status: 'Geçiş İzni Verildi',
                type: 'Flexi Pass'
              },
              {
                name: 'Murat Yalçın',
                company: 'Peak Games',
                time: '34 dk önce',
                gate: 'Toplantı Odası B',
                status: 'Rezervasyon Girişi',
                type: 'Saatlik Oda'
              }
            ].map((log, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                    {log.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-slate-900">{log.name}</h4>
                    <p className="text-slate-500 text-[11px]">{log.company} · {log.gate}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <span className="text-slate-400 font-mono text-[11px]">{log.time}</span>
                  <span className="px-2.5 py-1 rounded-full font-bold text-[11px] bg-emerald-50 text-emerald-800">
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
