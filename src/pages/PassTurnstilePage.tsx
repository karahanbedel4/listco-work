import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  QrCode,
  ShieldCheck,
  Clock,
  Copy,
  Check,
  RefreshCw,
  Coffee,
  Wifi,
  MapPin,
  Volume2,
  Sparkles,
  Zap,
  ArrowRight,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PassTurnstilePage: React.FC = () => {
  const {
    user,
    selectedVenue,
    passTimerSeconds,
    resetPassTimer,
    passPin,
    qrTimestamp,
    checkedInVenue,
    checkInToVenue,
    checkOutVenue,
    useCoffeeCredit,
    showToast,
    navigateTo
  } = useApp();

  const [copiedPin, setCopiedPin] = useState(false);
  const [wifiModalOpen, setWifiModalOpen] = useState(false);

  // Minutes and seconds formatting
  const minutes = Math.floor(passTimerSeconds / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (passTimerSeconds % 60).toString().padStart(2, '0');
  const progressPercent = (passTimerSeconds / 300) * 100;

  const handleCopyPin = () => {
    navigator.clipboard?.writeText(passPin);
    setCopiedPin(true);
    showToast('6 Haneli Güvenlik PIN Kodu kopyalandı!');
    setTimeout(() => setCopiedPin(false), 2000);
  };

  const isCheckedIn = checkedInVenue !== null;

  return (
    <div className="min-h-screen bg-slate-100/70 pt-24 pb-16 flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-4">
        {/* Main Pass Holographic Ticket Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden flex flex-col">
          {/* Top Live Security Marquee & Pulse Band */}
          <div className="bg-slate-900 px-5 py-2.5 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-orange opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-orange" />
              </span>
              <span className="font-display text-[11px] font-bold tracking-wider uppercase text-slate-200">
                CANLI DANIŞMA & GEÇİŞ QR KODU
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-orange-400">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {minutes}:{seconds}
              </span>
            </div>
          </div>

          {/* Dynamic Laser Anti-Fraud Progress Line */}
          <div className="w-full h-1 bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-orange via-amber-400 to-brand-orange transition-all duration-1000 ease-linear"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Venue & Location Header Strip */}
          <div className="p-5 bg-slate-50 border-b border-slate-100 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1 text-[11px] text-slate-500 font-semibold uppercase">
                <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                <span>{selectedVenue.district} · {selectedVenue.city}</span>
              </div>
              <h2 className="font-display text-base font-extrabold text-slate-900 mt-0.5">
                {selectedVenue.name}
              </h2>
              <p className="text-xs text-slate-500">{selectedVenue.shortLocation}</p>
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
              Danışma QR Aktif
            </span>
          </div>

          {/* Member Identity Strip */}
          <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100">
            {user ? (
              <>
                <div className="flex items-center gap-3">
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-orange-200"
                  />
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900">{user.name}</h3>
                    <p className="text-[11px] text-slate-500">{user.company || 'Bireysel Üye'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-display text-xs font-black text-brand-orange bg-orange-50 px-2.5 py-1 rounded-lg uppercase">
                    {user.membershipTier} ÜYE
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5">{user.dailyPassRemaining} Giriş Kaldı</p>
                </div>
              </>
            ) : (
              <div className="w-full flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">Misafir Kullanıcı</h3>
                  <p className="text-[11px] text-slate-500">Turnikeyi kullanmak için oturum açın</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('auth')}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-colors"
                >
                  Giriş Yap
                </button>
              </div>
            )}
          </div>

          {/* Dynamic Laser Animated Real QR Code Centerpiece */}
          <div className="p-6 flex flex-col items-center justify-center bg-white relative">
            {/* Dynamic Real QR Code with Laser Scan Beam */}
            <div className="relative p-3.5 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 shadow-inner group">
              {/* Laser Scanning Animation Beam */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand-orange to-transparent opacity-80 animate-bounce pointer-events-none" />

              {/* Dynamic QR Code SVG rendered via qrcode.react */}
              <div className="w-52 h-52 flex items-center justify-center bg-white p-3 rounded-xl shadow-xs">
                <QRCodeSVG
                  value={JSON.stringify({
                    userId: user?.id || 'guest',
                    venueId: selectedVenue.id,
                    timestamp: qrTimestamp,
                    pin: passPin
                  })}
                  size={184}
                  level="M"
                  includeMargin={false}
                  className="w-full h-full"
                />
              </div>
            </div>

            <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5 font-medium text-center">
              <Zap className="w-3.5 h-3.5 text-brand-orange shrink-0" />
              <span>Banko / Danışma görevlisine gösterin veya kamerayla okutun (Multinet Modeli)</span>
            </p>

            {/* Refresh Timer Action */}
            <button
              onClick={resetPassTimer}
              className="mt-2 text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Kodu Yenile (Yenilenmesine {minutes}:{seconds})</span>
            </button>
          </div>

          {/* Backup 6-Digit PIN Code for Offline / Reception */}
          <div className="px-6 py-4 bg-slate-50 border-t border-b border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                YEDEK GÜVENLİK PIN KODU
              </p>
              <p className="font-mono text-lg font-black text-slate-900 tracking-widest mt-0.5">
                {passPin}
              </p>
            </div>
            <button
              onClick={handleCopyPin}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 shadow-xs transition-colors min-h-[44px]"
            >
              {copiedPin ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600">Kopyalandı</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>PIN Kopyala</span>
                </>
              )}
            </button>
          </div>

          {/* Check-In / Check-Out Primary Action */}
          <div className="p-5 space-y-3">
            {!isCheckedIn ? (
              <button
                type="button"
                onClick={() => checkInToVenue(selectedVenue)}
                className="w-full py-4 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-sm font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all min-h-[44px]"
              >
                <Zap className="w-4 h-4 text-brand-orange fill-brand-orange" />
                <span>QR Kodumu Danışmaya Okuttum & Masama Oturdum</span>
              </button>
            ) : (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3 text-center">
                <div className="flex items-center justify-center gap-2 text-emerald-800 font-bold text-sm">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Şu an {checkedInVenue.name} Şubesindesiniz</span>
                </div>
                <p className="text-xs text-emerald-700">
                  Giriş saatiniz kaydedildi. Ergonomik masanız ve yüksek hızlı Wi-Fi kullanımınıza hazır.
                </p>
                <button
                  type="button"
                  onClick={checkOutVenue}
                  className="px-5 py-2 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-900 hover:bg-emerald-100 transition-colors"
                >
                  Mekandan Çıkış Yap
                </button>
              </div>
            )}

            {/* İçeride Olan Üyeler İçin Mekan Rehberi, İletişim ve Kampanyalar */}
            {isCheckedIn && (
              <div className="space-y-3 pt-2">
                {/* İletişim & Kat Görevlisi */}
                {selectedVenue.contactPerson && (
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <img 
                        src={selectedVenue.contactPerson.avatarUrl} 
                        alt="Host" 
                        className="w-9 h-9 rounded-full object-cover ring-2 ring-orange-200"
                      />
                      <div>
                        <p className="font-bold text-slate-900">{selectedVenue.contactPerson.name}</p>
                        <p className="text-[11px] text-slate-500">{selectedVenue.contactPerson.title} · {selectedVenue.contactPerson.phoneOrExtension}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => showToast('Mekan yöneticisine çağrı/mesaj talebi iletildi.')}
                      className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-700 font-semibold text-[11px] hover:bg-slate-100"
                    >
                      Destek Al
                    </button>
                  </div>
                )}

                {/* Şube Özel Kampanyası */}
                {selectedVenue.activeCampaign && (
                  <div className="p-3.5 bg-orange-50/80 border border-orange-200/90 rounded-2xl text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-orange-900 flex items-center gap-1.5">
                        🎁 {selectedVenue.activeCampaign.title}
                      </span>
                      <span className="text-[10px] bg-brand-orange text-white px-2 py-0.5 rounded-full font-bold">
                        {selectedVenue.activeCampaign.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-orange-800 leading-relaxed">
                      {selectedVenue.activeCampaign.description}
                    </p>
                  </div>
                )}

                {/* Yaklaşan Etkinlik */}
                {selectedVenue.upcomingEvents && selectedVenue.upcomingEvents.length > 0 && (
                  <div className="p-3.5 bg-indigo-50/70 border border-indigo-200 rounded-2xl text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-indigo-950 flex items-center gap-1">
                        🚀 {selectedVenue.upcomingEvents[0].title}
                      </span>
                      <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded">
                        {selectedVenue.upcomingEvents[0].dateText}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-indigo-800">
                      <span>{selectedVenue.upcomingEvents[0].remainingSpots} kişilik boş yer kaldı</span>
                      <button 
                        onClick={() => showToast('Etkinliğe kaydınız alındı!')}
                        className="text-indigo-900 font-bold hover:underline"
                      >
                        Katıl (Ücretsiz) →
                      </button>
                    </div>
                  </div>
                )}
                {/* Luma Event Card */}
                {selectedVenue.lumaEvents && selectedVenue.lumaEvents.length > 0 && (
                  <div className="p-3.5 bg-purple-50/90 border border-purple-200 rounded-2xl text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-purple-950 flex items-center gap-1.5">
                        <span className="font-extrabold text-purple-700">lu.ma</span>
                        <span>{selectedVenue.lumaEvents[0].title}</span>
                      </span>
                      <span className="text-[10px] font-bold text-purple-800 bg-purple-100 px-2 py-0.5 rounded">
                        {selectedVenue.lumaEvents[0].dateText}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-purple-900">
                      <span>{selectedVenue.lumaEvents[0].remainingSpots} kişilik boş yer</span>
                      <button
                        type="button"
                        onClick={() => showToast(`Luma sayfasına yönlendiriliyorsunuz (${selectedVenue.lumaEvents![0].title})`)}
                        className="text-purple-900 font-bold hover:underline"
                      >
                        Luma'da Kayıt Ol →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quick Micro-Perks Row: Barista Coffee & Wi-Fi */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={useCoffeeCredit}
                className="p-3 rounded-xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 text-left transition-colors min-h-[44px]"
              >
                <div className="flex items-center justify-between">
                  <Coffee className="w-4 h-4 text-amber-700" />
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-200/60 px-1.5 py-0.5 rounded">
                    {user ? user.coffeeQuotaToday : 0} Adet
                  </span>
                </div>
                <p className="font-bold text-xs text-amber-950 mt-1">Barista Kahvesi</p>
                <p className="text-[10px] text-amber-800">Ücretsiz İkram Al</p>
              </button>

              <button
                type="button"
                onClick={() => setWifiModalOpen(true)}
                className="p-3 rounded-xl bg-blue-50 hover:bg-blue-100/80 border border-blue-200/80 text-left transition-colors min-h-[44px]"
              >
                <div className="flex items-center justify-between">
                  <Wifi className="w-4 h-4 text-blue-700" />
                  <span className="text-[10px] font-bold text-blue-800 bg-blue-200/60 px-1.5 py-0.5 rounded">
                    {selectedVenue.speedtestMbps} Mbps
                  </span>
                </div>
                <p className="font-bold text-xs text-blue-950 mt-1">Hızlı Wi-Fi 6</p>
                <p className="text-[10px] text-blue-800">Otomatik Bağlan</p>
              </button>
            </div>
          </div>
        </div>

        {/* Wi-Fi Credentials Modal */}
        {wifiModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in scale-95 duration-150">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                    <Wifi className="w-4 h-4" />
                  </div>
                  <h4 className="font-display font-bold text-slate-900 text-sm">
                    Mekan Wi-Fi Bilgileri
                  </h4>
                </div>
                <button
                  onClick={() => setWifiModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 bg-slate-50 p-4 rounded-xl text-xs font-mono">
                <div>
                  <span className="text-slate-400 block text-[10px]">AĞ ADI (SSID)</span>
                  <span className="font-bold text-slate-900">listco_{selectedVenue.slug}_5G</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">GÜVENLİ PAROLA</span>
                  <span className="font-bold text-brand-orange">listco_fiber_2026</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">GÜVENLİK TÜRÜ</span>
                  <span className="text-slate-700 font-sans">WPA3 Enterprise (Yüksek Hız)</span>
                </div>
              </div>

              <button
                onClick={() => {
                  navigator.clipboard?.writeText('listco_fiber_2026');
                  showToast('Wi-Fi parolası panoya kopyalandı!');
                  setWifiModalOpen(false);
                }}
                className="w-full mt-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-black transition-colors"
              >
                Parolayı Kopyala ve Kapat
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
