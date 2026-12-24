import React, { useState } from 'react';
import { Phone, Mail, X } from 'lucide-react';
import { useApp, ScreenName } from '../../context/AppContext';
import { GEO_GUIDES } from '../../data/geoGuidesData';

type LegalDocKey = 'kvkk' | 'terms' | 'refund' | null;

const LEGAL_CONTENT: Record<Exclude<LegalDocKey, null>, { title: string; body: string }> = {
  kvkk: {
    title: 'KVKK Aydınlatma Metni ve Gizlilik Politikası',
    body: 'listco.work platformu üzerinden paylaştığınız ad, soyad, kurumsal e-posta, telefon ve şirket bilgileri 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında yalnızca talep ettiğiniz üyelik, proforma fatura, ofis teklifi ve mekan iş ortaklığı süreçlerinin yürütülmesi amacıyla işlenir. Verileriniz üçüncü taraflarla izniniz olmadan paylaşılmaz. Talepleriniz için yonetim@listco.work adresinden bize ulaşabilirsiniz.'
  },
  terms: {
    title: 'Kullanıcı ve Hizmet Sözleşmesi',
    body: 'listco.work, Türkiye genelindeki anlaşmalı ortak çalışma alanları, toplantı odaları, hazır ofisler ve sanal ofis hizmetlerine erişim sağlayan bir B2B/B2C platformudur. Üyelik kapsamındaki geçiş hakları, şube çalışma saatleri ve rezervasyon politikaları ilgili paket ve kurumsal proforma sözleşmesinde belirtildiği şekilde uygulanır.'
  },
  refund: {
    title: 'İptal ve İade Koşulları',
    body: 'Bireysel ve kurumsal abonelik ön talepleri proforma onayı ve hizmet başlangıcı öncesinde herhangi bir kesinti olmaksızın iptal edilebilir. Aktif abonelik dönemlerine ilişkin değişiklik veya iptal talepleri için destek ekibimizle yonetim@listco.work üzerinden iletişime geçebilirsiniz.'
  }
};

export const Footer: React.FC = () => {
  const { navigateTo, setFilters, filters } = useApp();
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocKey>(null);

  const navigateToRegion = (city: string, query: string = '') => {
    setFilters({ ...filters, city, query });
    navigateTo('discovery');
  };

  const handleSpaLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    screen: ScreenName,
    param?: string
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      navigateTo(screen, param);
    }
  };

  return (
    <footer className="w-full bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-bold text-slate-900">
                <span className="text-brand-orange">L</span>
              </div>
              <span className="font-display text-2xl font-extrabold text-white tracking-tight">
                listco<span className="text-brand-orange">.work</span>
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Türkiye'nin esnek çalışma ve hibrit ofis ağı. Listco Pass ile tek üyelikle anlaşmalı coworking alanları, toplantı odaları ve hazır ofis seçeneklerine erişin.
            </p>
          </div>

          {/* Quick Platform Services */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  onClick={() => navigateTo('discovery')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  Mekanları Keşfet
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('pricing')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  Bireysel & Ekip Paketleri
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('checkout')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  Kurumsal Teklif
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('pass')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  Listco Pass QR Kartım
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('onboarding')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  Mekanını Listele
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('is-ortakligi-portali')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  İş Ortağı Portalı
                </button>
              </li>
            </ul>
          </div>

          {/* Lokasyonlar */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Popüler Bölgeler
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <button
                  onClick={() => navigateToRegion('İstanbul', 'Levent')}
                  className="hover:text-white transition-colors text-left"
                >
                  İstanbul · Levent & Maslak
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToRegion('İstanbul', 'Kadıköy')}
                  className="hover:text-white transition-colors text-left"
                >
                  İstanbul · Kadıköy & Ataşehir
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToRegion('Ankara', 'Çankaya')}
                  className="hover:text-white transition-colors text-left"
                >
                  Ankara · Çankaya & ODTÜ
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToRegion('İzmir', 'Alsancak')}
                  className="hover:text-white transition-colors text-left"
                >
                  İzmir · Alsancak & Bayraklı
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateToRegion('Bursa', 'Nilüfer')}
                  className="hover:text-white transition-colors text-left"
                >
                  Bursa · Nilüfer
                </button>
              </li>
            </ul>
          </div>

          {/* Rehberler & Hakkında */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Rehberler &amp; Hakkında
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <a
                  href="/listco-work-nedir"
                  onClick={(e) => handleSpaLink(e, 'identity')}
                  className="hover:text-white transition-colors block"
                >
                  listco.work Nedir?
                </a>
              </li>
              <li>
                <a
                  href="/rehber"
                  onClick={(e) => handleSpaLink(e, 'guides')}
                  className="hover:text-white transition-colors block"
                >
                  Tüm Coworking Rehberleri
                </a>
              </li>
              {GEO_GUIDES.map((guide) => (
                <li key={guide.slug}>
                  <a
                    href={`/rehber/${guide.slug}`}
                    onClick={(e) => handleSpaLink(e, 'guide-detail', guide.slug)}
                    className="hover:text-white transition-colors block text-xs leading-snug"
                  >
                    {guide.shortTitle}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* İletişim & Kurumsal */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Kurumsal & Destek
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <a
                  href="mailto:yonetim@listco.work"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 text-brand-orange shrink-0" />
                  <span>yonetim@listco.work</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+905348266570"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>0534 826 65 70</span>
                </a>
              </li>
              <li className="pt-2">
                <button
                  onClick={() => navigateTo('is-ortakligi-portali')}
                  className="text-brand-orange hover:underline font-medium text-xs block"
                >
                  İş Ortağı Portalı →
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} listco.work · Kurumsal İletişim: yonetim@listco.work</p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveLegalDoc('kvkk')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              KVKK & Gizlilik
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('terms')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Kullanıcı Sözleşmesi
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('refund')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              İptal ve İade Koşulları
            </button>
          </div>
        </div>
      </div>

      {/* Legal Policy Modal */}
      {activeLegalDoc && (
        <div
          onClick={() => setActiveLegalDoc(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-bold text-base text-slate-900">
                {LEGAL_CONTENT[activeLegalDoc].title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {LEGAL_CONTENT[activeLegalDoc].body}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black transition-colors"
              >
                Anladım
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
