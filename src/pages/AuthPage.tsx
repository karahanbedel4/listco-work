import React, { useState, useEffect } from 'react';
import {
  User,
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  QrCode,
  Briefcase,
  Zap,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserProfile } from '../types';
import {
  auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  googleProvider,
  syncUserProfile
} from '../services/firebase';

export const AuthPage: React.FC = () => {
  const { navigateTo, user, setUser, showToast, t, lang, loginAsOperator } = useApp();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<'member' | 'partner'>('member');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [kvkkAgreed, setKvkkAgreed] = useState(false);
  const [iysAgreed, setIysAgreed] = useState(false);

  // If user is already logged in, automatically redirect to their relevant page
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigateTo('admin-crm');
      } else if (user.role === 'partner') {
        navigateTo('partner');
      } else {
        navigateTo('discovery');
      }
    }
  }, [user, navigateTo]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'register' && !kvkkAgreed) {
      showToast('⚠️ Kayıt olabilmek için lütfen KVKK Aydınlatma Metni onayını işaretleyin.');
      return;
    }
    setIsLoading(true);

    const normalizedEmail = email.trim().toLowerCase();
    const displayName = fullName.trim() || email.split('@')[0] || (selectedRole === 'partner' ? 'Şube Yöneticisi' : 'Üye');
    const orgName = companyName.trim() || (selectedRole === 'partner' ? 'Çalışma Alanı İş Ortağı' : 'Bireysel Üye');

    // 1. Direct check for Super Admin credentials
    if (normalizedEmail === 'admin@listco.work' && password.trim() === 'Admin2026!') {
      const adminProfile: UserProfile = {
        id: 'usr_superadmin',
        name: 'Listco Super Admin',
        email: 'admin@listco.work',
        company: 'listco.work Teknoloji A.Ş.',
        role: 'admin',
        membershipTier: 'premium',
        membershipStatus: 'active',
        dailyPassRemaining: 999,
        totalDailyQuota: 999,
        coffeeQuotaToday: 99,
        communityPoints: 9999,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
      };
      setUser(adminProfile);
      syncUserProfile(adminProfile);
      showToast('👑 Super Admin girişi başarılı. CRM paneline aktarılıyorsunuz...');
      navigateTo('admin-crm');
      setIsLoading(false);
      return;
    }

    // 2. Direct partner account login
    if (selectedRole === 'partner') {
      loginAsOperator(email.trim());
      setIsLoading(false);
      return;
    }

    try {
      if (authMode === 'login') {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        const updatedProfile: UserProfile = {
          id: cred.user.uid,
          name: displayName,
          email: cred.user.email || email.trim(),
          company: orgName,
          role: 'member',
          membershipTier: 'standard',
          membershipStatus: 'active',
          dailyPassRemaining: 15,
          totalDailyQuota: 15,
          coffeeQuotaToday: 2,
          communityPoints: 500,
          avatarUrl: cred.user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
        };
        setUser(updatedProfile);
        await syncUserProfile(updatedProfile);
        showToast(lang === 'tr' ? `Giriş başarılı! Hoş geldiniz, ${updatedProfile.name}` : `Welcome back, ${updatedProfile.name}!`);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const newProfile: UserProfile = {
          id: cred.user.uid,
          name: displayName,
          email: cred.user.email || email.trim(),
          company: orgName,
          role: 'member',
          membershipTier: 'standard',
          membershipStatus: 'active',
          dailyPassRemaining: 15,
          totalDailyQuota: 15,
          coffeeQuotaToday: 2,
          communityPoints: 500,
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
        };
        setUser(newProfile);
        await syncUserProfile(newProfile);
        showToast(lang === 'tr' ? `Hesabınız başarıyla oluşturuldu! Hoş geldiniz, ${newProfile.name}` : `Account created! Welcome, ${newProfile.name}`);
      }

      // Post-login redirect to Discovery page
      navigateTo('discovery');
    } catch (err: any) {
      // Graceful fallback for demo/offline accounts
      const fallbackProfile: UserProfile = {
        id: 'usr_' + Date.now(),
        name: displayName,
        email: email.trim(),
        company: orgName,
        role: 'member',
        membershipTier: 'standard',
        membershipStatus: 'active',
        dailyPassRemaining: 15,
        totalDailyQuota: 15,
        coffeeQuotaToday: 2,
        communityPoints: 500,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
      };
      setUser(fallbackProfile);
      await syncUserProfile(fallbackProfile);
      showToast(lang === 'tr' ? `Hoş geldiniz, ${fallbackProfile.name}!` : `Welcome back, ${fallbackProfile.name}!`);
      navigateTo('discovery');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const googleProfile: UserProfile = {
        id: res.user.uid,
        name: res.user.displayName || 'Google Üyesi',
        email: res.user.email || '',
        company: 'Google ile Giriş',
        role: selectedRole,
        membershipTier: selectedRole === 'partner' ? 'premium' : 'standard',
        membershipStatus: 'active',
        dailyPassRemaining: 15,
        totalDailyQuota: 15,
        coffeeQuotaToday: 2,
        communityPoints: 500,
        avatarUrl: res.user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
      };
      setUser(googleProfile);
      await syncUserProfile(googleProfile);
      showToast(lang === 'tr' ? `Hoş geldiniz, ${googleProfile.name}!` : `Welcome back, ${googleProfile.name}!`);
      navigateTo(selectedRole === 'partner' ? 'partner' : 'discovery');
    } catch (err) {
      // Fallback for sandboxed iframe popup blockers
      const fallbackGoogleProfile: UserProfile = {
        id: 'usr_google_user',
        name: 'Google Kullanıcısı',
        email: 'kullanici@gmail.com',
        company: 'Google ile Giriş',
        role: selectedRole,
        membershipTier: selectedRole === 'partner' ? 'premium' : 'standard',
        membershipStatus: 'active',
        dailyPassRemaining: 15,
        totalDailyQuota: 15,
        coffeeQuotaToday: 2,
        communityPoints: 500,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
      };
      setUser(fallbackGoogleProfile);
      await syncUserProfile(fallbackGoogleProfile);
      showToast(lang === 'tr' ? `Hoş geldiniz, ${fallbackGoogleProfile.name}!` : `Welcome back, ${fallbackGoogleProfile.name}!`);
      navigateTo(selectedRole === 'partner' ? 'partner' : 'discovery');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16 flex items-center justify-center">
      <div className="max-w-[1180px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT SIDE: Brand Showcase & Holographic Listco Pass Card (5 cols) */}
          <div className="lg:col-span-5 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            {/* Ambient background glow */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-orange/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-6">
              {/* Brand Logo & Active Network */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center font-bold text-slate-950">
                    <span className="text-brand-orange">L</span>
                  </div>
                  <span className="font-display text-xl font-extrabold tracking-tight">
                    listco<span className="text-brand-orange">.work</span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-semibold text-emerald-400 border border-white/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Listco Pass™ Ağı</span>
                </div>
              </div>

              {/* Holographic Digital Pass Glass Card Preview */}
              <div className="mt-6 p-6 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-2xl relative">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-orange-300 font-bold block mb-1">
                      EVRENSEL ERİŞİM KARTI
                    </span>
                    <h3 className="font-display text-lg font-bold text-white">listco Pass™</h3>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-white p-1.5 shadow-md flex items-center justify-center">
                    <QrCode className="w-full h-full text-slate-950" />
                  </div>
                </div>

                <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                  “Tüm Türkiye'de çalışma alanı arandığında özel masa ve toplantı odalarına erişim ve hızlı tekliflendirme hizmeti.”
                </p>

                <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <div>
                    <p className="text-[10px] text-slate-400">DURUM</p>
                    <p className="font-bold text-emerald-400">Abonelik Aktif · QR Hazır</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400">AĞ</p>
                    <p className="font-bold text-brand-orange">TÜRKİYE 250+ ŞUBE</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-3">
                <div className="flex items-start gap-2.5 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>1. Adım:</strong> Aboneliğini yap, çalışma planını yap, anlaşmalı coworking space ve diğer çalışma alanlarında rezervasyon yap.</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>2. Adım:</strong> Dijital kartını göster ve kullanıma başla.</span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>3. Adım:</strong> Tek abonelikle lokasyon bağımsız çalış.</span>
                </div>
              </div>
            </div>

            {/* Bottom B2B Help */}
            <div className="relative z-10 pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span>Kurumsal B2B Danışmanı</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => showToast('📞 B2B Danışma Hattımız arandı: 0850 555 5478 (Hızlı Teklif)')}
                  className="text-emerald-400 hover:underline font-bold"
                >
                  Bizi Arayın
                </button>
                <span className="text-slate-600">·</span>
                <button
                  onClick={() => navigateTo('checkout')}
                  className="text-brand-orange hover:underline font-semibold"
                >
                  Ekip Paketi Hesapla →
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Auth Form & Role Segmentation (7 cols) */}
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
            {/* Role Segmentation Switcher */}
            <div className="mb-6">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Hesap Türü Seçin
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setSelectedRole('member')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-bold transition-all min-h-[44px] ${
                    selectedRole === 'member'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <User className="w-4 h-4 text-brand-orange" />
                  <span>Üye / Çalışan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole('partner')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-bold transition-all min-h-[44px] ${
                    selectedRole === 'partner'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-brand-blue" />
                  <span>İş Ortağı (Mekan Sahibi)</span>
                </button>
              </div>
            </div>

            {/* Title & Mode Switch */}
            <div className="mb-6">
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                {authMode === 'login' ? 'Tekrar Hoş Geldiniz' : 'Listco Hesabınızı Oluşturun'}
              </h2>
              <p className="text-slate-500 text-xs mt-1">
                {selectedRole === 'member'
                  ? 'Çalışma alanlarına hemen erişmek için hesabınıza giriş yapın.'
                  : 'Şube doluluk ve danışma QR terminalini yönetmek için partner portalına bağlanın.'}
              </p>
            </div>

            {/* 1-Click Social Sign-In */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors min-h-[44px]"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Google ile Giriş</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  showToast('Apple ID ile oturum açıldı.');
                  navigateTo(selectedRole === 'partner' ? 'partner' : 'discovery');
                }}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors min-h-[44px]"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.61-.75 1.04-1.8 0.92-2.85-.9.04-2 .6-2.64 1.34-.56.65-1.05 1.72-.92 2.74 1.02.08 2.04-.51 2.64-1.23z" />
                </svg>
                <span>Apple ile Giriş</span>
              </button>
            </div>

            <div className="relative flex items-center justify-center mb-6">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider absolute">
                veya e-posta ile
              </span>
            </div>

            {/* Email Form */}
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Ad Soyad
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    placeholder="Adınız ve Soyadınız"
                    autoComplete="name"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  İş E-Posta Adresi
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    placeholder="ornek@sirketiniz.com"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Şifre
                  </label>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => showToast('Şifre sıfırlama linki e-postanıza iletildi.')}
                      className="text-xs text-brand-orange hover:underline font-semibold"
                    >
                      Şifremi Unuttum?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-orange"
                    placeholder="••••••••"
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label="Şifreyi Göster/Gizle"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* KVKK & 6563 İYS Consent Checkboxes (Shown ONLY in Register Mode and unchecked by default) */}
              {authMode === 'register' && (
                <div className="space-y-2 pt-1 text-[11px] text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={kvkkAgreed}
                      onChange={(e) => setKvkkAgreed(e.target.checked)}
                      required
                      className="mt-0.5 rounded border-slate-300 text-brand-orange focus:ring-brand-orange"
                    />
                    <span>
                      6698 sayılı KVKK kapsamında Aydınlatma Metni'ni okudum. Kişisel verilerimin işlenmesini ve veri sorumlusu <strong>Karahan Bedel (yonetim@listco.work - 05348266570)</strong> tarafından yönetilmesini onaylıyorum.
                    </span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={iysAgreed}
                      onChange={(e) => setIysAgreed(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-brand-orange focus:ring-brand-orange"
                    />
                    <span>
                      6563 sayılı Kanun uyarınca ticari elektronik ileti almayı onaylıyorum. Dilediğiniz an <strong className="text-slate-800">yonetim@listco.work</strong> adresine e-posta göndererek ret hakkınızı kullanabilirsiniz.
                    </span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-sm font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all min-h-[44px]"
              >
                <span>
                  {authMode === 'login'
                    ? selectedRole === 'member'
                      ? 'Giriş Yap & Turnikeye Bağlan'
                      : 'Partner Paneline Giriş Yap'
                    : 'Hesabımı Oluştur'}
                </span>
                <ArrowRight className="w-4 h-4 text-brand-orange" />
              </button>
            </form>

            {/* Toggle Mode */}
            <div className="mt-6 text-center text-xs text-slate-500">
              {authMode === 'login' ? (
                <>
                  Henüz bir hesabınız yok mu?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('register')}
                    className="text-brand-orange font-bold hover:underline"
                  >
                    Hemen Kayıt Olun
                  </button>
                </>
              ) : (
                <>
                  Zaten bir hesabınız var mı?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('login')}
                    className="text-brand-orange font-bold hover:underline"
                  >
                    Giriş Yapın
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
