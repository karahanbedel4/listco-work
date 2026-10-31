import React from 'react';
import { ShieldCheck, MapPin, QrCode, Phone, Mail, Building, Award } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { navigateTo } = useApp();

  return (
    <footer className="w-full bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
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
              Türkiye'nin yeni nesil ortak çalışma ve hibrit ofis ağı. Listco Pass ile tek abonelikle yüzlerce coworking alanı, otel lobisi ve toplantı odasına anında giriş yapın.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-xs font-medium text-emerald-400 border border-slate-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                BDDK & TCMB Uyumlu 3D Secure
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-xs font-medium text-brand-orange border border-slate-700">
                <QrCode className="w-3.5 h-3.5" />
                Turnike API Bağlantısı
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-xs font-medium text-emerald-400 border border-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Firebase: listcowork Bağlı
              </span>
            </div>
          </div>

          {/* Quick Platform Services */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Listco Pass Ekosistemi
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  onClick={() => navigateTo('discovery')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  Haritalı Arama & Keşif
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
                  Kurumsal B2B Ekip Satın Al
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('pass')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  Canlı Turnike & QR Pass
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('onboarding')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  Mekanini Listele (/mekanini-listele)
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('is-ortakligi-portali')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  İş Ortağı Portali (/is-ortakligi-portali)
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
                  onClick={() => navigateTo('discovery')}
                  className="hover:text-white transition-colors"
                >
                  İstanbul · Levent & Maslak
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('discovery')}
                  className="hover:text-white transition-colors"
                >
                  İstanbul · Kadıköy & Moda
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('discovery')}
                  className="hover:text-white transition-colors"
                >
                  Ankara · Çankaya & ODTÜ
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('discovery')}
                  className="hover:text-white transition-colors"
                >
                  İzmir · Alsancak & Konak
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('discovery')}
                  className="hover:text-white transition-colors"
                >
                  Bursa · Nilüfer
                </button>
              </li>
            </ul>
          </div>

          {/* İletişim & Kurumsal */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Kurumsal & Destek
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-orange" />
                <span>karahanbedel@gmail.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>0534 826 65 70</span>
              </li>
              <li className="pt-2">
                <button
                  onClick={() => navigateTo('partner')}
                  className="text-brand-orange hover:underline font-medium text-xs block"
                >
                  İş Ortaklığı Portal Girişi →
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} listco.work Platformu · Sorumlu Yönetici: Karahan Bedel (karahanbedel@gmail.com)</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400 cursor-pointer">KVKK & Gizlilik</span>
            <span className="hover:text-slate-400 cursor-pointer">Kullanıcı Sözleşmesi</span>
            <span className="hover:text-slate-400 cursor-pointer">İptal ve İade Koşulları</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
