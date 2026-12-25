import React from 'react';
import {
  CheckCircle2,
  XCircle,
  Zap,
  Building2,
  ArrowRight,
  QrCode,
  Compass,
  Plane,
  Crown
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MOCK_PRICING_PLANS } from '../data/mockData';
import { PassTier } from '../types';
import { useSEO } from '../hooks/useSEO';
import { markPricingPlanSelected } from '../services/analyticsAndPush';

export const SubscriptionsPage: React.FC = () => {
  useSEO({
    title: 'Listco Pass Abonelik Paketleri | Standart, Plus ve Pro',
    description:
      'Türkiye genelinde anlaşmalı ortak çalışma alanları, toplantı odaları ve havalimanı lounge ayrıcalıkları için Listco Standart, Plus ve Pro abonelik paketlerini inceleyin.',
    canonicalPath: '/abonelik-paketleri'
  });

  const {
    isAnnualBilling,
    setIsAnnualBilling,
    setSelectedPlanTier,
    navigateTo,
    showToast,
    currency,
    setCurrency,
    formatPrice
  } = useApp();

  const mainPlans = MOCK_PRICING_PLANS.filter((p) => !p.isWeekly);

  const handleSelectPlan = (tier: PassTier) => {
    markPricingPlanSelected(tier, isAnnualBilling ? 'annual' : 'monthly');
    setSelectedPlanTier(tier);
    navigateTo('checkout');
    const label =
      tier === 'standart'
        ? 'Listco Standart'
        : tier === 'plus'
        ? 'Listco Plus'
        : tier === 'pro'
        ? 'Listco Pro'
        : 'Nomad Weekly Pass';
    showToast(`${label} seçildi. Paket özetine yönlendiriliyorsunuz.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      {/* HERO HEADER */}
      <section className="bg-slate-900 text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-brand-orange/15 rounded-full blur-[110px] pointer-events-none" />

        <div className="max-w-[1240px] mx-auto relative z-10 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-slate-200">
              <Zap className="w-3.5 h-3.5 text-brand-orange" />
              LİSTCO PASS
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-300 text-xs font-medium">
              Standart, Plus ve Pro Üyelik Planları
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Tek Abonelik, <br />
                <span className="text-brand-orange">Üç Net Erişim Katmanı</span>
              </h1>
              <p className="text-slate-300 text-base sm:text-lg max-w-2xl font-light leading-relaxed">
                İhtiyacınız olan erişim ağına göre Standart, Plus veya Pro planını seçin. Bireysel kullanın ya da kurumsal ekibiniz için karma paket oluşturun.
              </p>
            </div>

            <div className="lg:col-span-4 bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-orange-500/20 text-brand-orange flex items-center justify-center">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-white">Tek QR Kodla</div>
                  <div className="text-xs text-slate-300">Tüm Anlaşmalı Şubelere Giriş</div>
                </div>
              </div>
              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                Esnek Erişim
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING PLANS GRID */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20 pb-20">
        {/* Controls: Currency & Billing Cycle Switcher */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 bg-white p-3 rounded-2xl border border-slate-200 shadow-md">
          {/* Currency Switcher */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-bold text-slate-500 pl-2">Para Birimi:</span>
            <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 font-bold">
              {(['TRY', 'USD', 'EUR'] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setCurrency(cur)}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    currency === cur
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cur === 'TRY' ? '₺ TRY' : cur === 'USD' ? '$ USD' : '€ EUR'}
                </button>
              ))}
            </div>
          </div>

          {/* Billing Cycle Toggle */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setIsAnnualBilling(false)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                !isAnnualBilling
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Aylık
            </button>
            <button
              type="button"
              onClick={() => setIsAnnualBilling(true)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                isAnnualBilling
                  ? 'bg-brand-orange text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>Yıllık Peşin</span>
              <span
                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                  isAnnualBilling
                    ? 'bg-white/20 text-white'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                %15 İndirim
              </span>
            </button>
          </div>
        </div>

        {/* 3 BALANCED TIER CARDS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {mainPlans.map((plan) => {
            const tier: PassTier =
              plan.id === 'plan_pro'
                ? 'pro'
                : plan.id === 'plan_plus'
                ? 'plus'
                : 'standart';

            const isPlus = tier === 'plus';
            const isPro = tier === 'pro';

            const activePriceTRY =
              isAnnualBilling && plan.annualMonthlyPrice
                ? plan.annualMonthlyPrice
                : plan.monthlyPrice;

            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-7 flex flex-col justify-between transition-all ${
                  isPro
                    ? 'bg-slate-900 text-white border-2 border-slate-800 shadow-2xl'
                    : isPlus
                    ? 'bg-white text-slate-900 border-2 border-brand-orange ring-4 ring-orange-500/10 shadow-xl'
                    : 'bg-white text-slate-900 border border-slate-200 shadow-sm hover:shadow-md'
                }`}
              >
                {/* Top Popular Ribbon for Listco Plus */}
                {isPlus && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-brand-orange text-white text-[11px] font-extrabold tracking-wider uppercase px-4 py-1 rounded-full shadow-md">
                    EN POPÜLER
                  </div>
                )}

                <div>
                  {/* Sub-badge */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${
                        isPro
                          ? 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                          : isPlus
                          ? 'bg-orange-50 text-brand-orange border border-orange-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {isPro && <Crown className="w-3.5 h-3.5" />}
                      {plan.badge}
                    </span>
                    {isPro && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300">
                        <Plane className="w-3.5 h-3.5 text-amber-300" />
                        2 Lounge
                      </span>
                    )}
                  </div>

                  {/* Plan Name & Target */}
                  <h2
                    className={`font-display text-2xl font-extrabold tracking-tight ${
                      isPro ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {plan.name}
                  </h2>
                  <p
                    className={`text-xs mt-1.5 leading-relaxed min-h-[36px] ${
                      isPro ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {plan.targetAudience}
                  </p>

                  {/* Price Block */}
                  <div
                    className={`mt-6 pb-6 border-b ${
                      isPro ? 'border-slate-800' : 'border-slate-100'
                    }`}
                  >
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`font-display text-4xl font-black tracking-tight ${
                          isPro ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {formatPrice(activePriceTRY)}
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          isPro ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        / ay
                      </span>
                    </div>

                    <div className="mt-2 min-h-[20px]">
                      {isAnnualBilling ? (
                        <div className="flex items-center gap-2 text-xs">
                          <span
                            className={`line-through ${
                              isPro ? 'text-slate-500' : 'text-slate-400'
                            }`}
                          >
                            {formatPrice(plan.monthlyPrice)} / ay
                          </span>
                          <span
                            className={`font-bold ${
                              isPro ? 'text-emerald-400' : 'text-emerald-600'
                            }`}
                          >
                            Yıllık peşin fiyat
                          </span>
                        </div>
                      ) : (
                        <span
                          className={`text-xs ${
                            isPro ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          Yıllık peşin ödemede{' '}
                          <strong className={isPro ? 'text-amber-300' : 'text-slate-800'}>
                            {formatPrice(plan.annualMonthlyPrice || plan.monthlyPrice)} / ay
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Included & Excluded Features */}
                  <ul className="mt-6 space-y-3 text-xs">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPro
                              ? 'text-amber-400'
                              : isPlus
                              ? 'text-brand-orange'
                              : 'text-emerald-600'
                          }`}
                        />
                        <span className={isPro ? 'text-slate-200' : 'text-slate-700'}>
                          {feat}
                        </span>
                      </li>
                    ))}

                    {plan.excludedFeatures &&
                      plan.excludedFeatures.map((ex, idx) => (
                        <li
                          key={`ex-${idx}`}
                          className={`flex items-start gap-2.5 leading-relaxed line-through ${
                            isPro ? 'text-slate-600' : 'text-slate-400'
                          }`}
                        >
                          <XCircle className="w-4 h-4 shrink-0 mt-0.5 opacity-60" />
                          <span>{ex}</span>
                        </li>
                      ))}
                  </ul>
                </div>

                {/* CTA Button */}
                <button
                  type="button"
                  onClick={() => handleSelectPlan(tier)}
                  className={`mt-8 w-full py-3.5 px-5 rounded-xl font-display text-sm font-bold flex items-center justify-center gap-2 transition-all min-h-[46px] cursor-pointer ${
                    isPro
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-lg'
                      : isPlus
                      ? 'bg-brand-orange hover:bg-orange-600 text-white shadow-md'
                      : 'bg-slate-900 hover:bg-black text-white'
                  }`}
                >
                  <span>{plan.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* COMPACT HORIZONTAL BANNER: NOMAD WEEKLY PASS */}
        <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Kısa süreli iş seyahati veya Türkiye ziyareti mi?{' '}
              <strong className="text-slate-900 font-bold">Nomad Weekly Pass</strong> ile 7 gün boyunca Standart + Plus ağda taahhütsüz sınırsız çalışın —{' '}
              <strong className="text-slate-900 font-display font-extrabold">
                {formatPrice(1950)}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSelectPlan('nomad')}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-xs font-bold shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer min-h-[42px]"
          >
            <span>Nomad Pass Başlat</span>
            <ArrowRight className="w-3.5 h-3.5 text-brand-orange" />
          </button>
        </div>

        {/* CORPORATE MIXED-TEAM CALLOUT CARD */}
        <div className="mt-8 bg-slate-900 text-white rounded-3xl border border-slate-800 p-7 sm:p-8 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-brand-orange/20 text-brand-orange flex items-center justify-center shrink-0">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Karma Ekip Oluşturun, Tek Faturada Yönetin
              </h3>
              <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                Aynı şirket içinde farklı ekipleriniz için Standart, Plus ve Pro paketlerini dilediğiniz adette birleştirin. 10+ kişide %10, 25+ kişide %15 hacim indirimi otomatik uygulanır.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('checkout')}
            className="px-6 py-3.5 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-xs font-bold shrink-0 shadow-md min-h-[44px] inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Kurumsal Karma Ekip Oluştur</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
