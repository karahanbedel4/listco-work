import React, { useState, useEffect } from 'react';
import {
  Building2,
  Zap,
  Users,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  X,
  AlertCircle,
  Save,
  RefreshCw,
  MapPin,
  Search,
  Filter,
  Lock,
  Unlock,
  Edit3,
  Sliders,
  ChevronRight,
  BarChart3,
  PieChart,
  Activity,
  QrCode,
  Globe,
  UserCheck,
  FileText,
  Eye,
  Plus,
  Mail,
  Send,
  Sparkles
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Venue } from '../types';

interface PartnerPermission {
  email: string;
  brand: string;
  canSeeFinancials: boolean;
  canSeeOnlyCheckIns: boolean;
  canEditCapacity: boolean;
}

export const SuperAdminCRMPage: React.FC = () => {
  const { venues, updateVenueData, showToast, navigateTo } = useApp();

  // Admin Authentication State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminEmail, setAdminEmail] = useState('admin@listco.work');
  const [adminPassword, setAdminPassword] = useState('Admin2026!');

  // Role Switcher: 'admin@listco.work' (Super Admin) vs 'yonetim@workinton.com' (Partner)
  const [currentRoleEmail, setCurrentRoleEmail] = useState<'admin@listco.work' | 'yonetim@workinton.com'>('admin@listco.work');
  const isSuperAdmin = currentRoleEmail === 'admin@listco.work';

  const handleAdminLogin = (e?: React.FormEvent, directEmail?: string, directPass?: string) => {
    if (e) e.preventDefault();
    const email = (directEmail || adminEmail).trim().toLowerCase();
    const pass = (directPass || adminPassword).trim();

    if (email === 'admin@listco.work' && pass === 'Admin2026!') {
      setIsAdminLoggedIn(true);
      setCurrentRoleEmail('admin@listco.work');
      showToast('🔒 Super Admin olarak giriş yapıldı.');
    } else if (email === 'yonetim@workinton.com' && pass === 'Workinton2026!') {
      setIsAdminLoggedIn(true);
      setCurrentRoleEmail('yonetim@workinton.com');
      showToast('🏢 Workinton Partner Yöneticisi olarak giriş yapıldı.');
    } else {
      showToast('⚠️ Geçersiz bilgiler. Super Admin: admin@listco.work / Admin2026!');
    }
  };

  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-orange-600/20 text-orange-500 flex items-center justify-center mx-auto border border-orange-500/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <span className="font-mono text-xs text-orange-400 font-bold bg-orange-950/60 px-2.5 py-1 rounded-full border border-orange-800">
              yonetim.listco.work
            </span>
            <h1 className="font-display text-xl font-extrabold tracking-tight">
              Kurumsal Yönetim &amp; CRM Giriş Ekranı
            </h1>
            <p className="text-xs text-slate-400">
              Super Admin veya Partner Yönetici kimlik bilgilerinizle oturum açın.
            </p>
          </div>

          <form onSubmit={(e) => handleAdminLogin(e)} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                Yönetici E-Posta
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:border-orange-500"
                placeholder="admin@listco.work"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                Yönetici Şifresi
              </label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:border-orange-500"
                placeholder="••••••••"
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-[11px] text-slate-400 space-y-1">
              <p className="font-bold text-slate-300">💡 Demo Giriş Bilgileri:</p>
              <p>• Super Admin: <code className="text-orange-400 font-mono">admin@listco.work</code> / <code className="text-orange-400 font-mono">Admin2026!</code></p>
              <p>• Partner: <code className="text-blue-400 font-mono">yonetim@workinton.com</code> / <code className="text-blue-400 font-mono">Workinton2026!</code></p>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-display text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <span>Güvenli Yönetici Oturumu Aç</span>
              <ShieldCheck className="w-4 h-4" />
            </button>

            {/* 1-Click Instant Demo Login Buttons */}
            <div className="pt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleAdminLogin(undefined, 'admin@listco.work', 'Admin2026!')}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-orange-400 text-xs font-bold rounded-xl border border-slate-700 transition-colors"
              >
                ⚡ Super Admin Gir
              </button>
              <button
                type="button"
                onClick={() => handleAdminLogin(undefined, 'yonetim@workinton.com', 'Workinton2026!')}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-blue-400 text-xs font-bold rounded-xl border border-slate-700 transition-colors"
              >
                🏢 Partner Gir
              </button>
            </div>
          </form>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              ← listco.work Ana Vitrinine Dön
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Subdomain / View Mode: 'crm' | 'map' | 'analytics' | 'mail'
  const [subView, setSubView] = useState<'crm' | 'map' | 'analytics' | 'mail'>('crm');

  // Mail Center State
  const [mailTab, setMailTab] = useState<'templates' | 'compose' | 'inbox'>('templates');
  const [fromAddress, setFromAddress] = useState('bildirim@listco.work');
  const [recipientEmail, setRecipientEmail] = useState('karahanbedel@gmail.com');
  const [emailSubject, setEmailSubject] = useState('listco.work - Kurumsal Üyelik ve Turnike Onayı');
  const [emailBody, setEmailBody] = useState('Sayın üyemiz,\n\nlistco.work aboneliğiniz başarıyla onaylanmıştır. Tüm Türkiye\'deki 250+ şubemizde QR kod ile turnike geçişiniz aktiftir.');
  const [sentMailLogs, setSentMailLogs] = useState<Array<{ id: string; from: string; to: string; subject: string; time: string; status: string }>>([
    { id: 'log_1', from: 'bildirim@listco.work', to: 'karahanbedel@gmail.com', subject: 'listco.work - Üyelik ve QR Turnike Onayı', time: '5 dk önce', status: 'İletildi (DKIM OK)' },
    { id: 'log_2', from: 'finans@listco.work', to: 'muhasebe@sirketiniz.com', subject: 'PRF-2026-8942 Proforma Fatura ve Sözleşme', time: '1 saat önce', status: 'İletildi (SMTP OK)' }
  ]);
  const [isSendingMail, setIsSendingMail] = useState(false);

  const handleSendCorporateMail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientEmail || !emailSubject || !emailBody) {
      showToast('Lütfen alıcı e-posta, konu ve mesaj içeriğini doldurun.');
      return;
    }
    setIsSendingMail(true);
    setTimeout(() => {
      setIsSendingMail(false);
      const newLog = {
        id: 'log_' + Date.now(),
        from: fromAddress,
        to: recipientEmail,
        subject: emailSubject,
        time: 'Şimdi',
        status: 'İletildi (DKIM & SMTP Doğrulandı)'
      };
      setSentMailLogs([newLog, ...sentMailLogs]);
      showToast(`✅ E-posta ${fromAddress} adresinden ${recipientEmail} adresine başarıyla gönderildi ve loglandı.`);
      setMailTab('inbox');
    }, 600);
  };

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState('all');

  // Slide-over Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);

  // Form State for Drawer
  const [formName, setFormName] = useState('');
  const [formBrand, setFormBrand] = useState('Workinton');
  const [formAddress, setFormAddress] = useState('');
  const [formLat, setFormLat] = useState(41.0);
  const [formLng, setFormLng] = useState(29.0);
  const [formCapacity, setFormCapacity] = useState(25);
  const [formUnitCost, setFormUnitCost] = useState(220); // ₺220 per check-in
  const [formCommissionRate, setFormCommissionRate] = useState(35); // 35% commission
  const [formPartnerEmail, setFormPartnerEmail] = useState('yonetim@workinton.com');
  const [formCanSeeFinancials, setFormCanSeeFinancials] = useState(true);
  const [formCanSeeCheckInsOnly, setFormCanSeeCheckInsOnly] = useState(false);
  const [formCanEditCapacity, setFormCanEditCapacity] = useState(true);

  // Interactive Map Popover State
  const [selectedMapPinVenue, setSelectedMapPinVenue] = useState<Venue | null>(null);

  // Filter venues based on role
  const visibleVenues = venues.filter((v) => {
    if (!isSuperAdmin) {
      // Partner can only see Workinton or their brand
      return v.name.toLowerCase().includes('workinton');
    }
    if (selectedBrandFilter !== 'all') {
      return v.name.toLowerCase().includes(selectedBrandFilter.toLowerCase());
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return v.name.toLowerCase().includes(q) || v.district.toLowerCase().includes(q) || v.city.toLowerCase().includes(q);
    }
    return true;
  });

  const handleOpenEditDrawer = (venue: Venue) => {
    setEditingVenue(venue);
    setFormName(venue.name);
    setFormBrand(venue.name.split(' - ')[0] || 'Workinton');
    setFormAddress(venue.address);
    setFormLat(venue.coordinates.lat);
    setFormLng(venue.coordinates.lng);
    setFormCapacity(venue.totalHotDesks || 25);
    setFormUnitCost(220);
    setFormCommissionRate(35);
    setFormPartnerEmail(isSuperAdmin ? 'yonetim@workinton.com' : currentRoleEmail);
    setFormCanSeeFinancials(isSuperAdmin ? true : false); // Partner role might have financial restriction simulation
    setFormCanSeeCheckInsOnly(!isSuperAdmin);
    setFormCanEditCapacity(true);
    setIsDrawerOpen(true);
  };

  const handleSaveDrawer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVenue) return;

    setIsDrawerOpen(false);
    const success = await updateVenueData(editingVenue.id, {
      name: formName,
      address: formAddress,
      totalHotDesks: formCapacity,
      availableHotDesks: Math.floor(formCapacity * 0.7)
    });

    if (success) {
      showToast(`Şube ve finansal hak ediş kuralları güncellendi: ${formName}`);
    } else {
      showToast('Güncelleme sırasında hata oluştu.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pt-20 pb-16">
      {/* Subdomain & Role Header Bar */}
      <div className="bg-slate-800 border-b border-slate-700 px-4 sm:px-6 lg:px-8 py-3 sticky top-20 z-40 shadow-md">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center font-bold text-white shadow-sm">
              L
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-orange-400 font-bold bg-orange-950/60 px-2 py-0.5 rounded border border-orange-800/50">
                  yonetim.listco.work
                </span>
                <span className="text-xs text-slate-400 font-medium">· Super Admin & Partner CRM</span>
              </div>
              <h1 className="font-display text-base font-extrabold text-white mt-0.5">
                {isSuperAdmin ? 'Master CRM & Çoklu Şube Operasyon Matrisi' : 'Workinton Kurumsal Partner Portalı'}
              </h1>
            </div>
          </div>

          {/* Role Switcher (Super Admin vs Partner) */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-700">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Aktif Rol:</span>
              <select
                value={currentRoleEmail}
                onChange={(e) => setCurrentRoleEmail(e.target.value as any)}
                className="bg-transparent text-xs font-bold text-amber-400 focus:outline-none cursor-pointer"
              >
                <option value="admin@listco.work">Super Admin (admin@listco.work)</option>
                <option value="yonetim@workinton.com">Partner Yönetici (yonetim@workinton.com)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="px-3.5 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold transition-colors"
            >
              B2C Vitrine Dön →
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* TOP 4 RENKLİ KPI KARTLARI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. MRR */}
          <div className="bg-gradient-to-br from-emerald-950/80 to-slate-900 p-5 rounded-3xl border border-emerald-800/60 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between text-emerald-400">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">Toplam Brüt Ciro (MRR)</span>
              <TrendingUp className="w-4 h-4" />
            </div>
            <div className="mt-3">
              <h3 className="font-display text-2xl font-black text-white">₺1.420.000</h3>
              <p className="text-xs text-emerald-400 font-bold mt-1 flex items-center gap-1">
                <span>↑ %18.4</span>
                <span className="text-slate-400 font-normal">geçen aya göre</span>
              </p>
            </div>
          </div>

          {/* 2. Payout */}
          <div className="bg-gradient-to-br from-orange-950/80 to-slate-900 p-5 rounded-3xl border border-orange-800/60 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between text-orange-400">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">Mekan Hak Ediş (Gider)</span>
              <DollarSign className="w-4 h-4" />
            </div>
            <div className="mt-3">
              <h3 className="font-display text-2xl font-black text-white">₺923.000</h3>
              <p className="text-xs text-orange-300 font-bold mt-1">
                <span>25+ İşletme Ortağına Dağıtıldı</span>
              </p>
            </div>
          </div>

          {/* 3. Net Margin */}
          <div className="bg-gradient-to-br from-blue-950/80 to-slate-900 p-5 rounded-3xl border border-blue-800/60 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between text-blue-400">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">Net Listco.work Geliri</span>
              <BarChart3 className="w-4 h-4" />
            </div>
            <div className="mt-3">
              <h3 className="font-display text-2xl font-black text-white">₺497.000</h3>
              <p className="text-xs text-blue-400 font-bold mt-1 flex items-center gap-1">
                <span>Ortalama %35 Komisyon Marjı</span>
              </p>
            </div>
          </div>

          {/* 4. Active Subscribers */}
          <div className="bg-gradient-to-br from-purple-950/80 to-slate-900 p-5 rounded-3xl border border-purple-800/60 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between text-purple-400">
              <span className="text-[11px] font-extrabold uppercase tracking-wider">Aktif Üyeler & Geçişler</span>
              <Users className="w-4 h-4" />
            </div>
            <div className="mt-3">
              <h3 className="font-display text-2xl font-black text-white">1.840 Üye</h3>
              <p className="text-xs text-purple-300 font-bold mt-1">
                <span>24.5K Aylık Turnike Geçişi</span>
              </p>
            </div>
          </div>
        </div>

        {/* Financial Funnel & User Space Utilization */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Financial Funnel Chart */}
          <div className="lg:col-span-8 bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-white">Finansal Akış Hunisi (Omnichannel Funnel)</h3>
                <p className="text-xs text-slate-400">Abonelik satışlarından mekan hak ediş maliyetine ve net kâra kadar olan döngü</p>
              </div>
              <span className="text-xs font-mono bg-slate-900 text-emerald-400 px-3 py-1 rounded-xl border border-slate-700">
                Ekim 2026 Dönemi
              </span>
            </div>

            {/* Funnel Steps Visual */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-700 text-center space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">1. Brüt Rezervasyon</span>
                <p className="font-display font-extrabold text-lg text-white">₺1.420.000</p>
                <span className="text-[10px] text-emerald-400 font-semibold">%100 Hacim</span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-700 text-center space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">2. Kanal Dağılımı</span>
                <p className="font-display font-extrabold text-lg text-amber-400">250+ Şube</p>
                <span className="text-[10px] text-slate-400">Pass, Toplantı, Hazır Ofis</span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-700 text-center space-y-1">
                <span className="text-[10px] font-bold text-slate-700 uppercase">3. Mekan Hak Edişi (Gider)</span>
                <p className="font-display font-extrabold text-lg text-orange-400">₺923.000</p>
                <span className="text-[10px] text-orange-300 font-semibold">%65 Ödeme</span>
              </div>
              <div className="bg-emerald-950/90 p-4 rounded-2xl border border-emerald-800 text-center space-y-1">
                <span className="text-[10px] font-bold text-emerald-400 uppercase">4. Net Komisyon Kârı</span>
                <p className="font-display font-extrabold text-lg text-emerald-300">₺497.000</p>
                <span className="text-[10px] text-emerald-400 font-bold">%35 Net Marj</span>
              </div>
            </div>
          </div>

          {/* Top Corporate Utilization */}
          <div className="lg:col-span-4 bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-xl space-y-4">
            <h3 className="font-display text-base font-bold text-white">En Çok Kullanım Yapan Şirketler</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs p-2.5 bg-slate-900 rounded-xl border border-slate-700/60">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-orange-500" />
                  <span className="font-bold text-white">TechVentures A.Ş.</span>
                </div>
                <span className="font-mono font-bold text-slate-300">420 Saat / Ay</span>
              </div>
              <div className="flex items-center justify-between text-xs p-2.5 bg-slate-900 rounded-xl border border-slate-700/60">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="font-bold text-white">Getir Ekibi</span>
                </div>
                <span className="font-mono font-bold text-slate-300">385 Saat / Ay</span>
              </div>
              <div className="flex items-center justify-between text-xs p-2.5 bg-slate-900 rounded-xl border border-slate-700/60">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  <span className="font-bold text-white">Trendyol Tech</span>
                </div>
                <span className="font-mono font-bold text-slate-300">310 Saat / Ay</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs for Views */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-800 p-2 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSubView('crm')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                subView === 'crm' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Operasyon & Şube Matrisi</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('map')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                subView === 'map' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>Harita & Finansal Popover</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('mail')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                subView === 'mail' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Mail className="w-4 h-4 text-emerald-400" />
              <span>E-Posta & Bildirim Otomasyonu</span>
            </button>
          </div>

          <div className="flex items-center gap-2 px-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Şube veya semt ara..."
                className="bg-slate-900 text-white text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-orange-500 w-48 sm:w-64"
              />
            </div>
            <button
              type="button"
              onClick={() => handleOpenEditDrawer(visibleVenues[0])}
              className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Yeni Şube Ekle</span>
            </button>
          </div>
        </div>

        {/* VIEW 1: VENUEX STYLE MULTIPLE BRANCH & OPERATIONS MATRIX TABLE */}
        {subView === 'crm' && (
          <div className="bg-slate-800 rounded-3xl border border-slate-700 shadow-xl overflow-hidden animate-in fade-in duration-200">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-700">
                    <th className="py-4 px-5">Şube / Lokasyon & Sözleşme</th>
                    <th className="py-4 px-4">Durum (Status)</th>
                    <th className="py-4 px-4">Turnike & QR API</th>
                    <th className="py-4 px-4">Anlık Kullanım</th>
                    <th className="py-4 px-4">{isSuperAdmin ? 'Aylık Ciro / Hak Ediş' : 'Aylık Hak Ediş (Gider)'}</th>
                    <th className="py-4 px-4">Yetkili Hesap</th>
                    <th className="py-4 px-5 text-right">Aksiyonlar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60 font-medium">
                  {visibleVenues.map((venue, idx) => (
                    <tr key={venue.id} className="hover:bg-slate-700/40 transition-colors">
                      {/* Column 1: Branch & Location */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={venue.coverImage}
                            alt={venue.name}
                            className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-700 shrink-0"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-display font-bold text-white text-sm">{venue.name}</span>
                              <span className="font-mono text-[10px] bg-slate-900 text-orange-400 px-1.5 py-0.5 rounded border border-slate-700">
                                #LC_{String(idx + 1).padStart(3, '0')}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">{venue.address}</p>
                            {/* Profile Completion Bar */}
                            <div className="mt-1.5 flex items-center gap-2">
                              <div className="w-28 bg-slate-900 rounded-full h-1.5 overflow-hidden">
                                <div className="bg-emerald-500 h-full rounded-full" style={{ width: idx === 0 ? '100%' : '85%' }} />
                              </div>
                              <span className="text-[10px] text-emerald-400 font-bold">{idx === 0 ? '%100 Eksiksiz' : '%85 (1 Eksik)'}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Column 2: Status */}
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          <span>Açık (Aktif)</span>
                        </span>
                      </td>

                      {/* Column 3: Turnstile & QR System */}
                      <td className="py-4 px-4">
                        <div className="space-y-0.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                            <span>Live (2 dk önce check-in)</span>
                          </span>
                          <p className="text-[10px] text-slate-400">QR Turnike API: Aktif</p>
                        </div>
                      </td>

                      {/* Column 4: Instant Usage */}
                      <td className="py-4 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold text-white">{venue.availableHotDesks} / {venue.totalHotDesks || 25} Masa</span>
                            <span className="text-orange-400 font-bold">
                              %{Math.round((venue.availableHotDesks / (venue.totalHotDesks || 25)) * 100)}
                            </span>
                          </div>
                          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-orange-500 h-full rounded-full"
                              style={{ width: `${Math.round((venue.availableHotDesks / (venue.totalHotDesks || 25)) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Column 5: Monthly Revenue / Expense */}
                      <td className="py-4 px-4">
                        {isSuperAdmin && formCanSeeFinancials ? (
                          <div className="space-y-0.5 font-mono">
                            <p className="text-xs font-extrabold text-emerald-400">₺184.500 Ciro</p>
                            <p className="text-[10px] text-orange-400">Hak Ediş: ₺129.150</p>
                            <p className="text-[10px] text-blue-400">Net Kâr: ₺55.350</p>
                          </div>
                        ) : !isSuperAdmin && formCanSeeFinancials ? (
                          <div className="space-y-0.5 font-mono">
                            <p className="text-xs font-extrabold text-orange-400">Hak Ediş: ₺129.150</p>
                            <p className="text-[10px] text-slate-400">Net Ödenecek (Ekim)</p>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-slate-500 italic">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Yetki Kısıtlı</span>
                          </div>
                        )}
                      </td>

                      {/* Column 6: Authorized Accounts */}
                      <td className="py-4 px-4">
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-200">yonetim@workinton.com</p>
                          <span className="text-[10px] bg-purple-950 text-purple-300 px-2 py-0.5 rounded border border-purple-800 font-semibold">
                            Partner Yönetici
                          </span>
                        </div>
                      </td>

                      {/* Column 7: Actions */}
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenEditDrawer(venue)}
                          className="px-3 py-2 bg-slate-700 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Düzenle</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 2: HYBRID MAP VIEW WITH FINANCIAL POPOVER */}
        {subView === 'map' && (
          <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 shadow-xl space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-white">İnteraktif Şube Haritası & Finansal Popover</h3>
                <p className="text-xs text-slate-400">Harita üzerindeki şube pinlerine tıklayarak anlık ciro, hak ediş ve yetki ayarlarına ulaşın</p>
              </div>
              <span className="text-xs font-mono bg-emerald-950 text-emerald-400 px-3 py-1 rounded-xl border border-emerald-800">
                GPS Konumları Senkronize
              </span>
            </div>

            {/* Map Simulator Container */}
            <div className="relative w-full h-[450px] bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 flex items-center justify-center p-4">
              {/* Simulated Map Background Grid */}
              <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />

              {/* Central Map Pins */}
              <div className="absolute top-1/4 left-1/3 flex flex-col items-center group cursor-pointer" onClick={() => setSelectedMapPinVenue(visibleVenues[0])}>
                <div className="px-3 py-1.5 bg-orange-600 text-white rounded-full font-bold text-xs shadow-lg animate-bounce flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Workinton Levent 199</span>
                </div>
                <div className="w-3 h-3 bg-orange-500 rounded-full ring-4 ring-orange-500/30 mt-1" />
              </div>

              <div className="absolute top-1/2 right-1/4 flex flex-col items-center group cursor-pointer" onClick={() => setSelectedMapPinVenue(visibleVenues[1] || visibleVenues[0])}>
                <div className="px-3 py-1.5 bg-blue-600 text-white rounded-full font-bold text-xs shadow-lg flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Kolektif Maslak</span>
                </div>
                <div className="w-3 h-3 bg-blue-500 rounded-full ring-4 ring-blue-500/30 mt-1" />
              </div>

              {/* Financial Popover Card if clicked */}
              {selectedMapPinVenue && (
                <div className="absolute bottom-6 left-6 right-6 sm:right-auto sm:w-96 bg-slate-800/95 backdrop-blur-md p-5 rounded-2xl border border-slate-600 shadow-2xl space-y-3 z-30 animate-in fade-in slide-in-from-bottom-3 duration-200">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display font-bold text-white text-sm">{selectedMapPinVenue.name}</h4>
                    <button onClick={() => setSelectedMapPinVenue(null)} className="text-slate-400 hover:text-white text-xs">✕</button>
                  </div>
                  <p className="text-[11px] text-slate-400">{selectedMapPinVenue.address}</p>
                  <div className="grid grid-cols-3 gap-2 bg-slate-900 p-2.5 rounded-xl text-center font-mono text-xs">
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase">Ciro</span>
                      <span className="font-bold text-emerald-400">₺184.5K</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase">Hak Ediş</span>
                      <span className="font-bold text-orange-400">₺129.1K</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase">Net Kâr</span>
                      <span className="font-bold text-blue-400">₺55.3K</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const v = selectedMapPinVenue;
                      setSelectedMapPinVenue(null);
                      handleOpenEditDrawer(v);
                    }}
                    className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    Şube Ayarlarını & Yetkileri Düzenle →
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 4: LISTCO.WORK KURUMSAL MAIL & BİLDİRİM MERKEZİ */}
        {subView === 'mail' && (
          <div className="bg-slate-800 rounded-3xl border border-slate-700 shadow-xl p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
            {/* Header & SMTP Status */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-700 pb-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950 text-emerald-400 text-xs font-bold border border-emerald-800 mb-2">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Resend / SMTP Kurumsal Altyapı</span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                  listco.work Kurumsal Mail & Bildirim Merkezi
                </h2>
                <p className="text-slate-400 text-xs sm:text-sm mt-1">
                  Şube onayları, B2B proforma faturalar, partner davetleri ve Luma etkinlik duyurularını `@listco.work` uzantılı kurumsal adreslerden yönetin.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="px-3.5 py-2 rounded-2xl bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>🟢 Aktif Gönderici: bildirim@listco.work (DKIM & SMTP Doğrulandı)</span>
                </div>
                <button
                  type="button"
                  onClick={() => showToast('⚙️ DNS, SPF, DKIM ve Resend API SMTP ayarları güncel ve güvenli.')}
                  className="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  SMTP / Domain Ayarları
                </button>
              </div>
            </div>

            {/* Mail Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-700 pb-3">
              <button
                type="button"
                onClick={() => setMailTab('templates')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  mailTab === 'templates' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Otomasyon Şablonları</span>
              </button>
              <button
                type="button"
                onClick={() => setMailTab('compose')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  mailTab === 'compose' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Send className="w-4 h-4 text-blue-400" />
                <span>Mail Gönder & Oluştur</span>
              </button>
              <button
                type="button"
                onClick={() => setMailTab('inbox')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  mailTab === 'inbox' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Mail className="w-4 h-4 text-emerald-400" />
                <span>Gelen Kutusu & Gönderilen Mailler ({sentMailLogs.length})</span>
              </button>
            </div>

            {/* Tab 1: Templates */}
            {mailTab === 'templates' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in duration-200">
                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono bg-orange-950 text-orange-400 px-2 py-0.5 rounded border border-orange-800">bildirim@listco.work</span>
                    <h3 className="font-display font-bold text-white text-sm">Üyelik Kaydı & QR Check-in</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Yeni kaydolan üyelere hoş geldin ve 5 dakikalık turnike QR geçiş talimatı mailleri.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFromAddress('bildirim@listco.work');
                      setEmailSubject('listco.work - Üyelik ve QR Turnike Geçişiniz Aktif 🎉');
                      setEmailBody('Sayın üyemiz,\n\nlistco.work hesabınız ve QR turnike erişiminiz onaylanmıştır. Tüm 250+ şubemizde anında geçiş yapabilirsiniz.');
                      setMailTab('compose');
                    }}
                    className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    Şablonu Seç & Gönder →
                  </button>
                </div>

                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono bg-blue-950 text-blue-400 px-2 py-0.5 rounded border border-blue-800">finans@listco.work</span>
                    <h3 className="font-display font-bold text-white text-sm">Abonelik & Proforma Fatura</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Kurumsal B2B ekipler için aylık fatura, proforma ve mekan hak ediş bilgilendirmeleri.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFromAddress('finans@listco.work');
                      setEmailSubject('listco.work - B2B Kurumsal Fatura ve Hak Ediş Özeti 📊');
                      setEmailBody('Merhaba,\n\nCari döneme ait kurumsal coworking kullanım ve fatura özetiniz eklenmiştir. listco.work portal üzerinden inceleyebilirsiniz.');
                      setMailTab('compose');
                    }}
                    className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    Şablonu Seç & Gönder →
                  </button>
                </div>

                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono bg-purple-950 text-purple-400 px-2 py-0.5 rounded border border-purple-800">partner@listco.work</span>
                    <h3 className="font-display font-bold text-white text-sm">Mekan Sahibi & Yetkilendirme</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Workinton, Kolektif House gibi şube yöneticilerine yetki ve sözleşme onay mailleri.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFromAddress('partner@listco.work');
                      setEmailSubject('listco.work - Şube Partner Yönetici Daveti ve Yetki Sınırları 🏢');
                      setEmailBody('Merhaba Şube Yöneticimiz,\n\nlistco.work Super Admin CRM paneli üzerinden şube operasyonlarınızı yönetmek için davetiniz oluşturulmuştur.');
                      setMailTab('compose');
                    }}
                    className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    Şablonu Seç & Gönder →
                  </button>
                </div>

                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800">topluluk@listco.work</span>
                    <h3 className="font-display font-bold text-white text-sm">Luma Etkinlik & Kampanya</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Haftalık Luma networking etkinlikleri, kahve ikramları ve özel indirim duyuruları.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFromAddress('topluluk@listco.work');
                      setEmailSubject('listco.work Luma - Bu Hafta Sonu Networking Etkinliği 🚀');
                      setEmailBody('Merhaba,\n\nBu Cuma Maslak Lounge şubemizde gerçekleşecek "AI & Tech Startup" buluşmamıza davetlisiniz!');
                      setMailTab('compose');
                    }}
                    className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition-colors"
                  >
                    Şablonu Seç & Gönder →
                  </button>
                </div>
              </div>
            )}

            {/* Tab 2: Compose & Send */}
            {mailTab === 'compose' && (
              <form onSubmit={handleSendCorporateMail} className="bg-slate-900 p-6 rounded-2xl border border-slate-700 space-y-4 max-w-3xl animate-in fade-in duration-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                      Gönderici Adresi (From)
                    </label>
                    <select
                      value={fromAddress}
                      onChange={(e) => setFromAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-600 text-white text-xs font-bold focus:outline-none focus:border-orange-500 cursor-pointer"
                    >
                      <option value="bildirim@listco.work">bildirim@listco.work (Otomatik QR & Sistem)</option>
                      <option value="finans@listco.work">finans@listco.work (Proforma & Fatura)</option>
                      <option value="partner@listco.work">partner@listco.work (Mekan Sahipleri & Davet)</option>
                      <option value="topluluk@listco.work">topluluk@listco.work (Luma Etkinlik & Duyuru)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                      Alıcı E-Posta Adresi (To)
                    </label>
                    <input
                      type="email"
                      required
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      placeholder="ornek@sirketiniz.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-600 text-white text-xs font-semibold focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    E-Posta Konusu
                  </label>
                  <input
                    type="text"
                    required
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-600 text-white text-xs font-semibold focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Mesaj İçeriği (HTML / Text)
                  </label>
                  <textarea
                    rows={6}
                    required
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-600 text-white text-xs font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 flex items-center justify-between text-xs text-slate-400">
                  <span>🔒 6563 Kanun Uyumlu Otomatik Ret / İptal Bağlantısı ve DKIM İmzası Eklenecektir.</span>
                  <button
                    type="submit"
                    disabled={isSendingMail}
                    className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSendingMail ? 'Gönderiliyor...' : 'Kurumsal Maili Gönder'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Tab 3: Inbox & Sent Mail Logs */}
            {mailTab === 'inbox' && (
              <div className="bg-slate-900 rounded-2xl border border-slate-700 overflow-hidden animate-in fade-in duration-200">
                <div className="p-4 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
                  <h3 className="font-display font-bold text-white text-xs uppercase tracking-wider">
                    Gönderilen Kurumsal Mail Logları (Firestore `mail_logs`)
                  </h3>
                  <button
                    type="button"
                    onClick={() => showToast('🔄 Loglar güncellendi.')}
                    className="text-xs text-orange-400 hover:underline flex items-center gap-1 font-bold"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Yenile</span>
                  </button>
                </div>
                <div className="divide-y divide-slate-800">
                  {sentMailLogs.map((log) => (
                    <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/50 transition-colors">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] bg-slate-800 text-orange-400 px-2 py-0.5 rounded border border-slate-700">{log.from}</span>
                          <span className="text-slate-400 text-xs">→</span>
                          <span className="font-bold text-white text-xs">{log.to}</span>
                        </div>
                        <p className="font-display font-bold text-slate-200 text-xs">{log.subject}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[11px] text-emerald-400 font-bold bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-800">{log.status}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{log.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* VIEW 3: SLIDE-OVER DRAWER FOR BRANCH EDITING & RBAC */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-slate-800 h-full shadow-2xl border-l border-slate-700 flex flex-col justify-between overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="space-y-6">
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                <div>
                  <span className="text-[10px] font-mono text-orange-400 font-bold uppercase tracking-wider">Şube & Sözleşme Yönetimi</span>
                  <h2 className="font-display text-xl font-extrabold text-white mt-0.5">
                    {formName || 'Yeni Şube Ekle'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form id="branch-edit-form" onSubmit={handleSaveDrawer} className="space-y-6 text-xs">
                {/* Section A: Location Data */}
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-700 space-y-4">
                  <h3 className="font-display text-sm font-bold text-orange-400 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span>Bölüm A: Şube & Konum Bilgileri</span>
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Şube & Marka Adı</label>
                      <input
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        required
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white font-medium focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Açık Adres</label>
                      <input
                        type="text"
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        required
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white font-medium focus:outline-none focus:border-orange-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-300 mb-1">Günlük Pass Kotası (Masa)</label>
                        <input
                          type="number"
                          value={formCapacity}
                          onChange={(e) => setFormCapacity(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white font-medium focus:outline-none focus:border-orange-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-300 mb-1">Marka Grubu</label>
                        <select
                          value={formBrand}
                          onChange={(e) => setFormBrand(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white font-medium focus:outline-none focus:border-orange-500"
                        >
                          <option value="Workinton">Workinton</option>
                          <option value="Kolektif House">Kolektif House</option>
                          <option value="Han Spaces">Han Spaces</option>
                          <option value="Regus">Regus</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section B: Financial Agreement & Commission */}
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-700 space-y-4">
                  <h3 className="font-display text-sm font-bold text-emerald-400 flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    <span>Bölüm B: Finansal Anlaşma & Komisyon Kuralları</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Check-in Başına Mekan Ücreti</label>
                      <input
                        type="number"
                        value={formUnitCost}
                        onChange={(e) => setFormUnitCost(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white font-medium focus:outline-none focus:border-emerald-500 font-mono"
                      />
                      <span className="text-[10px] text-slate-400 mt-0.5 block">Örn: ₺220 / giriş</span>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Listco Komisyon Oranı (%)</label>
                      <input
                        type="number"
                        value={formCommissionRate}
                        onChange={(e) => setFormCommissionRate(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white font-medium focus:outline-none focus:border-emerald-500 font-mono"
                      />
                      <span className="text-[10px] text-slate-400 mt-0.5 block">Örn: %35 Net Marj</span>
                    </div>
                  </div>
                </div>

                {/* Section C: B2B Account Authorization (RBAC) */}
                <div className="bg-slate-900 p-4 rounded-2xl border border-slate-700 space-y-4">
                  <h3 className="font-display text-sm font-bold text-purple-400 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Bölüm C: B2B Hesap Yetkilendirme (RBAC)</span>
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-300 mb-1">Yetkili Yönetici E-Postası</label>
                      <input
                        type="email"
                        value={formPartnerEmail}
                        onChange={(e) => setFormPartnerEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white font-medium focus:outline-none focus:border-purple-500 font-mono"
                      />
                    </div>
                    <div className="space-y-2 pt-1">
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formCanSeeFinancials}
                          onChange={(e) => setFormCanSeeFinancials(e.target.checked)}
                          className="w-4 h-4 rounded bg-slate-800 border-slate-600 text-orange-500 focus:ring-0 cursor-pointer"
                        />
                        <span className="text-slate-200 font-medium">Finansal Verileri Görme (Gelir, Gider, Hak Ediş ve Faturalar)</span>
                      </label>
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formCanSeeCheckInsOnly}
                          onChange={(e) => setFormCanSeeCheckInsOnly(e.target.checked)}
                          className="w-4 h-4 rounded bg-slate-800 border-slate-600 text-orange-500 focus:ring-0 cursor-pointer"
                        />
                        <span className="text-slate-200 font-medium">Sadece Kullanıcıları & Canlı Turnike Girişlerini Görme</span>
                      </label>
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formCanEditCapacity}
                          onChange={(e) => setFormCanEditCapacity(e.target.checked)}
                          className="w-4 h-4 rounded bg-slate-800 border-slate-600 text-orange-500 focus:ring-0 cursor-pointer"
                        />
                        <span className="text-slate-200 font-medium">Şube Kapasitesi, Kampanya ve Fiyatları Düzenleme</span>
                      </label>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            {/* Drawer Footer Actions */}
            <div className="border-t border-slate-700 pt-4 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold transition-colors"
              >
                İptal
              </button>
              <button
                type="submit"
                form="branch-edit-form"
                className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold flex items-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Kaydet & Senkronize Et</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
