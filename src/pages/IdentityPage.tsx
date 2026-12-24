import React, { useMemo } from 'react';
import {
  Building2,
  MapPin,
  Layers,
  ShieldCheck,
  Calendar,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  QrCode,
  Info,
  HelpCircle,
  ExternalLink
} from 'lucide-react';
import { useApp, ScreenName } from '../context/AppContext';
import { useSEO } from '../hooks/useSEO';
import { MOCK_PRICING_PLANS } from '../data/mockData';
import { resolveVenuePassTier } from '../utils/tierUtils';
import { GEO_GUIDES, GEO_LAST_UPDATED_DISPLAY, GEO_LAST_UPDATED_ISO } from '../data/geoGuidesData';

const IDENTITY_FAQS = [
  {
    question: 'listco.work nedir ve nasıl çalışır?',
    answer:
      'listco.work, bireylerin ve hibrit çalışan şirketlerin tek bir abonelik (Listco Pass) ile Türkiye genelindeki anlaşmalı ortak çalışma alanlarına, toplantı odalarına ve hazır ofislere QR kod ile anında erişmesini sağlayan B2B/B2C coworking ağıdır.'
  },
  {
    question: 'Listco Pass abonelik katmanları ve güncel ücretleri nelerdir?',
    answer:
      'Platformda üç ana aylık katman ve bir haftalık plan bulunur: Listco Standart aylık ₺2.990 (yıllık peşin ₺2.540/ay, ayda 8 gün), Listco Plus aylık ₺4.490 (yıllık peşin ₺3.815/ay, ayda 15 gün + 2 saat toplantı kredisi), Listco Pro aylık ₺7.990 (yıllık peşin ₺6.790/ay, 30 gün sınırsız + 5 saat toplantı kredisi + ayda 2 havalimanı lounge) ve 7 günlük Nomad Weekly Pass ₺1.950.'
  },
  {
    question: 'Şirketler farklı çalışanlara farklı paket katmanları tanımlayabilir mi?',
    answer:
      'Evet. Kurumsal karma ekip yapısı sayesinde aynı şirket proforması ve tek resmi e-fatura içinde çalışanlara rollerine göre Standart, Plus ve Pro paketleri karışık olarak atanabilir.'
  },
  {
    question: 'Şube girişlerinde güvenlik ve oturum doğrulaması nasıl sağlanır?',
    answer:
      'Her aktif üye için uygulama üzerinden kriptografik olarak üretilen, kısa süreli ve tek kullanımlık dinamik QR kod ve 6 haneli PIN oluşturulur. Banko görevlisi bu kodu doğruladığında giriş kaydı açılır ve eş zamanlı çift kullanım engellenir.'
  }
];

