import React, { useState } from 'react';
import {
  CreditCard,
  Building,
  ShieldCheck,
  CheckCircle2,
  Users,
  Zap,
  ArrowRight,
  HelpCircle,
  FileText,
  Lock,
  Percent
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
    showToast
  } = useApp();

  const [checkoutMode, setCheckoutMode] = useState<'corporate' | 'individual'>('corporate');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'wire'>('card');
  const [companyTitle, setCompanyTitle] = useState('TechVentures Yazılım A.Ş.');
  const [taxOffice, setTaxOffice] = useState('Maslak Vergi Dairesi');
  const [taxNumber, setTaxNumber] = useState('8291049281');
  const [billingAddress, setBillingAddress] = useState(
    'Büyükdere Cad. No:199 Kat:4 Levent / İstanbul'
  );

  // Card details
  const [cardNumber, setCardNumber] = useState('4543 •••• •••• 9210');
  const [cardHolder, setCardHolder] = useState('EMRE YILMAZ');
  const [cardExpiry, setCardExpiry] = useState('11/28');
  const [cardCvv, setCardCvv] = useState('•••');
  const [isProcessing, setIsProcessing] = useState(false);

  // Pricing calculations
  const basePrices: Record<PassTier, number> = {
    starter: 1650,
    standard: 3850,
    premium: 6200
  };

  const seats = checkoutMode === 'individual' ? 1 : b2bSeats;
  const basePricePerSeat = basePrices[selectedPlanTier];

  // Volume discount % based on seats
  let volumeDiscountPercent = 0;
  if (checkoutMode === 'corporate') {
    if (seats >= 25) volumeDiscountPercent = 25;
    else if (seats >= 10) volumeDiscountPercent = 15;
    else if (seats >= 5) volumeDiscountPercent = 10;
  }

  // Annual billing extra discount 20%
  const annualDiscountPercent = isAnnualBilling ? 20 : 0;
  const totalDiscountRate = Math.min(40, volumeDiscountPercent + annualDiscountPercent);

  const subtotalBeforeDiscount = basePricePerSeat * seats;
  const discountAmount = Math.round((subtotalBeforeDiscount * totalDiscountRate) / 100);
  const netSubtotal = subtotalBeforeDiscount - discountAmount;
  const vatAmount = Math.round(netSubtotal * 0.2); // %20 KDV
  const grandTotal = netSubtotal + vatAmount;

  const handleCompleteOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    // Write order to Firestore
    await recordOrder({
      userId: 'usr_emre_yilmaz',
      planTier: selectedPlanTier,
      seats: seats,
      isAnnual: isAnnualBilling,
      totalAmount: grandTotal,
      companyTitle: checkoutMode === 'corporate' ? companyTitle : undefined,
      paymentMethod: paymentMethod === 'card' ? 'credit_card_3ds' : 'bank_transfer'
    });
    setTimeout(() => {
      setIsProcessing(false);
      showToast(
        `🎉 Ödeme onaylandı! ${seats} kişilik ${selectedPlanTier.toUpperCase()} pass tanımlandı. Turnike QR kodunuz aktif!`
      );
      navigateTo('pass');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-brand-blue text-xs font-bold tracking-wider uppercase mb-2">
              <Zap className="w-3.5 h-3.5" />
              B2B Kurumsal Ekip Lisansı & Faturalandırma
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Abonelik ve Ekip Yetkilendirme
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              Şirketiniz ve uzaktan çalışan ekibiniz için Türkiye'nin en iyi çalışma alanlarına tek tıkla giriş tanımlayın.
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
                <span>Tek Kişilik Bireysel Pass</span>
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
                      Her çalışan kendi telefonuyla turnikelerden geçebilir.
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

            {/* 3. Pass Tier Selection */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                Erişim Seviyesi (Pass Tier) Seçin
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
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
                        <span className="text-[10px] font-bold text-brand-orange bg-orange-100/60 px-2 py-0.5 rounded-full">
                          {plan.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">{plan.desc}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <span className="font-display text-base font-extrabold text-slate-900">
                        ₺{plan.price.toLocaleString('tr-TR')}
                      </span>
                      <span className="text-[10px] text-slate-400"> /kişi/ay</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Billing Cycle (Aylık vs Yıllık) */}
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

            {/* 5. Corporate Invoicing & Tax Details */}
            {checkoutMode === 'corporate' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <FileText className="w-4 h-4 text-brand-orange" />
                  <span>e-Fatura ve Kurumsal Bilgiler</span>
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
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
                  <p className="font-bold text-slate-800">Garanti BBVA Kurumsal IBAN:</p>
                  <p className="font-mono text-slate-900 font-semibold">TR89 0006 2000 0001 2345 6789 01</p>
                  <p>Alıcı: listco.work Teknoloji A.Ş.</p>
                  <p className="text-[11px] text-slate-500 pt-1">
                    * Proforma faturanız sipariş sonrası hemen iletilir. EFT onayında passler aktifleşir.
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
                  <span>
                    {selectedPlanTier === 'starter'
                      ? 'Flexi Pass'
                      : selectedPlanTier === 'standard'
                      ? 'Standart MultiPass™'
                      : 'Premium All-Access'}{' '}
                    ({seats} Koltuk)
                  </span>
                  <span className="font-semibold text-slate-900">
                    ₺{subtotalBeforeDiscount.toLocaleString('tr-TR')}
                  </span>
                </div>

                {totalDiscountRate > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg font-semibold">
                    <span className="flex items-center gap-1">
                      <Percent className="w-3.5 h-3.5" />
                      Toplam Avantaj (%{totalDiscountRate})
                    </span>
                    <span>-₺{discountAmount.toLocaleString('tr-TR')}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-slate-600">
                  <span>Ara Toplam</span>
                  <span className="font-semibold text-slate-800">
                    ₺{netSubtotal.toLocaleString('tr-TR')}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Hesaplanan KDV (%20)</span>
                  <span className="font-semibold text-slate-800">
                    ₺{vatAmount.toLocaleString('tr-TR')}
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                  <div>
                    <span className="font-display text-base font-extrabold text-slate-900 block">
                      Genel Toplam
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {isAnnualBilling ? '1 Yıllık Peşin / Tek Çekim' : 'Aylık Otomatik Yenilemeli'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-display text-2xl font-black text-brand-orange">
                      ₺{grandTotal.toLocaleString('tr-TR')}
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
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleCompleteOrder}
                className="w-full py-4 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-sm font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all min-h-[44px]"
              >
                {isProcessing ? (
                  <span>3D Secure Doğrulanıyor...</span>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-emerald-400" />
                    <span>Ödemeyi Tamamla ve Turnikeleri Aç</span>
                    <ArrowRight className="w-4 h-4 text-brand-orange" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
