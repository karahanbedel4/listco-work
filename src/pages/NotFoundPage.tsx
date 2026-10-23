import React from 'react';
import {
  MapPin,
  ArrowRight,
  Compass,
  RotateCcw,
  Coffee,
  Wifi,
  Volume2,
  Building,
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NotFoundPage: React.FC = () => {
  const { navigateTo, resetFilters, setFilters, filters, showToast } = useApp();

  const handleExpandRadius = () => {
    setFilters({
      ...filters,
      radiusExpanded: true,
      city: 'Tümü'
    });
    showToast('Arama yarıçapı +5km genişletildi! Çevre ilçelerdeki tüm mekanlar listeleniyor.');
    navigateTo('discovery');
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 flex flex-col justify-center">
      <div className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* TOP SECTION: Architectural 404 Hero */}
        <section className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-12 lg:p-16 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative overflow-hidden">
          {/* Subtle architectural isometric background lines */}
          <div className="absolute inset-0 pointer-events-none opacity-30">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="arch-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#CBD5E1" strokeDasharray="3,3" strokeWidth="0.75" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#arch-grid)" />
            </svg>
          </div>

          {/* Left Text & Actions (7 cols) */}
          <div className="lg:col-span-7 space-y-6 relative z-10">
            {/* Status tags */}
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-brand-orange text-xs font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-brand-orange animate-ping" />
                HATA KODU: 404
              </span>
              <span className="text-xs font-mono font-medium text-slate-500">
                Masa Kodu: #VACANT-00
              </span>
            </div>

            {/* Monumental Headline */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-orange mb-1">
                Lokasyon Hatası · Plan Dışı Alan
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Aradığınız Masa <br />
                <span className="text-brand-orange">Kapılmış Olabilir!</span>
              </h1>
            </div>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl">
              Ulaşmaya çalıştığınız çalışma alanı veya sayfa taşınmış ya da kaldırılmış olabilir. Endişelenmeyin; Türkiye genelinde yüzlerce sessiz masa, gigabit fiber internet ve taze demlenmiş kahve sizi bekliyor.
            </p>

            {/* Micro specs */}
            <div className="flex flex-wrap items-center gap-3 py-1 text-xs">
              <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg text-slate-700 font-medium">
                <Wifi className="w-4 h-4 text-brand-orange" />
                <span>1000 Mbps Fiber</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg text-slate-700 font-medium">
                <Coffee className="w-4 h-4 text-brand-orange" />
                <span>Sınırsız İkram</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg text-slate-700 font-medium">
                <Volume2 className="w-4 h-4 text-brand-orange" />
                <span>Akustik Kabinler</span>
              </div>
            </div>

            {/* Dual Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                onClick={() => navigateTo('home')}
                className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white px-6 py-3.5 rounded-xl font-display text-sm font-bold shadow-md hover:shadow-lg transition-all min-h-[44px]"
              >
                <span>Ana Sayfaya Dön</span>
                <ArrowRight className="w-4 h-4 text-brand-orange" />
              </button>
              <button
                onClick={() => navigateTo('discovery')}
                className="inline-flex items-center justify-center gap-2 bg-orange-50 hover:bg-orange-100 text-brand-orange border border-orange-200 px-6 py-3.5 rounded-xl font-display text-sm font-bold transition-all min-h-[44px]"
              >
                <Compass className="w-4 h-4" />
                <span>Yakındaki Mekanları Keşfet (Harita)</span>
              </button>
            </div>
          </div>

          {/* Right Vector Artwork (5 cols) */}
          <div className="lg:col-span-5 flex items-center justify-center relative">
            <div className="w-full max-w-[380px] aspect-square rounded-2xl bg-gradient-to-tr from-slate-100 to-orange-50/50 p-8 flex flex-col items-center justify-center relative border border-slate-200/70 shadow-inner">
              {/* Architectural Vector Desk Outline */}
              <svg className="w-48 h-48 text-slate-400" viewBox="0 0 120 120" fill="none">
                {/* Desk Surface Isometric */}
                <path
                  d="M20 50 L60 30 L100 50 L60 70 Z"
                  stroke="#0F172A"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  fill="#F8FAFC"
                />
                {/* Desk Legs */}
                <path d="M20 50 L20 85" stroke="#0F172A" strokeWidth="2.5" />
                <path d="M100 50 L100 85" stroke="#0F172A" strokeWidth="2.5" />
                <path d="M60 70 L60 105" stroke="#0F172A" strokeWidth="2.5" />
                {/* Laptop on desk */}
                <path
                  d="M50 48 L65 40 L72 45 L57 53 Z"
                  stroke="#F97316"
                  strokeWidth="2"
                  fill="#FED7AA"
                />
                <path d="M65 40 L65 30 L72 35 L72 45 Z" stroke="#F97316" strokeWidth="2" fill="#FFEDD5" />
                {/* Coffee Mug */}
                <ellipse cx="40" cy="50" rx="3" ry="2" stroke="#F97316" strokeWidth="1.5" />
                {/* Floating 404 pin */}
                <circle cx="60" cy="20" r="10" fill="#F97316" />
                <text
                  x="60"
                  y="24"
                  fill="#FFFFFF"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  404
                </text>
              </svg>
              <p className="text-xs font-mono font-bold text-slate-500 mt-2">
                #VACANT-DESK // NO_SIGNAL
              </p>
            </div>
          </div>
        </section>

        {/* BOTTOM SECTION: Smart Recovery Bento (Expand Radius + Enterprise Request) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Expand Radius Simulation */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-brand-orange">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Arama Alanını +5km Genişletin
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Mevcut semtinizde anlık kontenjan tükenmiş olabilir. Komşu ilçelerdeki yüksek puanlı alternatif masaları hemen görüntüleyin.
              </p>
            </div>
            <button
              onClick={handleExpandRadius}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all min-h-[44px]"
            >
              <span>+5km Yarıçapı Genişlet</span>
              <ArrowRight className="w-4 h-4 text-brand-orange" />
            </button>
          </div>

          {/* Card 2: Custom Enterprise Request */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Şirketiniz İçin Özel Şube Anlaşması
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Ekibinizin bulunduğu belirli bir plazada veya lokasyonda Listco anlaşması yoksa, 48 saat içinde özel turnike entegrasyonu sağlıyoruz.
              </p>
            </div>
            <button
              onClick={() => {
                showToast('Talebiniz kurumsal operasyon ekibimize iletildi!');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all min-h-[44px]"
            >
              <span>Kurumsal Talep Formu Bırak</span>
            </button>
          </div>
        </section>

        {/* Popular Quick Search Tags */}
        <div className="text-center pt-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Popüler Çalışma Bölgeleri
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {['Levent 199', 'Maslak No:1', 'Kadıköy Moda', 'Beşiktaş Maçka', 'Ankara ODTÜ', 'İzmir Çınarlı'].map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setFilters({ ...filters, query: tag.split(' ')[0] });
                  navigateTo('discovery');
                }}
                className="px-3.5 py-2 rounded-full bg-white border border-slate-200 hover:border-brand-orange text-xs font-semibold text-slate-700 transition-colors shadow-2xs"
              >
                📍 {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