export const IdentityPage: React.FC = () => {
  const { venues, companies, navigateTo } = useApp();

  const stats = useMemo(() => {
    const activeVenues = venues.filter((v) => v.status !== 'closed');
    const cityMap = new Map<string, number>();
    const brandSet = new Set<string>();
    let standartCount = 0;
    let plusCount = 0;
    let proCount = 0;

    activeVenues.forEach((v) => {
      const city = (v.city || 'Diğer').trim();
      cityMap.set(city, (cityMap.get(city) || 0) + 1);
      if (v.brandName) brandSet.add(v.brandName.trim());
      const tier = resolveVenuePassTier(v);
      if (tier === 'pro') proCount += 1;
      else if (tier === 'plus') plusCount += 1;
      else standartCount += 1;
    });

    const citiesSorted = Array.from(cityMap.entries()).sort((a, b) => b[1] - a[1]);
    const brandCount = Math.max(companies.length, brandSet.size);

    return {
      totalBranches: activeVenues.length,
      brandCount,
      cityCount: citiesSorted.length,
      citiesSorted,
      standartCount,
      plusCount,
      proCount
    };
  }, [venues, companies]);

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

  const structuredData = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'listco.work',
        url: 'https://listco.work',
        description:
          'listco.work, bireylerin ve hibrit çalışan şirketlerin tek bir abonelik (Listco Pass) ile Türkiye genelindeki anlaşmalı ortak çalışma alanlarına, toplantı odalarına ve hazır ofislere QR kod ile anında erişmesini sağlayan B2B/B2C coworking ağıdır.',
        email: 'yonetim@listco.work',
        telephone: '+905348266570',
        areaServed: {
          '@type': 'Country',
          name: 'Turkey'
        },
        knowsAbout: [
          'Coworking Spaces in Turkey',
          'Flexible Office Subscriptions',
          'Hybrid Work Solutions',
          'Meeting Room Booking',
          'Serviced Offices'
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: IDENTITY_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer
          }
        }))
      }
    ],
    []
  );

  useSEO({
    title: 'listco.work Nedir? Türkiye Coworking ve Hibrit Ofis Ağı Künyesi',
    description: `listco.work hakkında doğrulanabilir canlı veriler: ${stats.cityCount} şehirde ${stats.brandCount} marka ve ${stats.totalBranches} anlaşmalı coworking şubesi, şeffaf 3 katmanlı Listco Pass tarifesi ve sıkça sorulan sorular.`,
    canonicalPath: '/listco-work-nedir',
    ogType: 'website',
    structuredData
  });

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-20">
      <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Sayfa konumu" className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <a
            href="/"
            onClick={(e) => handleSpaNav(e, 'home')}
            className="hover:text-slate-900 transition-colors"
          >
            Ana Sayfa
          </a>
          <span>/</span>
          <span className="text-slate-900 font-semibold">listco.work Nedir?</span>
        </nav>

        {/* Hero / Direct Definition Block */}
        <header className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold tracking-wide uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-orange" />
              Platform Künyesi & Şeffaf Veriler
            </span>
            <time
              dateTime={GEO_LAST_UPDATED_ISO}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg"
            >
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              Son Güncelleme: {GEO_LAST_UPDATED_DISPLAY}
            </time>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            listco.work Nedir?
          </h1>

          {/* Exact First-Sentence Canonical Definition */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 border-l-4 border-brand-orange">
            <p className="text-base sm:text-lg leading-relaxed font-medium text-slate-100">
              listco.work, bireylerin ve hibrit çalışan şirketlerin tek bir abonelik (Listco Pass) ile Türkiye genelindeki anlaşmalı ortak çalışma alanlarına, toplantı odalarına ve hazır ofislere QR kod ile anında erişmesini sağlayan B2B/B2C coworking ağıdır.
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Bu sayfa; kullanıcılar, kurumsal satın alma ekipleri ve arama motorları için platformun güncel şube envanterini, erişim katmanlarını ve abonelik ücretlerini doğrulanabilir kaynaklarıyla birlikte özetler.
          </p>
        </header>

        {/* Verifiable Live Metrics Grid */}
        <section aria-labelledby="live-inventory-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 id="live-inventory-heading" className="font-display text-2xl font-extrabold text-slate-900">
                Doğrulanabilir Canlı Ağ Verileri
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Aşağıdaki sayılar platformun canlı şube kataloğundan dinamik olarak hesaplanır.
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500">
              Kaynak: listco.work canlı şube envanteri ({GEO_LAST_UPDATED_DISPLAY})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Aktif Şube Sayısı
                </span>
                <Building2 className="w-4 h-4 text-brand-orange" />
              </div>
              <p className="font-display text-3xl font-extrabold text-slate-900">
                {stats.totalBranches}
              </p>
              <p className="text-xs text-slate-500">
                Kaynak: listco.work canlı şube envanteri
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Anlaşmalı Ofis Markası
                </span>
                <Layers className="w-4 h-4 text-brand-orange" />
              </div>
              <p className="font-display text-3xl font-extrabold text-slate-900">
                {stats.brandCount}
              </p>
              <p className="text-xs text-slate-500">
                Kaynak: listco.work aktif marka kataloğu
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Kapsanan Şehir Sayısı
                </span>
                <MapPin className="w-4 h-4 text-brand-orange" />
              </div>
              <p className="font-display text-3xl font-extrabold text-slate-900">
                {stats.cityCount} İl
              </p>
              <p className="text-xs text-slate-500">
                Kaynak: listco.work bölgesel şube dağılımı
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Katman Dağılımı
                </span>
                <QrCode className="w-4 h-4 text-brand-orange" />
              </div>
              <p className="font-display text-sm font-extrabold text-slate-900 leading-snug pt-1">
                Standart: {stats.standartCount} · Plus: {stats.plusCount} · Pro: {stats.proCount}
              </p>
              <p className="text-xs text-slate-500">
                Kaynak: listco.work erişim katmanı sınıflandırması
              </p>
            </div>
          </div>

          {/* City Coverage Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-slate-900">
              Şehirlere Göre Aktif Şube Dağılımı
            </h3>
            <div className="flex flex-wrap gap-2">
              {stats.citiesSorted.map(([city, count]) => (
                <span
                  key={city}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
                >
                  <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                  {city}: <strong className="text-slate-900">{count} şube</strong>
                </span>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Kaynak: listco.work canlı veritabanı (aktif olarak listelenen tüm şubeler).
            </p>
          </div>
        </section>

        {/* Transparent Pricing Table */}
        <section aria-labelledby="pricing-table-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 id="pricing-table-heading" className="font-display text-2xl font-extrabold text-slate-900">
                Şeffaf Abonelik Katmanları ve Güncel Tarifeler
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Bireysel ve kurumsal karma ekip kullanımında geçerli güncel liste ücretleri.
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500">
              Kaynak: listco.work güncel paket tarifesi
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-slate-900 text-white text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-4 font-bold">Paket Adı</th>
                    <th className="py-3.5 px-4 font-bold">Aylık / Dönemlik Ücret</th>
                    <th className="py-3.5 px-4 font-bold">Yıllık Peşin (%15)</th>
                    <th className="py-3.5 px-4 font-bold">Kapsam & Erişim</th>
                    <th className="py-3.5 px-4 font-bold">Kimin İçin Uygun?</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {MOCK_PRICING_PLANS.map((plan) => (
                    <tr key={plan.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-4 font-bold text-slate-900 whitespace-nowrap">
                        <div>{plan.name}</div>
                        <span className="text-[11px] font-semibold text-brand-orange">
                          {plan.badge}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        ₺{plan.monthlyPrice.toLocaleString('tr-TR')} /{' '}
                        {plan.isWeekly ? '7 gün' : 'ay'}
                      </td>
                      <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                        {plan.annualMonthlyPrice
                          ? `₺${plan.annualMonthlyPrice.toLocaleString('tr-TR')} / ay`
                          : 'Tek seferlik (7 gün)'}
                      </td>
                      <td className="py-4 px-4 text-slate-700 leading-relaxed">
                        {plan.description}
                      </td>
                      <td className="py-4 px-4 text-slate-600 leading-relaxed">
                        {plan.targetAudience}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-slate-500" />
                Tüm bireysel ve kurumsal aboneliklerde resmi e-fatura düzenlenir; gayrimenkul depozitosu alınmaz.
              </span>
              <a
                href="/listco-pass-paketler"
                onClick={(e) => handleSpaNav(e, 'pricing')}
                className="font-bold text-brand-orange hover:underline inline-flex items-center gap-1"
              >
                Paketleri detaylı incele
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* How It Works & Corporate Summary */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              QR/PIN Turnike Erişimi Nasıl Çalışır?
            </h2>
            <ol className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>1. Paket Seçimi:</strong> İhtiyaca göre Standart, Plus, Pro veya Nomad Weekly Pass başlatılır.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>2. Şube Keşfi:</strong> Şehir, ilçe ve erişim katmanına göre müsait şube seçilir.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>3. Dinamik QR & PIN:</strong> Kişiye özel, tek kullanımlık QR kod ve 6 haneli PIN üretilir.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>4. Resepsiyon Doğrulaması:</strong> İş ortağı panelinden doğrulama yapılır ve oturum başlar.
                </span>
              </li>
            </ol>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Kurumsal İletişim ve Resmi Bilgiler
            </h2>
            <dl className="space-y-3 text-sm">
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-slate-100 pb-2 gap-1">
                <dt className="text-slate-500 font-medium">Platform Adı</dt>
                <dd className="text-slate-900 font-bold">listco.work</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-slate-100 pb-2 gap-1">
                <dt className="text-slate-500 font-medium">Hizmet Modeli</dt>
                <dd className="text-slate-900 font-semibold">B2B & B2C Çoklu Coworking Ağı</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-slate-100 pb-2 gap-1">
                <dt className="text-slate-500 font-medium">Hizmet Bölgesi</dt>
                <dd className="text-slate-900 font-semibold">Türkiye ({stats.cityCount} İl)</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between border-b border-slate-100 pb-2 gap-1">
                <dt className="text-slate-500 font-medium">Kurumsal E-posta</dt>
                <dd className="text-slate-900 font-semibold">
                  <a href="mailto:yonetim@listco.work" className="hover:text-brand-orange">
                    yonetim@listco.work
                  </a>
                </dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                <dt className="text-slate-500 font-medium">Destek Hattı</dt>
                <dd className="text-slate-900 font-semibold">
                  <a href="tel:+905348266570" className="hover:text-brand-orange">
                    0534 826 65 70
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* FAQ Section */}
        <section aria-labelledby="identity-faq-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-brand-orange" />
            <h2 id="identity-faq-heading" className="font-display text-2xl font-extrabold text-slate-900">
              Sıkça Sorulan Sorular
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {IDENTITY_FAQS.map((faq) => (
              <div
                key={faq.question}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2"
              >
                <h3 className="font-display text-base font-bold text-slate-900">
                  {faq.question}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Related GEO Guides */}
        <section aria-labelledby="identity-guides-heading" className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-brand-orange" />
              <h2 id="identity-guides-heading" className="font-display text-xl font-extrabold text-slate-900">
                Coworking & Hibrit Çalışma Rehberleri
              </h2>
            </div>
            <a
              href="/rehber"
              onClick={(e) => handleSpaNav(e, 'guides')}
              className="text-xs font-bold text-brand-orange hover:underline inline-flex items-center gap-1"
            >
              Tüm rehberleri gör
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {GEO_GUIDES.map((guide) => (
              <a
                key={guide.slug}
                href={`/rehber/${guide.slug}`}
                onClick={(e) => handleSpaNav(e, 'guide-detail', guide.slug)}
                className="group p-4 rounded-2xl border border-slate-200 hover:border-brand-orange/60 hover:bg-orange-50/30 transition-all flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-brand-orange">
                    {guide.category}
                  </span>
                  <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-brand-orange transition-colors leading-snug">
                    {guide.h1}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-slate-600 inline-flex items-center gap-1">
                  Rehberi incele
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* Bottom CTA Strip */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-extrabold">
              Canlı Şube Kataloğunu İnceleyin
            </h2>
            <p className="text-sm text-slate-300">
              {stats.cityCount} ilde {stats.totalBranches} şubenin tamamını ilçe, katman ve özelliklere göre filtreleyin.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="/kesfet"
              onClick={(e) => handleSpaNav(e, 'discovery')}
              className="px-5 py-2.5 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-bold text-sm transition-colors inline-flex items-center gap-2"
            >
              Mekanları Keşfet
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/kurumsal-b2b-ofis"
              onClick={(e) => handleSpaNav(e, 'checkout')}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm transition-colors"
            >
              Kurumsal Teklif Al
            </a>
          </div>
        </div>
      </article>
    </div>
  );
};
