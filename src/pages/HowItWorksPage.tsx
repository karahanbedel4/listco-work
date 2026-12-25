import React, { useState, useEffect, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Play,
  Pause,
  RotateCcw,
  CreditCard,
  MapPin,
  QrCode,
  Coffee,
  Wifi,
  CheckCircle2,
  ArrowRight,
  Clock,
  ShieldCheck,
  Building2,
  RefreshCw,
  DoorOpen,
  Headphones
} from 'lucide-react';
import { useApp, ScreenName } from '../context/AppContext';
import { useSEO } from '../hooks/useSEO';
import { getHowItWorksSEOData } from '../utils/seo';
import { resolveVenuePassTier } from '../utils/tierUtils';

interface HowItWorksPageProps {
  youtubeVideoId?: string;
}

type MiniPlanKey = 'standart' | 'plus' | 'pro';

const MINI_PLANS: Record<
  MiniPlanKey,
  {
    name: string;
    monthly: number;
    annual: number;
    days: string;
    meeting: string;
    lounge: string;
    highlight: string;
  }
> = {
  standart: {
    name: 'Listco Standart',
    monthly: 2990,
    annual: 2540,
    days: 'Ayda 8 gün Standart ağ',
    meeting: 'İsteğe bağlı saatlik rezervasyon',
    lounge: 'Standart yerel & plaza şubeleri',
    highlight: 'Haftada 1–2 gün hibrit çalışanlar için'
  },
  plus: {
    name: 'Listco Plus',
    monthly: 4490,
    annual: 3815,
    days: 'Ayda 15 gün Standart + Plus ağ',
    meeting: 'Ayda 2 saat toplantı odası kredisi',
    lounge: 'Günde 1 barista kahve + 1 misafir günü',
    highlight: 'En çok tercih edilen hibrit plan'
  },
  pro: {
    name: 'Listco Pro',
    monthly: 7990,
    annual: 6790,
    days: 'Ayda 30 gün sınırsız (Tüm ağ)',
    meeting: 'Ayda 5 saat toplantı odası kredisi',
    lounge: 'Ayda 2 havalimanı lounge + 3 misafir',
    highlight: 'Yöneticiler ve sık seyahat edenler için'
  }
};

const MINI_MAP_PINS: {
  id: string;
  label: string;
  city: string;
  district: string;
  top: string;
  left: string;
}[] = [
  { id: 'levent', label: 'Levent', city: 'İstanbul', district: 'Levent', top: '28%', left: '34%' },
  { id: 'maslak', label: 'Maslak', city: 'İstanbul', district: 'Maslak', top: '18%', left: '45%' },
  { id: 'kadikoy', label: 'Kadıköy', city: 'İstanbul', district: 'Kadıköy', top: '56%', left: '54%' },
  { id: 'ankara', label: 'Ankara', city: 'Ankara', district: 'Çankaya', top: '44%', left: '72%' },
  { id: 'izmir', label: 'İzmir', city: 'İzmir', district: 'Alsancak', top: '68%', left: '22%' }
];

const TOUR_SLIDES = [
  {
    step: '01',
    anchor: 'adim-1',
    title: "Listco Pass'ini Seç",
    subtitle: 'Standart, Plus veya Pro paketini seçin; tek abonelikle tüm ağı açın.',
    accent: 'Ayda 8, 15 veya 30 gün esnek erişim'
  },
  {
    step: '02',
    anchor: 'adim-2',
    title: 'Çalışma Alanını Bul',
    subtitle: '8 şehirdeki 90+ anlaşmalı şube arasından semt ve katmana göre seçim yapın.',
    accent: 'Canlı müsaitlik ve harita filtresi'
  },
  {
    step: '03',
    anchor: 'adim-3',
    title: 'Şubede QR Okut',
    subtitle: "5 dakikalık dinamik QR kodunuzu veya 6 haneli PIN'inizi bankoda gösterin.",
    accent: 'Tek kullanımlık kriptografik doğrulama'
  },
  {
    step: '04',
    anchor: 'adim-4',
    title: 'Çalışmaya Başla',
    subtitle: 'Fiber Wi-Fi, barista kahve, sessiz kabin ve toplantı odalarıyla hemen odaklanın.',
    accent: 'Sıfır ek sözleşme, tek fatura'
  }
];

