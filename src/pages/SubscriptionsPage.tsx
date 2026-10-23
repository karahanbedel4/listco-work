import React, { useState } from 'react';
import {
  Check,
  X as XIcon,
  Zap,
  ShieldCheck,
  Building2,
  Users,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Clock,
  QrCode
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MOCK_PRICING_PLANS } from '../data/mockData';
import { PassTier } from '../types';

export const SubscriptionsPage: React.FC = () => {
  const { navigateTo, setSelectedPlanTier, setIsAnnualBilling, isAnnualBilling } = useApp();

  const handleSelectPlan = (tier: PassTier) => {
    setSelectedPlanTier(tier);
    navigateTo('checkout');
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-20">
      {/* Top Background Ambient Glow Layer */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-brand-orange/15 rounded-full blur-[110px] pointer-events-none" />

        <div className="max-w-[1240px] mx-auto relative z-10 space-y-6">
          {/* Breadcrumb & Mode Tag */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-slate-200">
              <Zap className="w-3.5 h-3.5 text-brand-orange" />
              LİSTCO PASS ÇALIŞMA MODELİ
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-300 text-xs font-medium">
              Kurumsal & Bireysel Hibrit Geçiş Sistemleri
            </span>
          </div>

          {/* Main Headline + Value Pitch */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Tek Abonelik, <br />
                <span className="text-brand-orange">Yüzlerce Çalışma Alanı</span>
              </h1>
              <p className="text-slate-300 text-base sm:text-lg max-w-2xl font-light leading-relaxed">
                Listco Pass rahatlığı şimdi çalışma alanlarında. İnsan eline, telefon trafiğine ihtiyaç duymadan <strong className="text-white font-semibold">seç, git, çalış!</strong> Şirketiniz ve saha ekibiniz için esnek, masrafsız hibrit çalışma mimarisi.
              </p>
            </div>

            {/* Quick Stats Bento Micro-Card */}
            <div className="lg:col-span-4 bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-orange-500/20 text-brand-orange flex items-center justify-center">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-white">3 Saniyede</div>
                  <div className="text-xs text-slate-300">Turnikeden QR ile Anında Geçiş</div>
                </div>
              </div>
              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30">
                %100 Otomatik
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING PLANS GRID */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20 pb-20">
        {/* Billing cycle switch */}
        <div className="flex justify-center mb-8">
          <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-md inline-flex items-center gap-1">
            <button
              onClick={() => setIsAnnualBilling(false)}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                !isAnnualBilling ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              Aylık Ödeme
            </button>
            <button
              onClick={() => setIsAnnualBilling(true)}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                isAnnualBilling ? 'bg-brand-orange text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              <span>Yıllık Taahhüt</span>
              <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full font-black">
                %20 İndirim
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {MOCK_PRICING_PLANS.map((plan) => {
            const price = isAnnualBilling
              ? Math.round(plan.monthlyPrice * 0.8)
              : plan.monthlyPrice;

            const tier =
              plan.id === 'plan_starter'
                ? 'starter'
                : plan.id === 'plan_premium'
                ? 'premium'
                : 'standard';

            return (
              <div
                key={plan.id}
                className={`bg-white rounded-3xl p-8 border transition-all flex flex-col justify-between relative ${
                  plan.highlighted
                    ? 'border-brand-orange ring-2 ring-orange-200 shadow-xl scale-105 z-10'
                    : 'border-slate-200 shadow-sm hover:shadow-md'
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-brand-orange text-white text-[11px] font-black px-4 py-1 rounded-full uppercase tracking-wider shadow-sm">
                    {plan.badge}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-display text-xl font-extrabold text-slate-900">
                      {plan.name}
                    </h3>
                    {!plan.highlighted && (
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed mb-6">{plan.targetAudience}</p>

                  {/* Price */}
                  <div className="mb-6 pb-6 border-b border-slate-100">
                    <span className="font-display text-4xl font-black text-slate-900">
                      ₺{price.toLocaleString('tr-TR')}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold"> /ay/kişi</span>
                    {isAnnualBilling && (
                      <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                        Yıllık peşin faturalandırılır (₺{(price * 12).toLocaleString('tr-TR')} /yıl)
                      </p>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 text-xs text-slate-700 mb-8">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                    {plan.excludedFeatures?.map((ex, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-slate-400 line-through">
                        <XIcon className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                        <span>{ex}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(tier)}
                  className={`w-full py-3.5 rounded-xl font-display text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm min-h-[44px] ${
                    plan.highlighted
                      ? 'bg-slate-900 hover:bg-black text-white shadow-md'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                >
                  <span>{plan.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-brand-orange" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Enterprise B2B Custom Card */}
        <div className="mt-12 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-brand-blue flex items-center justify-center shrink-0">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                50+ Kişilik Kurumsal Şirketler İçin Özel Hibrit Mimarisi
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xl">
                Tüm Türkiye'de saha ve merkez çalışanlarınızın kullanımına göre tüketilen dinamik havuz kredisi ve kurumsal ERP entegrasyonu.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigateTo('checkout')}
            className="px-6 py-3.5 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-xs font-bold shrink-0 shadow-md min-h-[44px]"
          >
            Kurumsal B2B Teklifi Al
          </button>
        </div>
      </section>
    </div>
  );
};
