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
  Laptop
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const OnboardingPage: React.FC = () => {
  const { navigateTo, showToast } = useApp();

  const [step, setStep] = useState<number>(1);

  // Form State
  const [branchName, setBranchName] = useState('Kolektif House Ataşehir');
  const [city, setCity] = useState('İstanbul');
  const [district, setDistrict] = useState('Ataşehir');
  const [address, setAddress] = useState('Barbaros Mah. Mor Sümbül Sok. No:5, Ataşehir / İstanbul');
  const [openHours, setOpenHours] = useState('08:00 - 21:00');
  
  // Step 2 metrics
  const [downloadSpeed, setDownloadSpeed] = useState<number>(850);
  const [noiseLevel, setNoiseLevel] = useState<number>(44);
  const [boothCount, setBoothCount] = useState<number>(4);
  const [hasBarista, setHasBarista] = useState<boolean>(true);
  const [hasParking, setHasParking] = useState<boolean>(true);

  // Step 3 capacity
  const [dailyHotDeskQuota, setDailyHotDeskQuota] = useState<number>(20);
  const [autoCloseThreshold, setAutoCloseThreshold] = useState<number>(85);
  const [hourlyMeetingPrice, setHourlyMeetingPrice] = useState<number>(450);

  // Step 4 integration
  const [turnstileApiType, setTurnstileApiType] = useState('Mifare / QR Webhook (Önerilen)');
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

  const handleSubmitBranch = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      showToast('🎉 Tebrikler! Şubeniz başarıyla kaydedildi ve turnike API entegrasyonu onaylandı.');
      navigateTo('partner');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header Badge & Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-brand-orange text-xs font-bold tracking-wider uppercase mb-2">
              <span className="w-2 h-2 rounded-full bg-brand-orange animate-ping" />
              Partner Portal · Şube Sihirbazı
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Yeni Şube & Kapasite Kayıt Akışı
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              MultiPass™ ekosistemine katılmak için şube donanımını, kapasitesini ve turnike entegrasyonunu yapılandırın.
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
              { num: 1, title: 'Konum & Google Harita', desc: 'Adres & Çalışma Saatleri' },
              { num: 2, title: 'Deneyim Metrikleri', desc: 'Speedtest & Akustik dB' },
              { num: 3, title: 'Kapasite & Fiyat', desc: 'Hot-desk & Oto Kapatma' },
              { num: 4, title: 'Önizleme & Onay', desc: 'Turnike API & Canlı Yayın' }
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

            {/* STEP 2: Deneyim ve Donanım Metrikleri */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Adım 2: Donanım ve Akustik Standartları
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    MultiPass üyeleri yüksek hız ve akustik konfor bekler. Doğrulanmış değerleri girin.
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
                  <p className="text-[11px] text-slate-400 mt-1">
                    * Minimum 300 Mbps fiber hat önerilir.
                  </p>
                </div>

                {/* Noise Level Slider */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-emerald-600" />
                      Ortalama Çalışma Alanı Gürültüsü (dB)
                    </label>
                    <span className="font-display text-sm font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                      {noiseLevel} dB (Kütüphane / Sessiz)
                    </span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="65"
                    step="1"
                    value={noiseLevel}
                    onChange={(e) => setNoiseLevel(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                  />
                </div>

                {/* Telephone Booths */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Ses Yalıtımlı Telefon / Zoom Kabini Sayısı
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={boothCount}
                    onChange={(e) => setBoothCount(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
                  />
                </div>

                {/* Amenities Toggles */}
                <div className="pt-2 space-y-3">
                  <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <Coffee className="w-5 h-5 text-amber-600" />
                      <div>
                        <p className="font-bold text-sm text-slate-900">Barista & Özel Çekirdek Kahve</p>
                        <p className="text-xs text-slate-500">Kullanıcılara taze latte / espresso imkanı</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={hasBarista}
                      onChange={(e) => setHasBarista(e.target.checked)}
                      className="w-5 h-5 accent-brand-orange rounded"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <Building2 className="w-5 h-5 text-slate-700" />
                      <div>
                        <p className="font-bold text-sm text-slate-900">Kapalı Otopark & Vale</p>
                        <p className="text-xs text-slate-500">Plaza otoparkından indirimli yararlanma</p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={hasParking}
                      onChange={(e) => setHasParking(e.target.checked)}
                      className="w-5 h-5 accent-brand-orange rounded"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* STEP 3: Kapasite ve Fiyat Kotası */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Adım 3: Günlük Pass Kontenjanı ve Güvenlik Eşiği
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Kendi sabit üyelerinizi mağdur etmemek için MultiPass üyelerine ayrılan kontenjanı sınırlayabilirsiniz.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Günlük MultiPass Hot-Desk Masası Kotası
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

                {/* Automatic Turnstile Shutdown Threshold */}
                <div className="p-4 bg-orange-50/70 border border-orange-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-orange-950 uppercase tracking-wide">
                    <Zap className="w-4 h-4 text-brand-orange" />
                    Otomatik Turnike Kapatma Eşiği
                  </div>
                  <p className="text-xs text-orange-900 leading-relaxed">
                    Şubenizdeki genel doluluk oranı{' '}
                    <strong className="font-bold">%{autoCloseThreshold}</strong> seviyesine ulaştığında,
                    sistem yeni MultiPass girişlerini otomatik olarak kilitler ve uygulamada "Dolu" gösterir.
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
              </div>
            )}

            {/* STEP 4: Turnike Entegrasyonu & Onay */}
            {step === 4 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-slate-100 pb-4">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Adım 4: Turnike API Donanımı ve Yayın Onayı
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Giriş turnikenizle webhook bağlantısı kurarak saniyeler içinde anında geçişi aktif edin.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Mevcut Geçiş Kontrol Donanımı (Turnike / Kapı)
                  </label>
                  <select
                    value={turnstileApiType}
                    onChange={(e) => setTurnstileApiType(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
                  >
                    <option value="Mifare / QR Webhook (Önerilen)">
                      Mifare / QR Webhook (Hızlı Entegrasyon - 10 dk)
                    </option>
                    <option value="ZKTeco / Polimek Turnike API">
                      ZKTeco / Polimek Turnike SDK
                    </option>
                    <option value="Dormakaba Akıllı Kapı">Dormakaba Akıllı Kapı</option>
                    <option value="Tablet Resepsiyon Uygulaması">
                      Tablet Resepsiyon Uygulaması (Donanımsız / Manuel)
                    </option>
                  </select>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Listco Host Gelir Modeli Şartları</span>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                    <li>MultiPass üzerinden gerçekleşen her tekil giriş başına sabit hak ediş.</li>
                    <li>Hak edişleriniz her ayın 1'i ve 15'inde banka hesabınıza otomatik EFT yapılır.</li>
                    <li>Sıfır sabit listeleme veya üyelik ücreti (Yalnızca gerçekleşen geçişte %15 Listco komisyonu).</li>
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
                      <span>Şubeyi Canlıya Al & Turnikeyi Bağla</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Sticky Live Card Simulation Preview (5 cols) */}
          <div className="lg:col-span-5 sticky top-32">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Canlı Arama Önizlemesi
                </span>
                <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Yayında Görünecek Hali
                </span>
              </div>

              {/* Mockup Card */}
              <div className="rounded-xl overflow-hidden border border-slate-200 shadow-xs">
                <div className="relative aspect-video bg-slate-200">
                  <img
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCks1Uu01B3J4lWb13RzF17oN3dJ_pP0p2Bq2n-iB0-5Y9oE6-19TfK3e_kL0p-7PzH4f1t9v0w1u8s3r2q6x5y4z1"
                    alt="Şube Önizleme"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-slate-900/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Zap className="w-2.5 h-2.5 text-brand-orange" />
                    Hemen Giriş
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{district}, {city}</span>
                    <span className="text-amber-500 font-bold">★ Yeni Şube</span>
                  </div>
                  <h4 className="font-display font-bold text-slate-900 text-sm">{branchName}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="flex items-center gap-1 text-blue-600 font-semibold">
                      <Wifi className="w-3 h-3" />
                      {downloadSpeed} Mbps
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                      <Volume2 className="w-3 h-3" />
                      {noiseLevel} dB
                    </span>
                    <span>·</span>
                    <span>{dailyHotDeskQuota} Kontenjan</span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">{openHours}</span>
                    <span className="font-bold text-brand-orange">Turnike API Aktif</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
