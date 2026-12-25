import React, { useState } from 'react';
import {
  Building2,
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  CheckCircle2,
  Zap,
  UserCheck,
  TrendingUp,
  HelpCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { updateSEO } from '../utils/seo';
import {
  auth,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  googleProvider,
  resolveAuthenticatedAccessRole,
  formatFirebaseAuthError
} from '../services/firebase';
import { UserProfile } from '../types';
import { getCurrentMonthKey } from '../utils/tierUtils';

export const IsOrtakligiPortaliPage: React.FC = () => {
  const { navigateTo, showToast, setUser } = useApp();

  // Update SEO for /is-ortakligi-portali
  React.useEffect(() => {
    updateSEO({
      title: 'İş Ortağı & Şube Yönetim Portalı Girişi | listco.work',
      description:
        'Workinton, Kolektif House ve tüm işletme ortaklarımız için şube doluluk, turnike QR API ve gelir-gider yönetimi portalı.',
      canonicalPath: '/is-ortakligi-portali',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'İş Ortağı & Şube Yönetim Portalı',
        description: 'İş ortakları ve mekan sahipleri için şube yönetim ve ciro takip paneli.'
      }
    });
  }, []);

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const finalizeAuthorizedPartnerSession = async (fbUser: {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
  }) => {
    const resolved = await resolveAuthenticatedAccessRole(fbUser as any);

    if (resolved.role !== 'admin' && resolved.role !== 'partner') {
      await signOut(auth);
      showToast(
        '⚠️ Bu hesap için tanımlı İş Ortağı veya Yönetici yetkisi bulunmuyor. Yetkilendirme için Listco destek ekibiyle iletişime geçin.'
      );
      return;
    }

    const authorizedProfile: UserProfile = resolved.profile
      ? {
          ...resolved.profile,
          id: resolved.profile.id || fbUser.uid,
          uid: fbUser.uid,
          role: resolved.role,
          company: resolved.partnerAccount?.brandName || resolved.profile.company || 'İş Ortağı'
        }
      : {
          id: fbUser.uid,
          uid: fbUser.uid,
          name: resolved.partnerAccount?.name || fbUser.displayName || 'İş Ortağı Yöneticisi',
          email: fbUser.email || email.trim(),
          company: resolved.partnerAccount?.brandName || 'listco.work',
          role: resolved.role,
          membershipTier: 'pro',
          activePlan: 'pro',
          membershipStatus: 'active',
          subscriptionStatus: 'active',
          dailyPassRemaining: 999,
          monthlyDaysRemaining: 999,
          totalDailyQuota: 999,
          coffeeQuotaToday: 99,
          loungeRightsRemaining: 0,
          loungeUsedThisMonth: 0,
          loungeMonthKey: getCurrentMonthKey(),
          communityPoints: 5000,
          avatarUrl:
            fbUser.photoURL ||
            'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
        };

    setUser(authorizedProfile);

    if (resolved.role === 'admin') {
      showToast('👑 Super Admin doğrulaması başarılı. CRM paneline aktarılıyorsunuz...');
      navigateTo('admin-crm');
    } else {
      showToast(`🏢 ${authorizedProfile.company} iş ortağı paneline hoş geldiniz.`);
      navigateTo('partner');
    }
  };

  const handlePartnerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      showToast('⚠️ Lütfen iş e-posta adresinizi ve şifrenizi girin.');
      return;
    }
    setIsLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await finalizeAuthorizedPartnerSession(cred.user);
    } catch (err) {
      showToast(`⚠️ ${formatFirebaseAuthError(err)}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePartnerGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await finalizeAuthorizedPartnerSession(cred.user);
    } catch (err) {
      showToast(`⚠️ ${formatFirebaseAuthError(err)}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white pt-28 pb-20 px-4 sm:px-6 lg:px-8 flex flex-col justify-between">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-orange-500/15 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-[1000px] w-full mx-auto relative z-10 space-y-8">
        {/* Top Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-bold text-orange-400 border border-white/15">
            <Building2 className="w-3.5 h-3.5" />
            <span>listco.work İş Ortağı &amp; Şube Yönetim Portalı</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
            Boş Masalarınızı Gelire Dönüştürün, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-orange via-amber-400 to-orange-400">
              Operasyonunuzu Otomatize Edin
            </span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto">
            Türkiye genelindeki 250+ şube arasına katılın. Kurumsal Listco Pass aboneleri ve dijital göçebeler mekanınızı keşfetsin, turnike QR API ile sıfır yükle yönetin.
          </p>
        </div>

        {/* Minimalist Card / Modal Layout (Matching Screenshot 1 style) */}
        <div className="bg-white/95 backdrop-blur-2xl text-slate-900 rounded-3xl p-6 sm:p-10 shadow-2xl border border-white/30 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold text-brand-orange uppercase tracking-wider block">
                ORTAKLIK YÖNETİMİ
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                Şube Operasyonu &amp; Ciro Takibi
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                İş ortağı hesabınızla şubelerinizin doluluk oranını, anlık turnike QR geçişlerini, aylık hak edişlerinizi ve müşteri geri bildirimlerini tek ekrandan yönetin.
              </p>
            </div>

            <div className="space-y-3 pt-2 text-xs text-slate-700">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Anlık Turnike QR Doğrulama &amp; Ziyaretçi Logları</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Şeffaf Hak Ediş &amp; Otomatik Aylık Ödeme Raporu</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Rol Tabanlı Yetki Sınırlandırma (Finans / Yalnızca Check-in)</span>
              </div>
            </div>

            {!showLoginModal ? (
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowLoginModal(true)}
                  className="flex-1 py-4 px-6 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                >
                  <Lock className="w-4 h-4 text-brand-orange" />
                  <span>İş Ortağı Girişi Yap</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('onboarding')}
                  className="flex-1 py-4 px-6 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-display text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Yeni Mekan Başvurusu Yap</span>
                </button>
              </div>
            ) : (
              <div className="p-4 bg-slate-100 rounded-2xl border border-slate-200 animate-in fade-in duration-200">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display font-bold text-slate-900 text-sm">Kurumsal İş Ortağı Girişi</h3>
                  <button
                    type="button"
                    onClick={() => setShowLoginModal(false)}
                    className="text-slate-400 hover:text-slate-700 text-xs"
                  >
                    ✕ Kapat
                  </button>
                </div>
                <form onSubmit={handlePartnerLogin} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      İş E-Posta Adresi
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-brand-orange focus:outline-none bg-white text-slate-900"
                        placeholder="ornek@sirketiniz.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Şifre
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-brand-orange focus:outline-none bg-white text-slate-900"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 rounded-xl bg-slate-900 hover:bg-black disabled:opacity-50 text-white font-display text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <span>{isLoading ? 'Doğrulanıyor...' : 'Panele Bağlan & Şubeleri Gör'}</span>
                    <ArrowRight className="w-4 h-4 text-brand-orange" />
                  </button>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handlePartnerGoogleLogin}
                    className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-50 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Google Hesabı ile İş Ortağı Girişi</span>
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Right Preview Box */}
          <div className="md:col-span-6 bg-slate-900 text-white p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="font-mono text-xs text-orange-400 font-bold">Workinton &amp; Partner CRM</span>
              <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800 font-bold">
                🟢 API Aktif
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-300 font-medium">Toplam Aktif Şube</span>
                <span className="font-mono font-bold text-white">25+ Şube</span>
              </div>
              <div className="flex items-center justify-between text-xs p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-300 font-medium">Aylık Ortalama Hak Ediş</span>
                <span className="font-mono font-bold text-emerald-400">₺923.000</span>
              </div>
              <div className="flex items-center justify-between text-xs p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                <span className="text-slate-300 font-medium">Turnike QR Geçiş Süresi</span>
                <span className="font-mono font-bold text-brand-orange">3 Saniye</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 pt-2">
              * İş ortağı olarak kayıt olmak veya mevcut mekanınızı listwork ağına entegre etmek için yukarıdaki başvuru butonunu kullanabilirsiniz.
            </p>
          </div>
        </div>

        {/* FAQ & SEO Content Section */}
        <div className="pt-8 border-t border-slate-800 space-y-6 max-w-3xl mx-auto text-xs text-slate-300">
          <h2 className="font-display text-lg font-bold text-white text-center">
            Sıkça Sorulan Sorular &amp; İş Ortaklığı Bilgileri
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-1.5">
              <h3 className="font-bold text-white">Mekanımı listwork ağına nasıl eklerim?</h3>
              <p className="text-slate-400">“Yeni Mekan Başvurusu Yap” butonuna tıklayarak formumuzu doldurabilir, ekibimizin incelemesi sonrasında 24 saat içinde sisteme dahil olabilirsiniz.</p>
            </div>
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-1.5">
              <h3 className="font-bold text-white">Hak ediş ödemeleri ne zaman yapılır?</h3>
              <p className="text-slate-400">Her ayın ilk 5 iş günü içinde, o ayki gerçekleşen turnike check-in ve rezervasyon saatleri üzerinden hesaplanan hak edişiniz şirket hesabınıza havale edilir.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Return */}
      <div className="text-center pt-8 text-xs text-slate-500">
        <button onClick={() => navigateTo('home')} className="hover:text-white transition-colors">
          ← listco.work Ana Sayfasına Geri Dön
        </button>
      </div>
    </div>
  );
};