function createPreviewPin(): string {
  const num = Math.floor(100000 + Math.random() * 900000).toString();
  return `${num.slice(0, 3)} - ${num.slice(3)}`;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ youtubeVideoId }) => {
  const { venues, navigateTo, setFilters, formatPrice } = useApp();

  const activeVenues = useMemo(
    () => venues.filter((v) => v.status !== 'closed'),
    [venues]
  );

  const seoData = useMemo(
    () => getHowItWorksSEOData(activeVenues.length),
    [activeVenues.length]
  );
  useSEO(seoData);

  const resolvedYoutubeId =
    youtubeVideoId ||
    ((import.meta as unknown as { env?: Record<string, string> }).env
      ?.VITE_HOW_IT_WORKS_YOUTUBE_ID ||
      '');

  // Video / Interactive Tour State
  const [isTourStarted, setIsTourStarted] = useState(false);
  const [isTourPlaying, setIsTourPlaying] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);

  // Step 1 Interactive Plan Mockup State
  const [miniPlan, setMiniPlan] = useState<MiniPlanKey>('plus');
  const [miniAnnual, setMiniAnnual] = useState(true);

  // Step 2 Interactive Map Pin State
  const [selectedPinId, setSelectedPinId] = useState('levent');

  // Step 3 Interactive QR Countdown Simulator State
  const [qrCountdown, setQrCountdown] = useState(300);
  const [previewPin, setPreviewPin] = useState('482 - 917');
  const [previewTokenSeq, setPreviewTokenSeq] = useState(1);

  // Step 4 Interactive Check-in Benefits State
  const [coffeeClaimed, setCoffeeClaimed] = useState(false);
  const [wifiConnected, setWifiConnected] = useState(true);
  const [sessionSeconds, setSessionSeconds] = useState(2538); // 00:42:18

  // Smooth scroll to hash anchor on initial load
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash.replace(/^#/, '');
    if (hash) {
      const timer = setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, []);

  // Auto-advance interactive tour when playing
  useEffect(() => {
    if (!isTourPlaying) return;
    const timer = setInterval(() => {
      setTourIndex((prev) => (prev + 1) % TOUR_SLIDES.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [isTourPlaying]);

  // Step 3 live 5-minute QR countdown + Step 4 live elapsed timer
  useEffect(() => {
    const timer = setInterval(() => {
      setQrCountdown((prev) => (prev > 1 ? prev - 1 : 300));
      setSessionSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSpaNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    screen: ScreenName,
    param?: string
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      navigateTo(screen, param);
    }
  };

  const scrollToStep = (stepId: string) => {
    const el = document.getElementById(stepId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const selectedPin =
    MINI_MAP_PINS.find((p) => p.id === selectedPinId) || MINI_MAP_PINS[0];

  const pinMatchingVenues = useMemo(() => {
    return activeVenues.filter(
      (v) =>
        v.city.toLowerCase() === selectedPin.city.toLowerCase() &&
        `${v.district} ${v.name} ${v.shortLocation || ''}`
          .toLowerCase()
          .includes(selectedPin.district.toLowerCase())
    );
  }, [activeVenues, selectedPin]);

  const featuredPinVenue = pinMatchingVenues[0] || activeVenues[0];

  const formattedQrTimer = `${String(Math.floor(qrCountdown / 60)).padStart(2, '0')}:${String(
    qrCountdown % 60
  ).padStart(2, '0')}`;

  const formattedSessionTimer = `${String(Math.floor(sessionSeconds / 3600)).padStart(
    2,
    '0'
  )}:${String(Math.floor((sessionSeconds % 3600) / 60)).padStart(2, '0')}:${String(
    sessionSeconds % 60
  ).padStart(2, '0')}`;

  const activeSlide = TOUR_SLIDES[tourIndex];
  const currentMiniPlan = MINI_PLANS[miniPlan];

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 text-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Sayfa konumu"
          className="flex items-center gap-2 text-xs font-medium text-slate-500"
        >
          <a
            href="/"
            onClick={(e) => handleSpaNav(e, 'home')}
            className="hover:text-slate-900 transition-colors"
          >
            Ana Sayfa
          </a>
          <span>/</span>
          <span className="text-slate-900 font-semibold">Listco Pass Nasıl Çalışır?</span>
        </nav>

        {/* HERO & 16:9 VIDEO / INTERACTIVE TOUR SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
              4 Adımda Esnek Ofis Deneyimi
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight text-balance">
              Listco Pass Nasıl Çalışır? 2 Dakikada Keşfedin
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Tek bir dijital abonelik ile İstanbul, Ankara, İzmir ve Türkiye genelindeki{' '}
              <strong className="text-slate-900 tabular-nums">{activeVenues.length}+</strong>{' '}
              anlaşmalı çalışma alanına ek sözleşme imzalamadan, dinamik QR kodla anında giriş yapın.
            </p>

            {/* Quick Step Jump Anchors */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {TOUR_SLIDES.map((s) => (
                <button
                  key={s.anchor}
                  type="button"
                  onClick={() => scrollToStep(s.anchor)}
                  className="text-left px-3 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-900 transition-colors cursor-pointer"
                >
                  <span className="text-[11px] font-bold text-[#F97316] block tabular-nums">
                    Adım {s.step}
                  </span>
                  <span className="text-xs font-bold text-slate-900 truncate block">
                    {s.title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 16:9 Video Embed-Ready Card / Interactive Step-by-Step Tour */}
          <div className="lg:col-span-7">
            <div className="relative aspect-video w-full rounded-3xl overflow-hidden bg-[#0F172A] border border-slate-800 shadow-2xl">
              {resolvedYoutubeId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${resolvedYoutubeId}?rel=0`}
                  title="Listco Pass Tanıtım Videosu"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : !isTourStarted ? (
                /* Poster + Play CTA before starting interactive tour */
                <div className="relative w-full h-full flex flex-col justify-between p-6 sm:p-8 text-white">
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-30"
                    style={{
                      backgroundImage: `url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80')`
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/65 to-[#0F172A]/40" />

                  <div className="relative z-10 flex items-center justify-between text-xs text-slate-300">
                    <span className="font-bold text-white tracking-tight">listco.work</span>
                    <span className="tabular-nums">İnteraktif Tur · 4 Adım</span>
                  </div>

                  <div className="relative z-10 flex flex-col items-center justify-center text-center gap-4 my-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setIsTourStarted(true);
                        setIsTourPlaying(true);
                        setTourIndex(0);
                      }}
                      aria-label="İnteraktif tanıtım turunu oynat"
                      className="group w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#F97316] hover:bg-[#ea580c] text-white flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-white ml-1" />
                    </button>
                    <div className="space-y-1">
                      <p className="font-display text-base sm:text-lg font-bold text-white">
                        4 Adımlı İnteraktif Turu Başlat
                      </p>
                      <p className="text-xs text-slate-300">
                        Paket seçimi, şube bulma, dinamik QR girişi ve çalışma deneyimini izleyin
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 text-[11px] text-slate-300">
                    <span>01 Paket Seç · 02 Şube Bul · 03 QR Okut · 04 Çalış</span>
                    <span className="hidden sm:inline font-semibold text-white">02:00</span>
                  </div>
                </div>
              ) : (
                /* Active Automated 4-Step Interactive Tour Player */
                <div className="relative w-full h-full flex flex-col justify-between p-5 sm:p-7 text-white bg-gradient-to-br from-[#0F172A] via-slate-900 to-slate-950">
                  {/* Top Step Progress Bars */}
                  <div className="grid grid-cols-4 gap-2">
                    {TOUR_SLIDES.map((s, idx) => (
                      <button
                        key={s.step}
                        type="button"
                        onClick={() => setTourIndex(idx)}
                        aria-label={`Adım ${s.step}`}
                        className="h-1.5 rounded-full overflow-hidden bg-white/15 cursor-pointer"
                      >
                        <div
                          className={`h-full transition-all duration-300 ${
                            idx < tourIndex
                              ? 'w-full bg-[#F97316]'
                              : idx === tourIndex
                              ? 'w-full bg-white'
                              : 'w-0'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  {/* Center Slide Visual */}
                  <div className="my-auto grid grid-cols-1 sm:grid-cols-12 gap-4 items-center py-3">
                    <div className="sm:col-span-7 space-y-2">
                      <span className="text-xs font-bold text-[#F97316] uppercase tracking-wider tabular-nums">
                        Adım {activeSlide.step} / 04
                      </span>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                        {activeSlide.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {activeSlide.subtitle}
                      </p>
                      <p className="text-xs font-semibold text-emerald-400 pt-1">
                        {activeSlide.accent}
                      </p>
                    </div>

                    {/* Visual Stage Preview per Step */}
                    <div className="hidden sm:flex sm:col-span-5 justify-center">
                      <div className="w-full max-w-[190px] rounded-2xl bg-white/10 border border-white/15 p-4 text-center space-y-2 backdrop-blur-xs">
                        {tourIndex === 0 && (
                          <>
                            <CreditCard className="w-8 h-8 text-[#F97316] mx-auto" />
                            <div className="text-xs font-bold">Listco Plus</div>
                            <div className="text-sm font-extrabold tabular-nums">
                              {formatPrice(4490)} / ay
                            </div>
                            <div className="text-[11px] text-slate-300">15 gün · 2s toplantı</div>
                          </>
                        )}
                        {tourIndex === 1 && (
                          <>
                            <MapPin className="w-8 h-8 text-[#F97316] mx-auto" />
                            <div className="text-xs font-bold">Levent &amp; Maslak</div>
                            <div className="text-sm font-extrabold tabular-nums">
                              {activeVenues.length}+ Aktif Şube
                            </div>
                            <div className="text-[11px] text-emerald-400">Anında Giriş Açık</div>
                          </>
                        )}
                        {tourIndex === 2 && (
                          <>
                            <div className="bg-white p-2 rounded-xl inline-block mx-auto">
                              <QRCodeSVG value="LISTCO-TOUR-PREVIEW" size={76} />
                            </div>
                            <div className="font-mono text-xs font-bold tracking-widest text-white">
                              {previewPin}
                            </div>
                            <div className="text-[11px] text-amber-300 tabular-nums">
                              Geçerlilik: {formattedQrTimer}
                            </div>
                          </>
                        )}
                        {tourIndex === 3 && (
                          <>
                            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                            <div className="text-xs font-bold">Giriş Onaylandı</div>
                            <div className="text-[11px] text-slate-300">
                              Fiber Wi-Fi &amp; Kahve Hazır
                            </div>
                            <div className="font-mono text-xs text-white tabular-nums">
                              {formattedSessionTimer}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Player Controls */}
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsTourPlaying((p) => !p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors cursor-pointer"
                      >
                        {isTourPlaying ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Duraklat</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Devam Et</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTourIndex(0);
                          setIsTourPlaying(true);
                        }}
                        aria-label="Baştan oynat"
                        className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => scrollToStep(activeSlide.anchor)}
                      className="text-xs font-semibold text-[#F97316] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Bu adımı incele</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* STEP 1: #adim-1 */}
        <section
          id="adim-1"
          className="scroll-mt-28 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2.5 text-xs font-bold text-[#F97316]">
              <CreditCard className="w-4 h-4" />
              <span className="tabular-nums">ADIM 01</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Listco Pass&apos;ini Seç
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Çalışma ritmine göre Standart, Plus veya Pro paketini seç; tek abonelikle tüm ağı aç. Bireysel kullanıcılar veya karma ekipler için tek resmi e-fatura düzenlenir.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700 pt-1">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Depozito, tadilat veya uzun dönemli kira taahhüdü olmadan başlayın.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Yıllık peşin ödemede tüm katmanlarda %15 fiyat avantajı elde edin.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Kurumsal ekiplerde aynı şirkette farklı çalışanlara farklı katmanlar atayın.</span>
              </li>
            </ul>
            <div className="pt-2">
              <a
                href="/listco-pass-paketler"
                onClick={(e) => handleSpaNav(e, 'pricing')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-black text-white text-sm font-bold transition-colors"
              >
                <span>Paketleri Karşılaştır</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Interactive Step 1 Mockup: Mini Plan Switcher */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700">İnteraktif Paket Önizleme</span>
                <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/80 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setMiniAnnual(false)}
                    className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      !miniAnnual ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Aylık
                  </button>
                  <button
                    type="button"
                    onClick={() => setMiniAnnual(true)}
                    className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      miniAnnual ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                    }`}
                  >
                    Yıllık (-%15)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['standart', 'plus', 'pro'] as MiniPlanKey[]).map((key) => {
                  const active = miniPlan === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMiniPlan(key)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 shadow-md -translate-y-0.5'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <div className="text-xs font-bold capitalize">{key}</div>
                      <div
                        className={`text-sm font-extrabold mt-1 tabular-nums ${
                          active ? 'text-[#F97316]' : 'text-slate-900'
                        }`}
                      >
                        {formatPrice(miniAnnual ? MINI_PLANS[key].annual : MINI_PLANS[key].monthly)}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-extrabold text-slate-900">
                    {currentMiniPlan.name}
                  </span>
                  <span className="text-xs font-semibold text-[#F97316]">
                    {currentMiniPlan.highlight}
                  </span>
                </div>
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{currentMiniPlan.days}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{currentMiniPlan.meeting}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{currentMiniPlan.lounge}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STEP 2: #adim-2 */}
        <section
          id="adim-2"
          className="scroll-mt-28 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2.5 text-xs font-bold text-[#F97316]">
              <MapPin className="w-4 h-4" />
              <span className="tabular-nums">ADIM 02</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Çalışma Alanını Bul
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              İstanbul, Ankara, İzmir ve 8 şehirdeki {activeVenues.length}+ anlaşmalı şube arasından konumuna en uygun ofisi seç. Semte, erişim katmanına veya toplantı odası kapasitesine göre anında filtrele.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700 pt-1">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Levent, Maslak, Kadıköy, Çankaya ve Alsancak gibi ana iş merkezlerinde anında erişim.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Şube kartlarında Standart, Plus ve Pro erişim katmanını tek bakışta görün.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Toplantı odası, sessiz kabin ve metro yakınlığı bilgilerini gitmeden inceleyin.</span>
              </li>
            </ul>
            <div className="pt-2">
              <a
                href="/kesfet"
                onClick={(e) => handleSpaNav(e, 'discovery')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-black text-white text-sm font-bold transition-colors"
              >
                <span>Haritada Şubeleri Gör</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Interactive Step 2 Mockup: Mini Map Pin Selector */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
              <div className="relative h-48 rounded-xl bg-gradient-to-br from-slate-100 via-blue-50/60 to-slate-100 border border-slate-200 overflow-hidden">
                {/* Subtle map grid lines */}
                <div
                  className="absolute inset-0 opacity-40"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
                    backgroundSize: '36px 36px'
                  }}
                />
                {MINI_MAP_PINS.map((pin) => {
                  const isSelected = pin.id === selectedPinId;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setSelectedPinId(pin.id)}
                      style={{ top: pin.top, left: pin.left }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-md transition-all cursor-pointer flex items-center gap-1 ${
                        isSelected
                          ? 'bg-[#F97316] text-white scale-110 z-20'
                          : 'bg-white text-slate-800 border border-slate-300 hover:border-slate-900 z-10'
                      }`}
                    >
                      <MapPin className="w-3 h-3" />
                      <span>{pin.label}</span>
                    </button>
                  );
                })}
              </div>

              {featuredPinVenue && (
                <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[#F97316] tabular-nums">
                      {selectedPin.label} · {Math.max(1, pinMatchingVenues.length)} anlaşmalı şube
                    </div>
                    <div className="font-display text-sm font-extrabold text-slate-900 truncate mt-0.5">
                      {featuredPinVenue.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {featuredPinVenue.district}, {featuredPinVenue.city} · Katman:{' '}
                      <span className="font-semibold text-slate-800 capitalize">
                        {resolveVenuePassTier(featuredPinVenue)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFilters((prev) => ({
                        ...prev,
                        city: selectedPin.city,
                        query: selectedPin.district
                      }));
                      navigateTo('discovery');
                    }}
                    className="px-3.5 py-2 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
                  >
                    Bölgeyi Aç
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* STEP 3: #adim-3 */}
        <section
          id="adim-3"
          className="scroll-mt-28 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2.5 text-xs font-bold text-[#F97316]">
              <QrCode className="w-4 h-4" />
              <span className="tabular-nums">ADIM 03</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Şubede QR Okut
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Mekana vardığında telefonundaki 5 dakikalık dinamik QR kodu veya 6 haneli PIN&apos;i okut, beklemeden geç. Kriptografik doğrulama sayesinde ek form veya kimlik fotokopisi gerekmez.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700 pt-1">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Her geçişte kullanıcıya özel benzersiz 6 haneli PIN ve 5 dakikalık QR üretilir.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Resepsiyon görevlisi kodu iş ortağı panelinden saniyeler içinde onaylar.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Aynı gün içinde bir şubeden çıkış yapıp başka bir şubede yeni kod üretebilirsiniz.</span>
              </li>
            </ul>
            <div className="pt-2">
              <a
                href="/pass"
                onClick={(e) => handleSpaNav(e, 'pass')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-black text-white text-sm font-bold transition-colors"
              >
                <span>Canlı QR Örneğini İncele</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Interactive Step 3 Mockup: Live Countdown QR & PIN Simulator */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-[#0F172A] text-white p-6 border border-slate-800 shadow-lg space-y-5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-[#F97316]" />
                  <span>Dinamik Turnike QR Önizleme</span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-300 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formattedQrTimer}</span>
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6 bg-white/5 rounded-2xl p-4 border border-white/10">
                <div className="bg-white p-3 rounded-2xl shrink-0 shadow-sm">
                  <QRCodeSVG
                    value={`listco://turnstile/demo/${previewTokenSeq}/${previewPin.replace(/\s+/g, '')}`}
                    size={124}
                  />
                </div>
                <div className="space-y-3 text-center sm:text-left w-full">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                      Tek Kullanımlık 6 Haneli PIN
                    </div>
                    <div className="font-mono text-2xl font-extrabold tracking-widest text-white mt-0.5 tabular-nums">
                      {previewPin}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Kod 5 dakika içinde kullanılmazsa otomatik yenilenir ve her girişte tek seferlik doğrulanır.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewPin(createPreviewPin());
                      setPreviewTokenSeq((n) => n + 1);
                      setQrCountdown(300);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F97316] hover:bg-[#ea580c] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Yeni QR &amp; PIN Üret</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STEP 4: #adim-4 */}
        <section
          id="adim-4"
          className="scroll-mt-28 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-2.5 text-xs font-bold text-[#F97316]">
              <Coffee className="w-4 h-4" />
              <span className="tabular-nums">ADIM 04</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Çalışmaya Başla
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Yüksek hızlı fiber Wi-Fi&apos;a bağlan, kahveni al; toplantı odaları ve sessiz kabinlerle verimli çalış. İşin bittiğinde tek tıkla çıkış yap.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700 pt-1">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Kesintisiz kurumsal fiber internet ve her masada priz erişimi standarttır.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Plus ve Pro üyeliklerde aylık toplantı odası kredisi ve barista kahve ikramı dahildir.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Online görüşmeleriniz için ses yalıtımlı odak kabinlerini dilediğiniz an kullanın.</span>
              </li>
            </ul>
            <div className="pt-2">
              <a
                href="/kesfet"
                onClick={(e) => handleSpaNav(e, 'discovery')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-black text-white text-sm font-bold transition-colors"
              >
                <span>Mekanları Keşfet</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Interactive Step 4 Mockup: Active Check-in Approval Card */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-emerald-900">
                      Giriş Onaylandı · İyi Çalışmalar
                    </div>
                    <div className="text-xs text-emerald-700 truncate">
                      Workinton Levent 199 · Aktif Oturum
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-emerald-900 bg-white px-2.5 py-1 rounded-lg border border-emerald-200 tabular-nums shrink-0">
                  {formattedSessionTimer}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setWifiConnected((v) => !v)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    wifiConnected
                      ? 'bg-white border-slate-900 shadow-2xs'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Wifi className="w-4 h-4 text-[#F97316] mb-1.5" />
                  <div className="text-xs font-bold text-slate-900">Fiber Wi-Fi</div>
                  <div className="text-[11px] text-slate-500">
                    {wifiConnected ? 'Bağlı · 500 Mbps' : 'Bağlanmak için dokun'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setCoffeeClaimed((v) => !v)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    coffeeClaimed
                      ? 'bg-orange-50/70 border-[#F97316]'
                      : 'bg-white border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <Coffee className="w-4 h-4 text-[#F97316] mb-1.5" />
                  <div className="text-xs font-bold text-slate-900">Barista Kahve</div>
                  <div className="text-[11px] text-slate-600">
                    {coffeeClaimed ? 'Günlük hak kullanıldı' : '1/1 Hazır · Kullan'}
                  </div>
                </button>

                <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <DoorOpen className="w-4 h-4 text-slate-700 mb-1.5" />
                  <div className="text-xs font-bold text-slate-900">Toplantı Kredisi</div>
                  <div className="text-[11px] text-slate-500 tabular-nums">
                    Plus: 2s · Pro: 5s / ay
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-white border border-slate-200">
                  <Headphones className="w-4 h-4 text-slate-700 mb-1.5" />
                  <div className="text-xs font-bold text-slate-900">Sessiz Kabinler</div>
                  <div className="text-[11px] text-slate-500">Akustik görüşme alanı</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM CONVERSION STRIP */}
        <section className="rounded-3xl bg-[#0F172A] border border-slate-800 p-7 sm:p-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
              Hemen Başlayın
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Hazırsanız ilk çalışma gününüzü bugün başlatın
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Bireysel Listco Pass paketlerini inceleyin veya ekibiniz için rol bazlı karma ekip proforma teklifini dakikalar içinde oluşturun.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 w-full lg:w-auto">
            <a
              href="/listco-pass-paketler"
              onClick={(e) => handleSpaNav(e, 'pricing')}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#F97316] hover:bg-[#ea580c] text-white text-sm font-bold transition-colors whitespace-nowrap"
            >
              <span>Listco Pass Paketlerini Gör</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/kurumsal-b2b-ofis"
              onClick={(e) => handleSpaNav(e, 'checkout')}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-white/25 hover:bg-white/10 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Building2 className="w-4 h-4" />
              <span>Kurumsal Ekip Teklifi Al</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
