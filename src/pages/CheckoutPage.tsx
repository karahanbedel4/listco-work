import React, { useState } from 'react';
import {
  CreditCard,
  Building,
  ShieldCheck,
  CheckCircle2,
  Users,
  Zap,
  ArrowRight,
  FileText,
  Lock,
  Percent,
  Printer,
  Copy,
  Check,
  X,
  Compass,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PassTier } from '../types';
import { recordOrder } from '../services/firebase';

export const CheckoutPage: React.FC = () => {
  const {
    b2bSeats,
    setB2bSeats,
    selectedPlanTier,
    setSelectedPlanTier,
    isAnnualBilling,
    setIsAnnualBilling,
    navigateTo,
    showToast,
    formatPrice,
    currency,
    user
  } = useApp();

  const [checkoutMode, setCheckoutMode] = useState<'corporate' | 'individual'>('corporate');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'wire'>('card');
  const [companyTitle, setCompanyTitle] = useState('TechVentures Yazılım ve Bilişim A.Ş.');
  const [taxOffice, setTaxOffice] = useState('Maslak Vergi Dairesi');
  const [taxNumber, setTaxNumber] = useState('8291049281');
  const [billingAddress, setBillingAddress] = useState(
    'Büyükdere Cad. No:199 Levent 199 K:4 Levent, Şişli / İstanbul'
  );

  // Card details
  const [cardNumber, setCardNumber] = useState('4543 •••• •••• 9210');
  const [cardHolder, setCardHolder] = useState('EMRE YILMAZ');
  const [cardExpiry, setCardExpiry] = useState('11/28');
  const [cardCvv, setCardCvv] = useState('•••');
  const [isProcessing, setIsProcessing] = useState(false);

  // Proforma Invoice Modal state
  const [showProformaModal, setShowProformaModal] = useState(false);
  const [proformaNo] = useState<string>(() => `PRF-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  const [copiedIban, setCopiedIban] = useState<string | null>(null);

  // Base pricing per tier (TRY)
  const basePrices: Record<PassTier, number> = {
    nomad: 1250,
    starter: 1650,
    standard: 3850,
    premium: 6200
  };

  const seats = checkoutMode === 'individual' ? 1 : b2bSeats;
  const isNomadPlan = selectedPlanTier === 'nomad';
  const basePricePerSeat = basePrices[selectedPlanTier];

  const subtotalBeforeDiscount = basePricePerSeat * seats;

  // Tiered Team Calculator Rule:
  // Every 10 employees -> 1 free seat (0 TRY)
  // Every 5 employees -> 1 half price seat (50% off)
  let calculatedTeamSubtotal = subtotalBeforeDiscount;
  let freeSeatsCount = 0;
  let halfPriceSeatsCount = 0;

  if (checkoutMode === 'corporate' && seats > 1 && !isNomadPlan) {
    calculatedTeamSubtotal = 0;
    for (let i = 1; i <= seats; i++) {
      if (i % 10 === 0) {
        freeSeatsCount++;
        calculatedTeamSubtotal += 0; // 1 bedava
      } else if (i % 5 === 0) {
        halfPriceSeatsCount++;
        calculatedTeamSubtotal += basePricePerSeat * 0.5; // %50 indirimli
      } else {
        calculatedTeamSubtotal += basePricePerSeat;
      }
    }
  }

  // Annual billing extra discount 20% (nomad pass is weekly fixed, no annual)
  const annualDiscountPercent = isAnnualBilling && !isNomadPlan ? 20 : 0;
  const netSubtotal = Math.round(calculatedTeamSubtotal * (1 - annualDiscountPercent / 100));
  const discountAmount = Math.max(0, subtotalBeforeDiscount - netSubtotal);
  const totalDiscountRate = subtotalBeforeDiscount > 0 ? Math.round((discountAmount / subtotalBeforeDiscount) * 100) : 0;
  const vatAmount = Math.round(netSubtotal * 0.2); // %20 KDV
  const grandTotal = netSubtotal + vatAmount;

  const planTitles: Record<PassTier, string> = {
    nomad: 'Nomad Weekly Pass™ (7 Günlük)',
    starter: 'Flexi Pass (Ayda 5 Gün)',
    standard: 'Standart Listco Pass™ (Ayda 15 Gün)',
    premium: 'Premium All-Access Pass (Sınırsız 30 Gün)'
  };

  const handleCopyIban = (iban: string, bankLabel: string) => {
    navigator.clipboard?.writeText(iban.replace(/\s+/g, ''));
    setCopiedIban(bankLabel);
    showToast(`✅ ${bankLabel} IBAN panoya kopyalandı!`);
    setTimeout(() => setCopiedIban(null), 3000);
  };

  const handlePrintProforma = () => {
    window.print();
  };

  const handleCompleteOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Write order to Firestore
    await recordOrder({
      userId: user?.id || 'usr_guest_' + Date.now(),
      planTier: selectedPlanTier,
      seats: seats,
      isAnnual: isAnnualBilling && !isNomadPlan,
      totalAmount: grandTotal,
      companyTitle: checkoutMode === 'corporate' ? companyTitle : undefined,
      paymentMethod: paymentMethod === 'card' ? 'credit_card_3ds' : 'bank_transfer',
      proformaNo: proformaNo,
      taxNumber: checkoutMode === 'corporate' ? taxNumber : undefined,
      taxOffice: checkoutMode === 'corporate' ? taxOffice : undefined
    });

    setIsProcessing(false);

    if (paymentMethod === 'wire') {
      showToast(`📄 Sipariş kaydedildi ve ${proformaNo} numaralı Proforma Faturanız oluşturuldu!`);
      setShowProformaModal(true);
    } else {
      showToast(
        `🎉 Ödeme onaylandı! ${seats} kişilik ${planTitles[selectedPlanTier]} tanımlandı. Turnike QR kodunuz aktif!`
      );
      navigateTo('pass');
    }
  };

  const todayDateStr = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 7);
  const dueDateStr = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(dueDate);

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-brand-blue text-xs font-bold tracking-wider uppercase mb-2">
              <Zap className="w-3.5 h-3.5" />
              B2B Kurumsal Ekip Lisansı & Fatura Yönetimi
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Abonelik ve Ekip Yetkilendirme
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Şirketiniz ve uzaktan çalışan ekibiniz için Türkiye'nin en iyi çalışma alanlarına anında turnike erişimi sağlayın.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 shadow-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>BDDK & TCMB Uyumlu 256-Bit SSL</span>
          </div>
        </div>

        {/* 2-Column Split: Form (7 cols) + Summary (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Checkout Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Mode Switcher: Corporate vs Individual */}
            <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCheckoutMode('corporate')}
                className={`py-3 px-4 rounded-xl font-display text-xs font-bold flex items-center justify-center gap-2 transition-all min-h-[44px] ${
                  checkoutMode === 'corporate'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building className="w-4 h-4 text-brand-orange" />
                <span>Kurumsal Ekip Paketi (Toplu İndirimli)</span>
              </button>
              <button
                type="button"
                onClick={() => setCheckoutMode('individual')}
                className={`py-3 px-4 rounded-xl font-display text-xs font-bold flex items-center justify-center gap-2 transition-all min-h-[44px] ${
                  checkoutMode === 'individual'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-4 h-4 text-blue-500" />
                <span>Tek Kişilik Bireysel / Nomad Pass</span>
              </button>
            </div>

            {/* 2. Interactive Seat Slider (if Corporate) */}
            {checkoutMode === 'corporate' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                      <Users className="w-5 h-5 text-brand-orange" />
                      <span>Ekip Büyüklüğü (Çalışan / Koltuk Sayısı)</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Her çalışan kendi telefonuyla turnikelerden geçebilir, tek kurumsal fatura kesilir.
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-display text-2xl font-extrabold text-slate-900">
                      {b2bSeats}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 ml-1">Kişi</span>
                  </div>
                </div>

                <input
                  type="range"
                  min="2"
                  max="100"
                  step="1"
                  value={b2bSeats}
                  onChange={(e) => setB2bSeats(Number(e.target.value))}
                  className="w-full accent-brand-orange cursor-pointer h-2.5 bg-slate-200 rounded-lg"
                />

                {/* Discount milestone steps */}
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 pt-1">
                  <span className={b2bSeats < 5 ? 'text-brand-orange font-bold' : ''}>
                    2-4 Kişi (Standart)
                  </span>
                  <span
                    className={b2bSeats >= 5 && b2bSeats < 10 ? 'text-brand-orange font-bold' : ''}
                  >
                    5+ Kişi (%10 Ekip İndirimi)
                  </span>
                  <span
                    className={b2bSeats >= 10 && b2bSeats < 25 ? 'text-brand-orange font-bold' : ''}
                  >
                    10+ Kişi (%15 B2B İndirimi)
                  </span>
                  <span className={b2bSeats >= 25 ? 'text-brand-orange font-bold' : ''}>
                    25+ (%25 Scale-up)
                  </span>
                </div>
              </div>
            )}

            {/* 3. Pass Tier Selection (4 Tiers including Nomad Weekly Pass) */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Erişim Seviyesi (Pass Tier) Seçin
                </h3>
                <span className="text-xs text-slate-400">Para Birimi: {currency}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    tier: 'nomad' as PassTier,
                    title: 'Nomad Weekly Pass',
                    price: 1250,
                    badge: 'DIGITAL NOMAD',
                    desc: '7 gün geçerli, sınırsız şube geçişi'
                  },
                  {
                    tier: 'starter' as PassTier,
                    title: 'Flexi Pass',
                    price: 1650,
                    badge: 'Ayda 5 Gün',
                    desc: 'Standart coworking alanları'
                  },
                  {
                    tier: 'standard' as PassTier,
                    title: 'Standart Pass',
                    price: 3850,
                    badge: 'En Popüler',
                    desc: 'Ayda 15 gün + 2 barista kahvesi'
                  },
                  {
                    tier: 'premium' as PassTier,
                    title: 'Premium All-Access',
                    price: 6200,
                    badge: 'Sınırsız 30 Gün',
                    desc: '5 yıldızlı otel loungeları dahil'
                  }
                ].map((plan) => (
                  <div
                    key={plan.tier}
                    onClick={() => setSelectedPlanTier(plan.tier)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      selectedPlanTier === plan.tier
                        ? 'border-brand-orange bg-orange-50/50 ring-2 ring-brand-orange'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-display text-xs font-bold text-slate-900">
                          {plan.title}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                            plan.tier === 'nomad'
                              ? 'bg-purple-100 text-purple-700'
                              : 'text-brand-orange bg-orange-100/70'
                          }`}
                        >
                          {plan.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-tight">{plan.desc}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <span className="font-display text-base font-extrabold text-slate-900">
                        {formatPrice(plan.price)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {plan.tier === 'nomad' ? ' /kişi/hafta' : ' /kişi/ay'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Billing Cycle (Aylık vs Yıllık - disabled for Nomad) */}
            {!isNomadPlan ? (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900">Faturalandırma Dönemi</h4>
                  <p className="text-xs text-slate-500">Yıllık taahhütte ek %20 nakit tasarruf sağlayın.</p>
                </div>
                <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setIsAnnualBilling(false)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      !isAnnualBilling ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Aylık
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAnnualBilling(true)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${
                      isAnnualBilling
                        ? 'bg-brand-orange text-white shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    <span>Yıllık</span>
                    <span className="text-[10px] bg-white/20 px-1 rounded">%20 İndirim</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-purple-50/70 border border-purple-200 p-4 rounded-2xl flex items-center gap-3 text-xs text-purple-900">
                <Compass className="w-5 h-5 text-purple-600 shrink-0" />
                <div>
                  <strong className="font-bold">Nomad Weekly Pass:</strong> 7 günlük bağımsız seyahat paketi tek seferliktir; taahhüt veya otomatik yenileme içermez.
                </div>
              </div>
            )}

            {/* 5. Corporate Invoicing & Tax Details */}
            {checkoutMode === 'corporate' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <FileText className="w-4 h-4 text-brand-orange" />
                    <span>e-Fatura ve Kurumsal Bilgiler</span>
                  </div>
                  <span className="text-[11px] text-slate-400">Resmi Muhasebe & KDV Uyumlu</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Şirket Resmi Unvanı *
                    </label>
                    <input
                      type="text"
                      value={companyTitle}
                      onChange={(e) => setCompanyTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Vergi Dairesi ve No *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={taxOffice}
                        onChange={(e) => setTaxOffice(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
                        placeholder="Vergi Dairesi"
                      />
                      <input
                        type="text"
                        value={taxNumber}
                        onChange={(e) => setTaxNumber(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none font-mono"
                        placeholder="Vergi No (10 hane)"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Fatura Adresi
                  </label>
                  <input
                    type="text"
                    value={billingAddress}
                    onChange={(e) => setBillingAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* 6. Payment Method: Card vs Wire */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-display text-base font-bold text-slate-900">Ödeme Yöntemi</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2.5 transition-all min-h-[44px] ${
                    paymentMethod === 'card'
                      ? 'border-brand-orange bg-orange-50/50 text-slate-900 ring-1 ring-brand-orange'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-brand-orange" />
                  <span>Kredi Kartı (3D Secure)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('wire')}
                  className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2.5 transition-all min-h-[44px] ${
                    paymentMethod === 'wire'
                      ? 'border-brand-orange bg-orange-50/50 text-slate-900 ring-1 ring-brand-orange'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Building className="w-4 h-4 text-blue-600" />
                  <span>Proforma / Banka Havalesi</span>
                </button>
              </div>

              {paymentMethod === 'card' ? (
                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Kart Üzerindeki İsim
                    </label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold uppercase focus:ring-2 focus:ring-brand-orange focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Kart Numarası
                    </label>
                    <div className="relative">
                      <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs font-mono font-bold focus:ring-2 focus:ring-brand-orange focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Son Kullanma
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-brand-orange focus:outline-none"
                        placeholder="AA/YY"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        CVV / Güvenlik
                      </label>
                      <input
                        type="text"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-brand-orange focus:outline-none"
                        placeholder="3 hane"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="font-bold text-slate-800">Şirket Resmi Banka Hesapları (EFT / Havale)</span>
                    <button
                      type="button"
                      onClick={() => setShowProformaModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900 hover:bg-black text-white text-[11px] font-bold rounded-lg transition-colors shadow-2xs"
                    >
                      <FileText className="w-3.5 h-3.5 text-brand-orange" />
                      <span>Proforma Faturayı Görüntüle / Yazdır</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="p-2.5 bg-white rounded-lg border border-slate-200 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900">Garanti BBVA - Maslak Ticari Şubesi</p>
                        <p className="font-mono text-slate-700 text-[11px]">TR89 0006 2000 0001 2345 6789 01</p>
                        <p className="text-[10px] text-slate-500">Alıcı: listco.work Teknoloji Anonim Şirketi</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyIban('TR89 0006 2000 0001 2345 6789 01', 'Garanti BBVA')}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded text-[11px] flex items-center gap-1"
                      >
                        {copiedIban === 'Garanti BBVA' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedIban === 'Garanti BBVA' ? 'Kopyalandı' : 'IBAN Kopyala'}</span>
                      </button>
                    </div>

                    <div className="p-2.5 bg-white rounded-lg border border-slate-200 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-slate-900">QNB Finansbank - Levent Kurumsal Şubesi</p>
                        <p className="font-mono text-slate-700 text-[11px]">TR42 0011 1000 0000 9876 5432 10</p>
                        <p className="text-[10px] text-slate-500">Alıcı: listco.work Teknoloji Anonim Şirketi</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyIban('TR42 0011 1000 0000 9876 5432 10', 'QNB Finansbank')}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded text-[11px] flex items-center gap-1"
                      >
                        {copiedIban === 'QNB Finansbank' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedIban === 'QNB Finansbank' ? 'Kopyalandı' : 'IBAN Kopyala'}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 pt-1">
                    * Açıklama alanına <strong className="text-slate-800 font-mono">{proformaNo}</strong> kodunu ve şirket unvanınızı yazınız. Havale ulaştığında passleriniz anında aktive edilir.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Order Summary Sidebar (5 cols) */}
          <div className="lg:col-span-5 sticky top-28 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <h3 className="font-display text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                Sipariş Özeti
              </h3>

              {/* Line items */}
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="truncate max-w-[240px]">
                    {planTitles[selectedPlanTier]} ({seats} Koltuk)
                  </span>
                  <div className="text-right">
                    {subtotalBeforeDiscount > netSubtotal && (
                      <span className="line-through text-slate-400 text-[11px] mr-2 block sm:inline">
                        {formatPrice(subtotalBeforeDiscount)}
                      </span>
                    )}
                    <span className="font-semibold text-slate-900">
                      {formatPrice(netSubtotal)}
                    </span>
                  </div>
                </div>

                {checkoutMode === 'corporate' && seats >= 5 && !isNomadPlan && (
                  <div className="p-2.5 bg-orange-50 rounded-xl border border-orange-200 text-orange-900 text-[11px] space-y-1 font-medium">
                    <p className="font-bold flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 text-brand-orange" />
                      <span>Kurumsal Ekip Fırsatı Aktif:</span>
                    </p>
                    {freeSeatsCount > 0 && <p>• {freeSeatsCount} Çalışan Ücretsiz (Her 10 kişide 1)</p>}
                    {halfPriceSeatsCount > 0 && <p>• {halfPriceSeatsCount} Çalışan %50 İndirimli (Her 5 kişide 1)</p>}
                  </div>
                )}

                {totalDiscountRate > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg font-semibold">
                    <span className="flex items-center gap-1">
                      <Percent className="w-3.5 h-3.5" />
                      Toplam Avantajlı İndirim (%{totalDiscountRate})
                    </span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-slate-600">
                  <span>Ara Toplam (KDV Matrahı)</span>
                  <span className="font-semibold text-slate-800">
                    {formatPrice(netSubtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Hesaplanan KDV (%20)</span>
                  <span className="font-semibold text-slate-800">
                    {formatPrice(vatAmount)}
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                  <div>
                    <span className="font-display text-base font-extrabold text-slate-900 block">
                      Genel Toplam
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {isNomadPlan
                        ? '7 Günlük Tek Seferlik Pass'
                        : isAnnualBilling
                        ? '1 Yıllık Peşin / Tek Faturalı'
                        : 'Aylık Otomatik Yenilemeli'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-display text-2xl font-black text-brand-orange">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Trust highlights */}
              <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>1 Dakikada Anında Turnike Dağıtımı</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>İstediğiniz an çalışan ekleme / çıkarma</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>İlk 14 gün koşulsuz tam iade garantisi</span>
                </div>
              </div>

              {/* Complete Order CTA */}
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleCompleteOrder}
                  className="w-full py-4 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-sm font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all min-h-[44px]"
                >
                  {isProcessing ? (
                    <span>İşlem Yapılıyor...</span>
                  ) : paymentMethod === 'wire' ? (
                    <>
                      <FileText className="w-4 h-4 text-brand-orange" />
                      <span>Proforma Fatura Kes & Siparişi İlet</span>
                      <ArrowRight className="w-4 h-4 text-brand-orange" />
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-emerald-400" />
                      <span>Ödemeyi Tamamla ve Turnikeleri Aç</span>
                      <ArrowRight className="w-4 h-4 text-brand-orange" />
                    </>
                  )}
                </button>

                {paymentMethod === 'wire' && (
                  <button
                    type="button"
                    onClick={() => setShowProformaModal(true)}
                    className="w-full py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-display text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-500" />
                    <span>Proforma Faturayı Önizle / PDF İndir</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PROFORMA INVOICE (PDF / PRINT PREVIEW) MODAL */}
      {showProformaModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 print:p-0 print:bg-white print:fixed print:inset-0">
          <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden print:border-none print:shadow-none print:rounded-none">
            {/* Modal Action Header (hidden in print) */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand-orange" />
                <span className="font-display font-bold text-sm sm:text-base">
                  Resmi Proforma Fatura Belgesi ({proformaNo})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintProforma}
                  className="px-3.5 py-1.5 bg-brand-orange hover:bg-orange-600 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Yazdır / PDF Olarak Kaydet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowProformaModal(false)}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Official Proforma Document Body (Printed Sheet) */}
            <div id="printable-proforma" className="p-8 sm:p-12 text-slate-800 space-y-8 bg-white font-sans text-xs">
              {/* Header Letterhead */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b-2 border-slate-900 pb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white font-bold text-base">
                      <span className="text-brand-orange">L</span>
                    </div>
                    <span className="font-display text-2xl font-black text-slate-900">
                      listco<span className="text-brand-orange">.work</span>
                    </span>
                  </div>
                  <p className="font-bold text-slate-900">listco.work Teknoloji Anonim Şirketi</p>
                  <p className="text-slate-600">Kolektif House Levent, Büyükdere Cad. No:199 K:4 Levent / İstanbul</p>
                  <p className="text-slate-600">Maslak V.D. / VKN: 6090881920 · Mersis No: 0609-0881-9200-0001</p>
                  <p className="text-slate-600">muhasebe@listco.work · +90 (212) 980 40 40 · www.listco.work</p>
                </div>

                <div className="sm:text-right bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <span className="inline-block px-2 py-0.5 bg-slate-900 text-white font-black text-[11px] tracking-wider rounded uppercase mb-2">
                    PROFORMA FATURA
                  </span>
                  <div className="font-mono text-sm font-bold text-slate-900">{proformaNo}</div>
                  <div className="text-slate-500 mt-1">
                    Düzenleme Tarihi: <strong className="text-slate-800">{todayDateStr}</strong>
                  </div>
                  <div className="text-slate-500">
                    Son Geçerlilik: <strong className="text-slate-800">{dueDateStr}</strong>
                  </div>
                  <div className="text-slate-500">
                    Ödeme Koşulu: <strong className="text-emerald-700">Peşin Havale / EFT</strong>
                  </div>
                </div>
              </div>

              {/* Bill To / Müşteri Bilgileri */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50/70 p-5 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    SAYIN / MÜŞTERİ (HİZMET ALAN)
                  </span>
                  <h4 className="font-bold text-sm text-slate-900">{companyTitle}</h4>
                  <p className="text-slate-700 mt-0.5">{billingAddress}</p>
                </div>
                <div className="sm:text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    VERGİ DAİRESİ VE VERGİ NUMARASI
                  </span>
                  <p className="font-bold text-slate-900">{taxOffice}</p>
                  <p className="font-mono text-xs font-semibold text-slate-800">VKN / TCKN: {taxNumber}</p>
                  <p className="text-slate-500 text-[11px] mt-0.5">Yetkili / İlgili: {cardHolder}</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-slate-900 text-[11px] font-bold uppercase text-slate-700">
                      <th className="py-2.5 pr-2">Sıra</th>
                      <th className="py-2.5 px-3">Hizmet / Açıklama</th>
                      <th className="py-2.5 px-3 text-center">Kullanıcı/Koltuk</th>
                      <th className="py-2.5 px-3 text-right">Birim Fiyat</th>
                      <th className="py-2.5 px-3 text-right">İndirim</th>
                      <th className="py-2.5 pl-3 text-right">KDV Hariç Tutar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    <tr>
                      <td className="py-3 pr-2 font-mono text-slate-500">01</td>
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-900">{planTitles[selectedPlanTier]}</p>
                        <p className="text-[11px] text-slate-500 leading-snug">
                          Türkiye genelinde 250+ prestijli ortak çalışma alanında anında turnike ve QR erişim lisansı.
                          {isAnnualBilling && !isNomadPlan
                            ? ' 12 Aylık Kurumsal Taahhütlü Peşin Paket'
                            : isNomadPlan
                            ? ' 7 Günlük Gezgin Paketi'
                            : ' 1 Aylık Kurumsal Abonelik'}
                        </p>
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-900">{seats} Kişi</td>
                      <td className="py-3 px-3 text-right font-mono">{formatPrice(basePricePerSeat)}</td>
                      <td className="py-3 px-3 text-right text-emerald-700 font-bold">
                        {totalDiscountRate > 0 ? `%${totalDiscountRate} (-${formatPrice(discountAmount)})` : '—'}
                      </td>
                      <td className="py-3 pl-3 text-right font-bold text-slate-900 font-mono">
                        {formatPrice(netSubtotal)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Totals & KDV Breakdown */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-2">
                {/* Bank Wire Details */}
                <div className="w-full sm:w-7/12 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-[11px]">
                  <p className="font-bold text-slate-900 uppercase tracking-wide">
                    HAVALE / EFT BANKA HESAP BİLGİLERİ:
                  </p>
                  <div>
                    <span className="font-bold text-slate-800">1. Garanti BBVA Maslak Ticari Şb: </span>
                    <span className="font-mono font-bold text-slate-900">TR89 0006 2000 0001 2345 6789 01</span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-800">2. QNB Finansbank Levent Şb: </span>
                    <span className="font-mono font-bold text-slate-900">TR42 0011 1000 0000 9876 5432 10</span>
                  </div>
                  <p className="text-slate-600">Alıcı Unvanı: <strong className="text-slate-900">listco.work Teknoloji A.Ş.</strong></p>
                  <p className="text-brand-orange font-semibold">
                    Açıklama: {proformaNo} - {companyTitle}
                  </p>
                </div>

                {/* Subtotals & Taxes */}
                <div className="w-full sm:w-5/12 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Ara Toplam (KDV Matrahı):</span>
                    <span className="font-mono font-semibold text-slate-800">{formatPrice(netSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Hesaplanan KDV (%20):</span>
                    <span className="font-mono font-semibold text-slate-800">{formatPrice(vatAmount)}</span>
                  </div>
                  <div className="pt-2 border-t-2 border-slate-900 flex justify-between items-baseline font-bold">
                    <span className="text-sm text-slate-900">GENEL TOPLAM:</span>
                    <span className="font-display text-xl text-brand-orange font-black">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                  {currency !== 'TRY' && (
                    <p className="text-[10px] text-slate-500 text-right">
                      * Fatura ödemesi TCMB güncel döviz efektif satış kuru üzerinden tahsil edilir.
                    </p>
                  )}
                </div>
              </div>

              {/* Official Seal / Signature block */}
              <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-end gap-4">
                <div className="text-[10px] text-slate-400 space-y-1">
                  <p>• Bu belge 213 sayılı VUK uyarınca proforma teklif faturası niteliğindedir.</p>
                  <p>• Ödemenin yapılmasını takiben resmi e-Faturanız GİB portalı üzerinden otomatik iletilecektir.</p>
                  <p>• Turnike API yetkilendirmesi banka dekontunun eşleşmesiyle dakikalar içinde aktif olur.</p>
                </div>

                <div className="text-center p-3 rounded-xl border border-slate-200 bg-slate-50 min-w-[220px]">
                  <p className="font-bold text-slate-800 text-[11px]">listco.work TEKNOLOJİ A.Ş.</p>
                  <p className="text-[10px] text-slate-500">Mali İşler & Muhasebe Onaylı</p>
                  <div className="mt-2 text-emerald-600 font-serif italic text-xs font-bold border-2 border-emerald-600/40 rounded-lg py-1 px-3 inline-block">
                    ✓ E-İMZA & KAŞE ONAYLI
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Bottom Actions (hidden in print) */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
              <span className="text-xs text-slate-500">
                Sorularınız için muhasebe ekibimize <strong className="text-slate-800">muhasebe@listco.work</strong> adresinden ulaşabilirsiniz.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintProforma}
                  className="px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Yazdır / PDF Olarak Kaydet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowProformaModal(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition-colors"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
