import React, { useState } from 'react';
import { X } from 'lucide-react';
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
  const { navigateTo } = useApp();
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocKey>(null);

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
    <footer className="w-full bg-slate-50 border-t border-slate-200 text-slate-600 pt-6 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {/* Primary Compact Single-Row Footer Bar */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-4">
          <div className="text-[13px] text-slate-600 font-medium whitespace-nowrap">
            © 2026 listco.work • Tüm hakları saklıdır
          </div>

          <nav
            aria-label="Alt bilgi bağlantıları"
            className="flex flex-wrap justify-center items-center gap-x-5 gap-y-2 text-[12px] font-semibold text-slate-600"
          >
            <a
              href="/nasil-calisir"
              onClick={(e) => handleSpaLink(e, 'how-it-works')}
              className="hover:text-slate-950 hover:underline transition-colors whitespace-nowrap"
            >
              Nasıl Çalışır?
            </a>
            <a
              href="/listco-work-nedir"
              onClick={(e) => handleSpaLink(e, 'identity')}
              className="hover:text-slate-950 hover:underline transition-colors whitespace-nowrap"
            >
              Hakkımızda
            </a>
            <a
              href="/rehber"
              onClick={(e) => handleSpaLink(e, 'guides')}
              className="hover:text-slate-950 hover:underline transition-colors whitespace-nowrap"
            >
              Rehberler
            </a>
            <a
              href="/listco-pass-paketler"
              onClick={(e) => handleSpaLink(e, 'pricing')}
              className="hover:text-slate-950 hover:underline transition-colors whitespace-nowrap"
            >
              Listco Pass
            </a>
            <a
              href="/kurumsal-b2b-ofis"
              onClick={(e) => handleSpaLink(e, 'checkout')}
              className="hover:text-slate-950 hover:underline transition-colors whitespace-nowrap"
            >
              Kurumsal Çözümler
            </a>
            <a
              href="/mekanini-listele"
              onClick={(e) => handleSpaLink(e, 'onboarding')}
              className="hover:text-slate-950 hover:underline transition-colors whitespace-nowrap"
            >
              Mekanını Ekle
            </a>
            <a
              href="/is-ortakligi-portali"
              onClick={(e) => handleSpaLink(e, 'is-ortakligi-portali')}
              className="hover:text-slate-950 hover:underline transition-colors whitespace-nowrap"
            >
              İş Ortağı Portalı
            </a>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('kvkk')}
              className="hover:text-slate-950 hover:underline transition-colors whitespace-nowrap cursor-pointer"
            >
              Gizlilik
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('terms')}
              className="hover:text-slate-950 hover:underline transition-colors whitespace-nowrap cursor-pointer"
            >
              Kullanım Koşulları
            </button>
            <button
              type="button"
              onClick={() => setActiveLegalDoc('refund')}
              className="hover:text-slate-950 hover:underline transition-colors whitespace-nowrap cursor-pointer"
            >
              İptal &amp; İade
            </button>
          </nav>
        </div>

        {/* Quiet Secondary Crawlable GEO Guide & Contact Strip */}
        <div className="pt-3 border-t border-slate-200/80 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] text-slate-500">
          <div className="flex flex-wrap justify-center sm:justify-start items-center gap-x-3 gap-y-1.5">
            {GEO_GUIDES.map((guide, index) => (
              <React.Fragment key={guide.slug}>
                {index > 0 && <span aria-hidden="true" className="text-slate-300">·</span>}
                <a
                  href={`/rehber/${guide.slug}`}
                  onClick={(e) => handleSpaLink(e, 'guide-detail', guide.slug)}
                  className="hover:text-slate-900 hover:underline transition-colors"
                >
                  {guide.shortTitle}
                </a>
              </React.Fragment>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a href="mailto:yonetim@listco.work" className="hover:text-slate-900 transition-colors">
              yonetim@listco.work
            </a>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <a href="tel:+905348266570" className="hover:text-slate-900 transition-colors tabular-nums">
              0534 826 65 70
            </a>
          </div>
        </div>
      </div>

      {/* Legal Policy Modal */}
      {activeLegalDoc && (
        <div
          onClick={() => setActiveLegalDoc(null)}
          className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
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
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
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
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black transition-colors cursor-pointer"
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
