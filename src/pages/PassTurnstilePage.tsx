import React, { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Clock,
  Copy,
  Check,
  RefreshCw,
  Coffee,
  Wifi,
  MapPin,
  Zap,
  Lock,
  ShieldAlert,
  ArrowRight,
  Plane,
  Building2,
  LogOut,
  Crown,
  Sparkles,
  CalendarX2,
  ChevronDown
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import {
  getPassTierLabel,
  normalizePassTier,
  resolveVenuePassTier,
  getVenueTierBadgeMeta,
  canTierAccessVenue,
  isUnlimitedTier,
  AIRPORT_LOUNGE_OPTIONS,
  PRO_MONTHLY_LOUNGE_ALLOWANCE
} from '../utils/tierUtils';
import { PassTokenRecord } from '../types';

export const PassTurnstilePage: React.FC = () => {
  const {
    user,
    venues,
    selectedVenue,
    setSelectedVenueId,
    setSelectedPlanTier,
    passTimerSeconds,
    resetPassTimer,
    passPin,
    passTokenId,
    qrPayload,
    isGeneratingPass,
    checkedInVenue,
    sessionElapsedText,
    checkInToVenue,
    checkOutVenue,
    useCoffeeCredit,
    monthlyLoungePasses,
    remainingLoungeCount,
    issueAirportLoungePass,
    showToast,
    navigateTo
  } = useApp();

  const [activeTab, setActiveTab] = useState<'turnstile' | 'lounge'>('turnstile');
  const [selectedAirportCode, setSelectedAirportCode] = useState<'IST' | 'SAW' | 'ESB' | 'ADB'>('IST');
  const [activeLoungePass, setActiveLoungePass] = useState<PassTokenRecord | null>(null);
  const [isIssuingLounge, setIsIssuingLounge] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);
  const [copiedLoungeCode, setCopiedLoungeCode] = useState(false);
  const [wifiModalOpen, setWifiModalOpen] = useState(false);

  // Access Gate evaluations
  const hasActivePlan = Boolean(
    user &&
      user.membershipStatus === 'active' &&
      user.activePlan !== null &&
      (user.activePlan || user.membershipTier)
  );

  const userTier = user ? normalizePassTier(user.activePlan ?? user.membershipTier) : null;
  const isProActive = Boolean(hasActivePlan && userTier === 'pro');
  const requiredVenueTier = resolveVenuePassTier(selectedVenue);
  const requiredTierBadge = getVenueTierBadgeMeta(requiredVenueTier);

  const tierAllowed = Boolean(userTier && canTierAccessVenue(userTier, requiredVenueTier));
  const quotaAvailable = Boolean(
    user && userTier && (isUnlimitedTier(userTier) || (user.dailyPassRemaining ?? 0) > 0)
  );

  const isCheckedIn = checkedInVenue !== null;
  const isCheckedInHere = Boolean(checkedInVenue && checkedInVenue.id === selectedVenue.id);
  const isCheckedInElsewhere = Boolean(checkedInVenue && checkedInVenue.id !== selectedVenue.id);

  // Determine exact gate lock reason
  type GateState =
    | 'guest'
    | 'no_plan'
    | 'tier_mismatch'
    | 'quota_exhausted'
    | 'checked_in_elsewhere'
    | 'checked_in_here'
    | 'ready';

  const gateState: GateState = useMemo(() => {
    if (!user) return 'guest';
    if (!hasActivePlan) return 'no_plan';
    if (isCheckedInHere) return 'checked_in_here';
    if (isCheckedInElsewhere) return 'checked_in_elsewhere';
    if (!tierAllowed) return 'tier_mismatch';
    if (!quotaAvailable) return 'quota_exhausted';
    return 'ready';
  }, [user, hasActivePlan, isCheckedInHere, isCheckedInElsewhere, tierAllowed, quotaAvailable]);

  // Countdown formatting
  const minutes = Math.floor(passTimerSeconds / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (passTimerSeconds % 60).toString().padStart(2, '0');
  const progressPercent = (passTimerSeconds / 300) * 100;

  const activeVenues = useMemo(
    () => venues.filter((v) => v.status !== 'closed'),
    [venues]
  );

  const handleCopyPin = () => {
    if (!passPin) return;
    navigator.clipboard?.writeText(passPin);
    setCopiedPin(true);
    showToast('6 haneli güvenlik PIN kodu kopyalandı.');
    setTimeout(() => setCopiedPin(false), 2000);
  };

  const handleUpgradeClick = () => {
    setSelectedPlanTier(requiredVenueTier);
    navigateTo('pricing');
  };

  const selectedAirport =
    AIRPORT_LOUNGE_OPTIONS.find((a) => a.code === selectedAirportCode) || AIRPORT_LOUNGE_OPTIONS[0];

  const displayedLoungePass = activeLoungePass || monthlyLoungePasses[0] || null;

  const displayedLoungeQrPayload = useMemo(() => {
    if (!displayedLoungePass) return '';
    return JSON.stringify({
      type: 'airport_lounge',
      tokenId: displayedLoungePass.tokenId,
      referenceCode: displayedLoungePass.referenceCode || displayedLoungePass.tokenId,
      uid: displayedLoungePass.uid,
      airportCode: displayedLoungePass.airportCode,
      airportName: displayedLoungePass.airportName,
      tier: 'pro',
      pin: displayedLoungePass.pin,
      monthKey: displayedLoungePass.monthKey,
      expiresAt: displayedLoungePass.expiresAt
    });
  }, [displayedLoungePass]);

  const handleGenerateLoungePass = async () => {
    if (isIssuingLounge || remainingLoungeCount <= 0) return;
    setIsIssuingLounge(true);
    try {
      const issued = await issueAirportLoungePass(selectedAirport.code, selectedAirport.name);
      if (issued) {
        setActiveLoungePass(issued);
      }
    } finally {
      setIsIssuingLounge(false);
    }
  };

  const handleCopyLoungeCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedLoungeCode(true);
    showToast('Lounge referans kodu kopyalandı.');
    setTimeout(() => setCopiedLoungeCode(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-100/70 pt-24 pb-16 flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-4 space-y-4">
        {/* Pro Member Mode Tabs: Office Turnstile vs Airport Lounge */}
        {isProActive && (
          <div className="bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-sm grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('turnstile')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'turnstile'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Ofis Turnike QR</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lounge')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'lounge'
                  ? 'bg-slate-900 text-amber-300 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              <span>✈️ Havalimanı Lounge (Kalan: {remainingLoungeCount}/{PRO_MONTHLY_LOUNGE_ALLOWANCE})</span>
            </button>
          </div>
        )}

        {/* ============================================================
            TAB 1: OFİS TURNİKE QR
           ============================================================ */}
        {(!isProActive || activeTab === 'turnstile') && (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden flex flex-col">
            {/* Top Live Security Band */}
            <div className="bg-slate-900 px-5 py-2.5 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      gateState === 'ready' || gateState === 'checked_in_here'
                        ? 'bg-brand-orange'
                        : 'bg-slate-400'
                    }`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                      gateState === 'ready' || gateState === 'checked_in_here'
                        ? 'bg-brand-orange'
                        : 'bg-slate-400'
                    }`}
                  />
                </span>
                <span className="font-display text-[11px] font-bold tracking-wider uppercase text-slate-200">
                  CANLI TURNİKE QR & PIN
                </span>
              </div>
              {gateState === 'ready' ? (
                <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-orange-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {minutes}:{seconds}
                  </span>
                </div>
              ) : gateState === 'checked_in_here' ? (
                <span className="font-mono text-xs font-bold text-emerald-400">
                  AKTİF · {sessionElapsedText}
                </span>
              ) : (
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  KİLİTLİ
                </span>
              )}
            </div>

            {/* Dynamic Countdown Progress Line */}
            <div className="w-full h-1 bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ease-linear ${
                  gateState === 'ready'
                    ? 'bg-gradient-to-r from-brand-orange via-amber-400 to-brand-orange'
                    : gateState === 'checked_in_here'
                      ? 'bg-emerald-500'
                      : 'bg-slate-600'
                }`}
                style={{ width: gateState === 'ready' ? `${progressPercent}%` : '100%' }}
              />
            </div>

            {/* Venue & Branch Selector Header Strip */}
            <div className="p-5 bg-slate-50 border-b border-slate-100 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 font-semibold uppercase">
                    <MapPin className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                    <span className="truncate">
                      {selectedVenue.district} · {selectedVenue.city}
                    </span>
                  </div>
                  <h2 className="font-display text-base font-extrabold text-slate-900 mt-0.5 truncate">
                    {selectedVenue.name}
                  </h2>
                  <p className="text-xs text-slate-500 truncate">{selectedVenue.shortLocation}</p>
                </div>
                <span
                  className={`shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-lg ${requiredTierBadge.inlineBadgeClass}`}
                >
                  {requiredTierBadge.fullLabel}
                </span>
              </div>

              {/* Quick Branch Switcher (triggers instant token rotation & tier gate check) */}
              {!isCheckedInHere && (
                <div className="relative">
                  <select
                    aria-label="Şube Değiştir"
                    value={selectedVenue.id}
                    onChange={(e) => setSelectedVenueId(e.target.value)}
                    className="w-full appearance-none bg-white border border-slate-200 rounded-xl pl-3 pr-8 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
                  >
                    {activeVenues.map((v) => {
                      const vTier = getVenueTierBadgeMeta(resolveVenuePassTier(v)).label;
                      return (
                        <option key={v.id} value={v.id}>
                          {v.name} — {v.district} ({vTier})
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              )}
            </div>

            {/* Member Identity Strip */}
            <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100">
              {user ? (
                <>
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-orange-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                        {user.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate">
                        {user.company || 'Bireysel Üye'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`font-display text-xs font-black px-2.5 py-1 rounded-lg uppercase inline-block ${
                        userTier === 'pro'
                          ? 'bg-slate-900 text-amber-300'
                          : 'text-brand-orange bg-orange-50'
                      }`}
                    >
                      {hasActivePlan ? getPassTierLabel(userTier) : 'Paket Yok'}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {!hasActivePlan
                        ? 'Pasif Üyelik'
                        : isUnlimitedTier(userTier)
                          ? 'Sınırsız Giriş'
                          : `${user.dailyPassRemaining} Giriş Kaldı`}
                    </p>
                  </div>
                </>
              ) : (
                <div className="w-full flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900">Misafir Kullanıcı</h3>
                    <p className="text-[11px] text-slate-500">Turnike erişimi için oturum açın</p>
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

            {/* ============================================================
                ACCESS GATE & DYNAMIC QR CENTERPIECE
               ============================================================ */}

            {/* GATE 1: GUEST USER (Blurred QR + Sign-In CTA) */}
            {gateState === 'guest' && (
              <div className="p-6 bg-white flex flex-col items-center text-center">
                <div className="relative w-56 h-56 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden">
                  {/* Blurred visual placeholder behind lock */}
                  <div className="blur-md opacity-25 select-none pointer-events-none grid grid-cols-5 gap-2 p-6 w-full h-full">
                    {Array.from({ length: 25 }).map((_, i) => (
                      <div
                        key={i}
                        className={`rounded-xs ${i % 2 === 0 || i % 3 === 0 ? 'bg-slate-900' : 'bg-transparent'}`}
                      />
                    ))}
                  </div>
                  <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex flex-col items-center justify-center p-5">
                    <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-lg mb-3">
                      <Lock className="w-5 h-5" />
                    </div>
                    <p className="font-display text-sm font-bold text-slate-900 leading-snug">
                      Dijital giriş kodunuzu oluşturmak için giriş yapın
                    </p>
                    <button
                      type="button"
                      onClick={() => navigateTo('auth')}
                      className="mt-4 px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-orange-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-colors"
                    >
                      <span>Giriş Yap</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* GATE 2: NO ACTIVE PLAN */}
            {gateState === 'no_plan' && (
              <div className="p-6 bg-white">
                <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-orange-100 text-brand-orange flex items-center justify-center mx-auto">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-extrabold text-slate-900">
                    Aktif Listco Pass aboneliğiniz bulunmuyor
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Şubelere tek QR kodla giriş yapabilmek için ihtiyacınıza uygun Listco Pass paketini seçin.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo('pricing')}
                    className="w-full py-3 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Paketleri İncele</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* GATE 3: TIER MISMATCH */}
            {gateState === 'tier_mismatch' && (
              <div className="p-6 bg-white">
                <div className="p-6 rounded-2xl bg-amber-50/70 border border-amber-200 text-center space-y-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-300 flex items-center justify-center mx-auto shadow-md">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-200/70 text-amber-950">
                      Paket Katmanı Yetersiz
                    </span>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      Bu şube <strong className="font-extrabold text-slate-950">{requiredTierBadge.fullLabel}</strong> ağında yer almaktadır. Giriş yapabilmek için paketinizi yükseltin.
                    </p>
                  </div>
                  <div className="text-[11px] text-slate-500 bg-white rounded-xl p-2.5 border border-amber-200/60">
                    Mevcut Paketiniz: <strong className="text-slate-800">{getPassTierLabel(userTier)}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={handleUpgradeClick}
                    className="w-full py-3 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-colors"
                  >
                    <span>Paketini Yükselt →</span>
                  </button>
                </div>
              </div>
            )}

            {/* GATE 4: MONTHLY QUOTA EXHAUSTED */}
            {gateState === 'quota_exhausted' && (
              <div className="p-6 bg-white">
                <div className="p-6 rounded-2xl bg-rose-50/70 border border-rose-200 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
                    <CalendarX2 className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-extrabold text-slate-900">
                    Aylık Giriş Hakkınız Doldu
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong>{getPassTierLabel(userTier)}</strong> paketinizdeki aylık gün kotanız sıfırlandı (Standart: 8 gün, Plus: 15 gün, Pro: Sınırsız). Yeni giriş kodu oluşturmak için paketinizi yükseltebilirsiniz.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo('pricing')}
                    className="w-full py-3 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Paketini Yükselt →</span>
                  </button>
                </div>
              </div>
            )}

            {/* GATE 5: DOUBLE CHECK-IN PROTECTION (Checked in at another branch) */}
            {gateState === 'checked_in_elsewhere' && checkedInVenue && (
              <div className="p-6 bg-white">
                <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center mx-auto shadow-md">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-base font-extrabold text-slate-900">
                    Aktif Şube Oturumunuz Devam Ediyor
                  </h3>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Şu anda <strong>{checkedInVenue.name}</strong> şubesinde içeridesiniz ({sessionElapsedText}). <strong>{selectedVenue.name}</strong> için yeni QR kod oluşturmadan önce mevcut şubeden çıkış yapmalısınız.
                  </p>
                  <div className="flex flex-col gap-2 pt-1">
                    <button
                      type="button"
                      onClick={checkOutVenue}
                      className="w-full py-3 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <LogOut className="w-4 h-4 text-brand-orange" />
                      <span>Mekandan Çıkış Yap ({checkedInVenue.name})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedVenueId(checkedInVenue.id)}
                      className="w-full py-2.5 rounded-xl bg-white border border-amber-300 text-xs font-bold text-amber-900 hover:bg-amber-100/60 transition-colors"
                    >
                      Aktif Şubeme Dön
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* READY STATE: DYNAMIC CRYPTOGRAPHIC QR + PIN */}
            {gateState === 'ready' && (
              <>
                <div className="p-6 flex flex-col items-center justify-center bg-white relative">
                  <div className="relative p-3.5 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 shadow-inner">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand-orange to-transparent opacity-80 animate-bounce pointer-events-none" />

                    <div className="w-52 h-52 flex items-center justify-center bg-white p-3 rounded-xl shadow-xs">
                      {qrPayload && !isGeneratingPass ? (
                        <QRCodeSVG
                          value={qrPayload}
                          size={184}
                          level="M"
                          includeMargin={false}
                          className="w-full h-full"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 text-slate-400">
                          <RefreshCw className="w-6 h-6 animate-spin text-brand-orange" />
                          <span className="text-[11px] font-semibold">Güvenli kod üretiliyor...</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {passTokenId && (
                    <span className="mt-2.5 font-mono text-[10px] font-semibold text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      TOKEN: {passTokenId}
                    </span>
                  )}

                  <p className="text-xs text-slate-500 mt-2.5 flex items-center gap-1.5 font-medium text-center">
                    <Zap className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                    <span>Banko veya danışma görevlisine gösterin ya da QR okuyucuya okutun</span>
                  </p>

                  <button
                    type="button"
                    onClick={resetPassTimer}
                    disabled={isGeneratingPass}
                    className="mt-2.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingPass ? 'animate-spin' : ''}`} />
                    <span>Yeni Kod Üret ({minutes}:{seconds})</span>
                  </button>
                </div>

                {/* Dynamic 6-Digit Cryptographic PIN Code */}
                <div className="px-6 py-4 bg-slate-50 border-t border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      TEK KULLANIMLIK GÜVENLİK PIN KODU
                    </p>
                    <p className="font-mono text-lg font-black text-slate-900 tracking-widest mt-0.5">
                      {passPin || '--- - ---'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPin}
                    disabled={!passPin}
                    className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 shadow-xs transition-colors min-h-[44px] disabled:opacity-50"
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
              </>
            )}

            {/* CHECK-IN / CHECK-OUT ACTION & IN-VENUE PERKS */}
            {(gateState === 'ready' || gateState === 'checked_in_here') && (
              <div className="p-5 space-y-3">
                {gateState === 'ready' ? (
                  <button
                    type="button"
                    onClick={() => checkInToVenue(selectedVenue)}
                    disabled={isGeneratingPass || !passPin}
                    className="w-full py-4 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-sm font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all min-h-[44px] disabled:opacity-60"
                  >
                    <Zap className="w-4 h-4 text-brand-orange fill-brand-orange" />
                    <span>QR Kodumu Danışmaya Okuttum & Masama Oturdum</span>
                  </button>
                ) : (
                  checkedInVenue && (
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-3 text-center">
                      <div className="flex items-center justify-center gap-2 text-emerald-800 font-bold text-sm">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>Şu an {checkedInVenue.name} Şubesindesiniz</span>
                      </div>
                      <p className="text-xs text-emerald-700">
                        Aktif oturum süresi: <strong>{sessionElapsedText}</strong>. Masadan ayrılırken çıkış yapmayı unutmayın.
                      </p>
                      <button
                        type="button"
                        onClick={checkOutVenue}
                        className="px-5 py-2.5 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-900 hover:bg-emerald-100 transition-colors inline-flex items-center gap-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Mekandan Çıkış Yap</span>
                      </button>
                    </div>
                  )
                )}

                {/* In-Venue Guide, Contact & Perks when Checked In */}
                {isCheckedInHere && (
                  <div className="space-y-3 pt-2">
                    {selectedVenue.contactPerson && (
                      <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <ImageWithFallback
                            src={
                              selectedVenue.contactPerson.avatarUrl ||
                              'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
                            }
                            alt={selectedVenue.contactPerson.name}
                            className="w-9 h-9 rounded-full object-cover ring-2 ring-orange-200"
                          />
                          <div>
                            <p className="font-bold text-slate-900">{selectedVenue.contactPerson.name}</p>
                            <p className="text-[11px] text-slate-500">
                              {selectedVenue.contactPerson.title} · {selectedVenue.contactPerson.phoneOrExtension}
                            </p>
                          </div>
                        </div>
                        <a
                          href="tel:+905348266570"
                          className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-slate-700 font-semibold text-[11px] hover:bg-slate-100"
                        >
                          Destek Hattı
                        </a>
                      </div>
                    )}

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
                            onClick={() =>
                              showToast(
                                `Luma sayfasına yönlendiriliyorsunuz (${selectedVenue.lumaEvents![0].title})`
                              )
                            }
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
                        {isProActive ? 'Sınırsız' : `${user ? user.coffeeQuotaToday : 0} Adet`}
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
                        Fiber Wi-Fi
                      </span>
                    </div>
                    <p className="font-bold text-xs text-blue-950 mt-1">Yüksek Hızlı Wi-Fi</p>
                    <p className="text-[10px] text-blue-800">Bağlantı Bilgileri</p>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            TAB 2: LISTCO PRO HAVALİMANI LOUNGE GEÇİŞ MODU
           ============================================================ */}
        {isProActive && activeTab === 'lounge' && (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden flex flex-col">
            {/* Pro Navy & Gold Header */}
            <div className="bg-slate-900 px-5 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                  <Plane className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block">
                    LISTCO PRO AYRICALIĞI
                  </span>
                  <h2 className="font-display text-sm font-extrabold text-white">
                    Havalimanı Lounge Geçişi
                  </h2>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-black text-amber-300 bg-amber-400/15 border border-amber-400/30 px-2.5 py-1 rounded-lg">
                  Kalan: {remainingLoungeCount}/{PRO_MONTHLY_LOUNGE_ALLOWANCE}
                </span>
              </div>
            </div>

            {/* Airport Selection */}
            <div className="p-5 space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Havalimanı Seçin
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {AIRPORT_LOUNGE_OPTIONS.map((airport) => {
                    const isSelected = selectedAirportCode === airport.code;
                    return (
                      <button
                        key={airport.code}
                        type="button"
                        onClick={() => setSelectedAirportCode(airport.code)}
                        className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-slate-900 border-slate-900 text-white shadow-md'
                            : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        <div>
                          <p className="font-display text-xs font-bold">{airport.name}</p>
                          <p
                            className={`text-[11px] mt-0.5 ${
                              isSelected ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            {airport.loungeName} · {airport.terminalInfo}
                          </p>
                        </div>
                        <span
                          className={`font-mono text-xs font-black px-2 py-1 rounded-lg ${
                            isSelected
                              ? 'bg-amber-400/20 text-amber-300'
                              : 'bg-white text-slate-700 border border-slate-200'
                          }`}
                        >
                          {airport.code}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Generate Single-Use Lounge Pass Action */}
              <button
                type="button"
                onClick={handleGenerateLoungePass}
                disabled={isIssuingLounge || remainingLoungeCount <= 0}
                className="w-full py-3.5 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {remainingLoungeCount > 0
                    ? `${selectedAirport.code} Tek Kullanımlık Lounge Kodu Üret`
                    : 'Aylık Lounge Hakkınız Doldu (0/2)'}
                </span>
              </button>

              {/* Issued Lounge QR & Reference Code Card */}
              {displayedLoungePass && displayedLoungeQrPayload && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        Lounge Giriş Kodu Hazır
                      </span>
                      <p className="font-display text-xs font-extrabold text-slate-900 mt-1">
                        {displayedLoungePass.airportName}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-black text-slate-900 bg-white border border-slate-200 px-2.5 py-1 rounded-lg">
                      {displayedLoungePass.airportCode}
                    </span>
                  </div>

                  <div className="flex flex-col items-center py-2">
                    <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                      <QRCodeSVG
                        value={displayedLoungeQrPayload}
                        size={168}
                        level="M"
                        includeMargin={false}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        LOUNGE REFERANS KODU
                      </span>
                      <span className="font-mono text-sm font-black text-slate-900">
                        {displayedLoungePass.referenceCode || displayedLoungePass.tokenId}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyLoungeCode(
                          displayedLoungePass.referenceCode || displayedLoungePass.tokenId
                        )
                      }
                      className="px-3 py-2 rounded-lg bg-slate-900 text-white text-[11px] font-bold flex items-center gap-1 hover:bg-black transition-colors"
                    >
                      {copiedLoungeCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Kopyalandı</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Kopyala</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Current Month Lounge Usage History */}
              {monthlyLoungePasses.length > 0 && (
                <div className="pt-1 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Bu Ayki Lounge Kodlarınız ({monthlyLoungePasses.length}/{PRO_MONTHLY_LOUNGE_ALLOWANCE})
                  </p>
                  <div className="space-y-1.5">
                    {monthlyLoungePasses.map((pass) => (
                      <button
                        key={pass.tokenId}
                        type="button"
                        onClick={() => setActiveLoungePass(pass)}
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between text-xs transition-colors ${
                          displayedLoungePass?.tokenId === pass.tokenId
                            ? 'bg-orange-50 border-orange-200'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-slate-900">{pass.airportName}</p>
                          <p className="font-mono text-[10px] text-slate-500">
                            {pass.referenceCode || pass.tokenId}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                          QR Göster
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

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
                  type="button"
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
                  <span className="text-slate-700 font-sans">WPA3 Enterprise</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('listco_fiber_2026');
                  showToast('Wi-Fi parolası panoya kopyalandı.');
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
