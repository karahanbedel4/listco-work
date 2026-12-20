import React, { useState, useEffect } from 'react';
import {
  Building,
  ShieldCheck,
  CheckCircle2,
  Users,
  Zap,
  ArrowRight,
  FileText,
  Percent,
  Printer,
  Copy,
  Check,
  X,
  Compass,
  Mail,
  Phone,
  User as UserIcon,
  Calendar,
  Minus,
  Plus,
  Crown
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PassTier, CorporateLead, OrderRecord, OrderLineItem } from '../types';
import { recordOrder, generateReferenceNo } from '../services/firebase';
import { useSEO } from '../hooks/useSEO';
import { PLAN_MONTHLY_PRICES, PLAN_ANNUAL_PRICES, getPassTierLabel } from '../utils/tierUtils';

export const CheckoutPage: React.FC = () => {
  useSEO({
    title: 'Paket Seçimi ve Kurumsal Karma Ekip | listco.work',
    description:
      'Ekibiniz için Standart, Plus ve Pro paketlerini tek faturada birleştirin ya da bireysel aboneliğinizi başlatın.',
    canonicalPath: '/kurumsal-b2b-ofis'
  });

  const {
    selectedPlanTier,
    setSelectedPlanTier,
    isAnnualBilling,
    setIsAnnualBilling,
    navigateTo,
    showToast,
    formatPrice,
    currency,
    user,
    addCorporateLead,
    addLocalOrder
  } = useApp();

  const [checkoutMode, setCheckoutMode] = useState<'corporate' | 'individual'>(() =>
    selectedPlanTier === 'nomad' ? 'individual' : 'corporate'
  );
  const [paymentMethod, setPaymentMethod] = useState<'proforma_request' | 'bank_transfer'>('proforma_request');

  // If user selected Nomad Weekly from SubscriptionsPage, switch automatically to individual
  useEffect(() => {
    if (selectedPlanTier === 'nomad') {
      setCheckoutMode('individual');
    }
  }, [selectedPlanTier]);

  // Corporate Mixed-Team ("Karma Ekip") counts
  const [standartCount, setStandartCount] = useState<number>(10);
  const [plusCount, setPlusCount] = useState<number>(5);
  const [proCount, setProCount] = useState<number>(2);

  // Clean empty initial inputs (or pre-fill only if real user is logged in)
  const [contactName, setContactName] = useState(user?.name || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState('');
  const [companyTitle, setCompanyTitle] = useState(
    user?.company && user.company !== 'Bireysel Üye' && user.company !== 'Bağımsız Üye' ? user.company : ''
  );
  const [taxOffice, setTaxOffice] = useState('');
  const [taxNumber, setTaxNumber] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [notes, setNotes] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Confirmation & Proforma Modal state
  const [confirmedOrder, setConfirmedOrder] = useState<{
    referenceNo: string;
    totalAmount: number;
    seats: number;
    planTitle: string;
    items: OrderLineItem[];
    contactName: string;
    email: string;
    companyTitle?: string;
  } | null>(null);
  const [showProformaModal, setShowProformaModal] = useState(false);
  const [draftReferenceNo] = useState<string>(() => generateReferenceNo());
  const [copiedIban, setCopiedIban] = useState<string | null>(null);

  const activeReferenceNo = confirmedOrder?.referenceNo || draftReferenceNo;

  const isNomadPlan = checkoutMode === 'individual' && selectedPlanTier === 'nomad';

  const getActiveUnitPrice = (tier: PassTier): number => {
    if (tier === 'nomad') return PLAN_MONTHLY_PRICES.nomad;
    return isAnnualBilling ? PLAN_ANNUAL_PRICES[tier] : PLAN_MONTHLY_PRICES[tier];
  };

  // Build active order line items
  const activeItems: OrderLineItem[] =
    checkoutMode === 'corporate'
      ? (
          [
            {
              tier: 'standart' as PassTier,
              tierLabel: 'Listco Standart',
              count: standartCount,
              unitPrice: getActiveUnitPrice('standart')
            },
            {
              tier: 'plus' as PassTier,
              tierLabel: 'Listco Plus',
              count: plusCount,
              unitPrice: getActiveUnitPrice('plus')
            },
            {
              tier: 'pro' as PassTier,
              tierLabel: 'Listco Pro',
              count: proCount,
              unitPrice: getActiveUnitPrice('pro')
            }
          ] as OrderLineItem[]
        ).filter((item) => item.count > 0)
      : [
          {
            tier: selectedPlanTier,
            tierLabel: getPassTierLabel(selectedPlanTier),
            count: 1,
            unitPrice: getActiveUnitPrice(selectedPlanTier)
          }
        ];

  const totalSeats = activeItems.reduce((sum, item) => sum + item.count, 0);

  // List subtotal (using active monthly/annual unit prices)
  const itemsSubtotal = activeItems.reduce((sum, item) => sum + item.count * item.unitPrice, 0);

  // Corporate volume discount: 25+ people -> 15%, 10+ people -> 10%
  const volumeDiscountPercent =
    checkoutMode === 'corporate'
      ? totalSeats >= 25
        ? 15
        : totalSeats >= 10
        ? 10
        : 0
      : 0;

  const volumeDiscountAmount = Math.round((itemsSubtotal * volumeDiscountPercent) / 100);
  const netSubtotal = Math.max(0, itemsSubtotal - volumeDiscountAmount);
  const vatAmount = Math.round(netSubtotal * 0.2);
  const grandTotal = netSubtotal + vatAmount;

  const summaryPlanTitle =
    checkoutMode === 'corporate'
      ? activeItems.length > 1
        ? `Karma Ekip (${activeItems.map((i) => `${i.count} ${i.tierLabel?.replace('Listco ', '')}`).join(' + ')})`
        : activeItems.length === 1
        ? `${activeItems[0].tierLabel} (${activeItems[0].count} Kişi)`
        : 'Karma Ekip'
      : getPassTierLabel(selectedPlanTier);

  const handleCopyIban = (iban: string, bankLabel: string) => {
    navigator.clipboard?.writeText(iban.replace(/\s+/g, ''));
    setCopiedIban(bankLabel);
    showToast(`${bankLabel} IBAN panoya kopyalandı.`);
    setTimeout(() => setCopiedIban(null), 3000);
  };

  const handlePrintProforma = () => {
    window.print();
  };

  const adjustCount = (
    setter: React.Dispatch<React.SetStateAction<number>>,
    delta: number
  ) => {
    setter((prev) => Math.max(0, Math.min(500, prev + delta)));
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (totalSeats < 1) {
      setFormError('Lütfen en az 1 kişi olacak şekilde paket seçimi yapın.');
      return;
    }
    if (!contactName.trim() || contactName.trim().length < 2) {
      setFormError('Lütfen ad ve soyad bilgisini girin.');
      return;
    }
    if (!contactEmail.trim() || !contactEmail.includes('@')) {
      setFormError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (!contactPhone.trim() || contactPhone.trim().length < 7) {
      setFormError('Lütfen geçerli bir telefon numarası girin.');
      return;
    }
    if (checkoutMode === 'corporate' && !companyTitle.trim()) {
      setFormError('Kurumsal teklif için şirket unvanını girin.');
      return;
    }

    setIsProcessing(true);

    const referenceNo = generateReferenceNo();
    const orderType = checkoutMode === 'corporate' ? 'b2b_proforma' : 'b2c_subscription';
    const orderPlanTier =
      checkoutMode === 'corporate' && activeItems.length > 1
        ? 'mixed_team'
        : activeItems[0]?.tier || selectedPlanTier;

    const breakdownText = activeItems
      .map((i) => `${i.tierLabel}: ${i.count} kişi × ${formatPrice(i.unitPrice)}`)
      .join(' | ');

    // 1. Save to Firestore `orders` collection with full `items` breakdown
    const orderRes = await recordOrder({
      type: orderType,
      userId: user?.id,
      planTier: orderPlanTier,
      planName: summaryPlanTitle,
      seats: totalSeats,
      isAnnual: isAnnualBilling && !isNomadPlan,
      totalAmount: grandTotal,
      currency,
      items: activeItems,
      companyTitle: checkoutMode === 'corporate' ? companyTitle.trim() : '',
      taxOffice: checkoutMode === 'corporate' ? taxOffice.trim() : '',
      taxNumber: checkoutMode === 'corporate' ? taxNumber.trim() : '',
      billingAddress: checkoutMode === 'corporate' ? billingAddress.trim() : '',
      contactName: contactName.trim(),
      email: contactEmail.trim(),
      phone: contactPhone.trim(),
      paymentMethod,
      referenceNo,
      notes: [breakdownText, notes.trim()].filter(Boolean).join(' — ')
    });

    const newLocalOrder: OrderRecord = {
      id: orderRes.orderId,
      referenceNo: orderRes.referenceNo,
      type: orderType,
      userId: user?.id,
      planTier: orderPlanTier,
      planName: summaryPlanTitle,
      seats: totalSeats,
      isAnnual: isAnnualBilling && !isNomadPlan,
      totalAmount: grandTotal,
      currency,
      items: activeItems,
      companyTitle: checkoutMode === 'corporate' ? companyTitle.trim() : '',
      taxOffice: checkoutMode === 'corporate' ? taxOffice.trim() : '',
      taxNumber: checkoutMode === 'corporate' ? taxNumber.trim() : '',
      billingAddress: checkoutMode === 'corporate' ? billingAddress.trim() : '',
      contactName: contactName.trim(),
      email: contactEmail.trim(),
      phone: contactPhone.trim(),
      paymentMethod,
      status: 'pending_review',
      notes: notes.trim(),
      createdAt: new Date().toISOString()
    };
    addLocalOrder(newLocalOrder);

    // 2. Also record in Firestore `leads` collection with `items` breakdown
    const leadPayload: CorporateLead = {
      id: `lead_${Date.now()}`,
      referenceNo: orderRes.referenceNo,
      type: checkoutMode === 'corporate' ? 'b2b_order' : 'b2c_subscription',
      companyName: checkoutMode === 'corporate' ? companyTitle.trim() : contactName.trim(),
      contactPerson: contactName.trim(),
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      email: contactEmail.trim(),
      contactPhone: contactPhone.trim(),
      phone: contactPhone.trim(),
      requestedModel: 'corporate_pass',
      teamSize: totalSeats,
      targetVenueId: 'all_turkey_network',
      targetVenueName: summaryPlanTitle,
      targetBrandName: 'listco.work',
      city: 'Tüm Türkiye',
      status: 'new',
      estimatedMonthlyBudgetTRY: grandTotal,
      items: activeItems,
      notes: [
        `Referans: #${orderRes.referenceNo}`,
        `Paket Dağılımı: ${breakdownText}`,
        volumeDiscountPercent > 0 ? `Hacim İndirimi: %${volumeDiscountPercent}` : null,
        `Ödeme: ${paymentMethod === 'bank_transfer' ? 'Banka Havalesi' : 'Teklif Talebi'}`,
        notes.trim()
      ]
        .filter(Boolean)
        .join(' | '),
      userId: user?.id,
      createdAt: new Date().toISOString()
    };

    await addCorporateLead(leadPayload);

    setIsProcessing(false);
    setConfirmedOrder({
      referenceNo: orderRes.referenceNo,
      totalAmount: grandTotal,
      seats: totalSeats,
      planTitle: summaryPlanTitle,
      items: activeItems,
      contactName: contactName.trim(),
      email: contactEmail.trim(),
      companyTitle: checkoutMode === 'corporate' ? companyTitle.trim() : undefined
    });
    showToast(`Talebiniz alındı — Referans No: #${orderRes.referenceNo}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  // Confirmation View after successful submission
  if (confirmedOrder) {
    return (
      <div className="min-h-screen bg-slate-50 pt-28 pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-8 sm:p-10 text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-2">
              <span className="inline-block px-3.5 py-1 rounded-full bg-slate-900 text-white font-mono text-xs font-bold tracking-wider">
                REFERANS NO: #{confirmedOrder.referenceNo}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                Talebiniz Başarıyla Alındı
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-lg mx-auto">
                Sipariş ve proforma talebiniz kaydedildi. Müşteri temsilcimiz en kısa sürede{' '}
                <strong className="text-slate-900">{confirmedOrder.email}</strong> adresi üzerinden sizinle iletişime geçecektir.
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 text-left text-xs space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Talep Sahibi</span>
                <span className="font-bold text-slate-900">{confirmedOrder.contactName}</span>
              </div>
              {confirmedOrder.companyTitle && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Şirket Unvanı</span>
                  <span className="font-bold text-slate-900">{confirmedOrder.companyTitle}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 space-y-1.5">
                <span className="text-slate-500 block font-semibold">Paket Dağılımı</span>
                {confirmedOrder.items.map((item) => (
                  <div key={item.tier} className="flex justify-between text-slate-800">
                    <span>
                      {item.tierLabel} · {item.count} Kişi
                    </span>
                    <span className="font-bold">{formatPrice(item.count * item.unitPrice)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200">
                <span className="text-slate-600 font-semibold">KDV Dahil Toplam Tutar</span>
                <span className="font-display text-base font-black text-brand-orange">
                  {formatPrice(confirmedOrder.totalAmount)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowProformaModal(true)}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-black text-white font-display text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Printer className="w-4 h-4 text-brand-orange" />
                <span>Proforma Görüntüle</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('discovery')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-display text-xs font-bold transition-colors"
              >
                Çalışma Alanlarını Keşfet
              </button>
            </div>
          </div>
        </div>

        {showProformaModal && (
          <ProformaPreviewModal
            referenceNo={confirmedOrder.referenceNo}
            todayDateStr={todayDateStr}
            dueDateStr={dueDateStr}
            companyTitle={companyTitle || contactName}
            billingAddress={billingAddress}
            taxOffice={taxOffice}
            taxNumber={taxNumber}
            contactName={contactName}
            items={confirmedOrder.items}
            isAnnualBilling={isAnnualBilling && !isNomadPlan}
            isNomadPlan={isNomadPlan}
            volumeDiscountPercent={volumeDiscountPercent}
            volumeDiscountAmount={volumeDiscountAmount}
            netSubtotal={netSubtotal}
            vatAmount={vatAmount}
            grandTotal={grandTotal}
            currency={currency}
            formatPrice={formatPrice}
            onPrint={handlePrintProforma}
            onClose={() => setShowProformaModal(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-brand-orange text-xs font-bold tracking-wider uppercase mb-2">
              <Zap className="w-3.5 h-3.5" />
              Abonelik
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Paket Seçimi
            </h1>
            <p className="text-slate-600 text-sm mt-1">
              İhtiyacınıza uygun Listco Pass paketini seçin veya ekibiniz için karma paket oluşturun.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 shadow-xs self-start sm:self-auto">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Sıfır Depozito · Resmi e-Fatura</span>
          </div>
        </div>

        {/* 2-Column Split: Form (7 cols) + Summary (5 cols) */}
        <form onSubmit={handleSubmitRequest} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Request Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Mode Switcher */}
            <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCheckoutMode('corporate')}
                className={`py-3 px-4 rounded-xl font-display text-xs font-bold flex items-center justify-center gap-2 transition-all min-h-[44px] cursor-pointer ${
                  checkoutMode === 'corporate'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building className="w-4 h-4 text-brand-orange" />
                <span>Kurumsal Ekip</span>
              </button>
              <button
                type="button"
                onClick={() => setCheckoutMode('individual')}
                className={`py-3 px-4 rounded-xl font-display text-xs font-bold flex items-center justify-center gap-2 transition-all min-h-[44px] cursor-pointer ${
                  checkoutMode === 'individual'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="w-4 h-4 text-blue-500" />
                <span>Bireysel</span>
              </button>
            </div>

            {/* 2A. CORPORATE MIXED-TEAM BUILDER ("KARMA EKİP") */}
            {checkoutMode === 'corporate' ? (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                      <Users className="w-5 h-5 text-brand-orange" />
                      <span>Karma Ekip Oluşturucu</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Farklı ekipleriniz için her paketten istediğiniz adette seçin; tek faturada yönetin.
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span className="font-display text-2xl font-extrabold text-slate-900">
                      {totalSeats}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 ml-1">Toplam Kişi</span>
                  </div>
                </div>

                {/* 3 Mixed-Team Tier Rows */}
                <div className="space-y-3">
                  {[
                    {
                      key: 'standart' as const,
                      title: 'Listco Standart',
                      subtitle: 'Ayda 8 gün · Standart Ağ (eOfis, CoZone, Withco)',
                      count: standartCount,
                      setCount: setStandartCount,
                      unitPrice: getActiveUnitPrice('standart'),
                      monthlyListPrice: PLAN_MONTHLY_PRICES.standart,
                      accent: 'bg-slate-100 text-slate-800 border-slate-200'
                    },
                    {
                      key: 'plus' as const,
                      title: 'Listco Plus',
                      subtitle: 'Ayda 15 gün · Standart + Plus Ağ + 2 saat toplantı',
                      count: plusCount,
                      setCount: setPlusCount,
                      unitPrice: getActiveUnitPrice('plus'),
                      monthlyListPrice: PLAN_MONTHLY_PRICES.plus,
                      accent: 'bg-orange-50 text-brand-orange border-orange-200'
                    },
                    {
                      key: 'pro' as const,
                      title: 'Listco Pro',
                      subtitle: 'Sınırsız · Tüm Ağ + Ayda 2 Havalimanı Lounge',
                      count: proCount,
                      setCount: setProCount,
                      unitPrice: getActiveUnitPrice('pro'),
                      monthlyListPrice: PLAN_MONTHLY_PRICES.pro,
                      accent: 'bg-slate-900 text-amber-300 border-amber-400/40'
                    }
                  ].map((row) => (
                    <div
                      key={row.key}
                      className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                        row.count > 0
                          ? 'border-slate-300 bg-slate-50/70'
                          : 'border-slate-200 bg-white opacity-75'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${row.accent}`}>
                            {row.key === 'pro' && <Crown className="w-3 h-3 inline mr-1 -mt-0.5" />}
                            {row.title}
                          </span>
                          <span className="font-display text-sm font-extrabold text-slate-900">
                            {formatPrice(row.unitPrice)}
                            <span className="text-[11px] font-normal text-slate-500"> / kişi</span>
                          </span>
                          {isAnnualBilling && (
                            <span className="text-[11px] text-slate-400 line-through">
                              {formatPrice(row.monthlyListPrice)}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500">{row.subtitle}</p>
                      </div>

                      {/* Stepper Controls */}
                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white overflow-hidden">
                          <button
                            type="button"
                            onClick={() => adjustCount(row.setCount, -1)}
                            disabled={row.count === 0}
                            aria-label={`${row.title} azalt`}
                            className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-35 transition-colors cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <input
                            type="number"
                            min={0}
                            max={500}
                            value={row.count}
                            onChange={(e) =>
                              row.setCount(Math.max(0, Math.min(500, Number(e.target.value) || 0)))
                            }
                            aria-label={`${row.title} kişi sayısı`}
                            className="w-14 h-10 text-center font-display font-extrabold text-sm text-slate-900 border-x border-slate-200 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => adjustCount(row.setCount, 1)}
                            aria-label={`${row.title} artır`}
                            className="w-10 h-10 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="w-24 text-right">
                          <span className="text-[10px] text-slate-400 block">Ara Tutar</span>
                          <span className="font-display text-xs font-extrabold text-slate-900">
                            {formatPrice(row.count * row.unitPrice)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Volume Discount Tier Indicator */}
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <Percent className="w-4 h-4 text-emerald-600 shrink-0" />
                    {volumeDiscountPercent === 15
                      ? '25+ kişi kurumsal hacim indirimi (%15) aktif.'
                      : volumeDiscountPercent === 10
                      ? '10+ kişi kurumsal hacim indirimi (%10) aktif. 25+ kişide %15 olur.'
                      : '10+ kişide %10, 25+ kişide %15 kurumsal hacim indirimi uygulanır.'}
                  </span>
                  <span className="font-mono font-bold text-emerald-700 shrink-0">
                    Para Birimi: {currency}
                  </span>
                </div>
              </div>
            ) : (
              /* 2B. INDIVIDUAL PLAN SELECTOR */
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Abonelik Paketi Seçin
                  </h3>
                  <span className="text-xs text-slate-400">Para Birimi: {currency}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    {
                      tier: 'standart' as PassTier,
                      title: 'Listco Standart',
                      price: getActiveUnitPrice('standart'),
                      badge: '8 Gün/Ay',
                      desc: 'Standart Ağ şubeleri'
                    },
                    {
                      tier: 'plus' as PassTier,
                      title: 'Listco Plus',
                      price: getActiveUnitPrice('plus'),
                      badge: 'Popüler',
                      desc: '15 gün + 2 saat toplantı'
                    },
                    {
                      tier: 'pro' as PassTier,
                      title: 'Listco Pro',
                      price: getActiveUnitPrice('pro'),
                      badge: 'Sınırsız',
                      desc: 'Tüm ağ + 2 Lounge'
                    },
                    {
                      tier: 'nomad' as PassTier,
                      title: 'Nomad Weekly',
                      price: PLAN_MONTHLY_PRICES.nomad,
                      badge: '7 Gün',
                      desc: 'Taahhütsüz haftalık'
                    }
                  ].map((plan) => (
                    <button
                      type="button"
                      key={plan.tier}
                      onClick={() => setSelectedPlanTier(plan.tier)}
                      className={`p-4 rounded-xl border transition-all text-left flex flex-col justify-between cursor-pointer ${
                        selectedPlanTier === plan.tier
                          ? 'border-brand-orange bg-orange-50/50 ring-2 ring-brand-orange'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="font-display text-xs font-bold text-slate-900">
                            {plan.title}
                          </span>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full text-brand-orange bg-orange-100/70 shrink-0">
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
                          {plan.tier === 'nomad' ? ' /7 gün' : ' /ay'}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Billing Cycle */}
            {!isNomadPlan ? (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900">Faturalandırma Dönemi</h4>
                  <p className="text-xs text-slate-500">Yıllık peşin ödemede %15 dönem avantajı uygulanır.</p>
                </div>
                <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setIsAnnualBilling(false)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      !isAnnualBilling ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Aylık
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAnnualBilling(true)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                      isAnnualBilling ? 'bg-brand-orange text-white shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    <span>Yıllık Peşin</span>
                    <span className="text-[10px] bg-white/20 px-1 rounded">%15</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-indigo-50/70 border border-indigo-200 p-4 rounded-2xl flex items-center gap-3 text-xs text-indigo-900">
                <Compass className="w-5 h-5 text-indigo-600 shrink-0" />
                <div>
                  <strong className="font-bold">Nomad Weekly Pass:</strong> 7 gün boyunca Standart + Plus ağda taahhütsüz sınırsız kullanım paketidir.
                </div>
              </div>
            )}

            {/* 4. Contact Information */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-brand-orange" />
                  <span>İletişim Bilgileri</span>
                </h3>
                <span className="text-[11px] text-slate-400">* Zorunlu</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Ad Soyad *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Adınız ve soyadınız"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    E-Posta Adresi *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="ornek@sirketiniz.com"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Telefon Numarası *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Not
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Başlangıç tarihi veya özel notunuz"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Corporate Billing Details */}
            {checkoutMode === 'corporate' && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <FileText className="w-4 h-4 text-brand-orange" />
                  <span>Fatura Bilgileri</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Şirket Unvanı *
                    </label>
                    <input
                      type="text"
                      required
                      value={companyTitle}
                      onChange={(e) => setCompanyTitle(e.target.value)}
                      placeholder="Örn: ABC Teknoloji A.Ş."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Vergi Dairesi ve No
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={taxOffice}
                        onChange={(e) => setTaxOffice(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
                        placeholder="Vergi Dairesi"
                      />
                      <input
                        type="text"
                        value={taxNumber}
                        onChange={(e) => setTaxNumber(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none font-mono"
                        placeholder="Vergi No"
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
                    placeholder="Mahalle, cadde, bina no, ilçe / il"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* 6. Payment Preference */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="font-display text-base font-bold text-slate-900">
                Ödeme Tercihi
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('proforma_request')}
                  className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2.5 transition-all min-h-[44px] cursor-pointer ${
                    paymentMethod === 'proforma_request'
                      ? 'border-brand-orange bg-orange-50/50 text-slate-900 ring-1 ring-brand-orange'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <FileText className="w-4 h-4 text-brand-orange shrink-0" />
                  <span>Teklif Talebi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2.5 transition-all min-h-[44px] cursor-pointer ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-brand-orange bg-orange-50/50 text-slate-900 ring-1 ring-brand-orange'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Building className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Banka Havalesi</span>
                </button>
              </div>

              {paymentMethod === 'proforma_request' ? (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  Talebiniz oluşturulduğunda size özel bir <strong className="text-slate-900">Referans Numarası</strong> atanır. Ekibimiz aynı iş günü içinde resmi proforma ve aktivasyon bağlantınızı iletir.
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <span className="font-bold text-slate-800">Banka Hesap Bilgileri</span>
                    <button
                      type="button"
                      onClick={() => setShowProformaModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-black text-white text-[11px] font-bold rounded-lg transition-colors self-start sm:self-auto"
                    >
                      <FileText className="w-3.5 h-3.5 text-brand-orange" />
                      <span>Proforma Önizle</span>
                    </button>
                  </div>

                  <div className="p-3 bg-white rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-slate-900">Garanti BBVA - Maslak Ticari Şubesi</p>
                      <p className="font-mono text-slate-700 text-[11px]">TR89 0006 2000 0001 2345 6789 01</p>
                      <p className="text-[10px] text-slate-500">Alıcı: listco.work Teknoloji A.Ş.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyIban('TR89 0006 2000 0001 2345 6789 01', 'Garanti BBVA')}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded text-[11px] inline-flex items-center gap-1 self-start sm:self-auto"
                    >
                      {copiedIban === 'Garanti BBVA' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedIban === 'Garanti BBVA' ? 'Kopyalandı' : 'IBAN Kopyala'}</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500">
                    Ödeme açıklamasına <strong className="text-slate-800 font-mono">#{activeReferenceNo}</strong> referans kodunu yazabilirsiniz.
                  </p>
                </div>
              )}

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {formError}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Order Summary Sidebar (5 cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Sipariş Özeti
                </h3>
                <span className="text-xs font-bold text-slate-500">
                  {totalSeats} Kişi
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {activeItems.length === 0 ? (
                  <p className="text-slate-400 text-center py-3">Henüz paket adedi seçilmedi.</p>
                ) : (
                  <div className="space-y-2 pb-2 border-b border-slate-100">
                    {activeItems.map((item) => (
                      <div key={item.tier} className="flex items-center justify-between gap-2 text-slate-700">
                        <span className="truncate font-medium">
                          {item.tierLabel} · {item.count} Kişi
                        </span>
                        <span className="font-semibold text-slate-900 shrink-0">
                          {formatPrice(item.count * item.unitPrice)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {volumeDiscountPercent > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl font-semibold">
                    <span className="flex items-center gap-1.5">
                      <Percent className="w-3.5 h-3.5" />
                      Kurumsal Hacim İndirimi · %{volumeDiscountPercent}
                    </span>
                    <span>-{formatPrice(volumeDiscountAmount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-slate-600">
                  <span>Ara Toplam</span>
                  <span className="font-semibold text-slate-800">{formatPrice(netSubtotal)}</span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>KDV %20</span>
                  <span className="font-semibold text-slate-800">{formatPrice(vatAmount)}</span>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                  <div>
                    <span className="font-display text-base font-extrabold text-slate-900 block">
                      Genel Toplam
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {isNomadPlan
                        ? '7 Günlük'
                        : isAnnualBilling
                        ? 'Yıllık Peşin · Aylık Tutar'
                        : 'Aylık Plan'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-display text-2xl font-black text-brand-orange">
                      {formatPrice(grandTotal)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Aynı iş günü aktivasyon</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Dilediğiniz ay paket ve kullanıcı güncellemesi</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Türkiye genelindeki anlaşmalı şubelerde geçerli</span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="submit"
                  disabled={isProcessing || totalSeats === 0}
                  className="w-full py-4 rounded-xl bg-slate-900 hover:bg-black disabled:opacity-50 text-white font-display text-sm font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all min-h-[44px] cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Gönderiliyor...</span>
                  ) : (
                    <>
                      <FileText className="w-4 h-4 text-brand-orange" />
                      <span>
                        {checkoutMode === 'corporate' ? 'Teklif Talebi Gönder' : 'Başvuruyu Gönder'}
                      </span>
                      <ArrowRight className="w-4 h-4 text-brand-orange" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={totalSeats === 0}
                  onClick={() => setShowProformaModal(true)}
                  className="w-full py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 disabled:opacity-50 text-slate-700 font-display text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Proforma Önizle</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Proforma Preview Modal */}
      {showProformaModal && (
        <ProformaPreviewModal
          referenceNo={activeReferenceNo}
          todayDateStr={todayDateStr}
          dueDateStr={dueDateStr}
          companyTitle={companyTitle || contactName || 'Kurumsal Müşteri'}
          billingAddress={billingAddress}
          taxOffice={taxOffice}
          taxNumber={taxNumber}
          contactName={contactName || 'Yetkili Kişi'}
          items={activeItems}
          isAnnualBilling={isAnnualBilling && !isNomadPlan}
          isNomadPlan={isNomadPlan}
          volumeDiscountPercent={volumeDiscountPercent}
          volumeDiscountAmount={volumeDiscountAmount}
          netSubtotal={netSubtotal}
          vatAmount={vatAmount}
          grandTotal={grandTotal}
          currency={currency}
          formatPrice={formatPrice}
          onPrint={handlePrintProforma}
          onClose={() => setShowProformaModal(false)}
        />
      )}
    </div>
  );
};

interface ProformaModalProps {
  referenceNo: string;
  todayDateStr: string;
  dueDateStr: string;
  companyTitle: string;
  billingAddress: string;
  taxOffice: string;
  taxNumber: string;
  contactName: string;
  items: OrderLineItem[];
  isAnnualBilling: boolean;
  isNomadPlan: boolean;
  volumeDiscountPercent: number;
  volumeDiscountAmount: number;
  netSubtotal: number;
  vatAmount: number;
  grandTotal: number;
  currency: string;
  formatPrice: (amountInTRY: number) => string;
  onPrint: () => void;
  onClose: () => void;
}

const ProformaPreviewModal: React.FC<ProformaModalProps> = ({
  referenceNo,
  todayDateStr,
  dueDateStr,
  companyTitle,
  billingAddress,
  taxOffice,
  taxNumber,
  contactName,
  items,
  isAnnualBilling,
  isNomadPlan,
  volumeDiscountPercent,
  volumeDiscountAmount,
  netSubtotal,
  vatAmount,
  grandTotal,
  currency,
  formatPrice,
  onPrint,
  onClose
}) => {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 print:p-0 print:bg-white print:fixed print:inset-0"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden print:border-none print:shadow-none print:rounded-none"
      >
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-orange" />
            <span className="font-display font-bold text-sm">
              Proforma Teklif Özeti (#{referenceNo})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrint}
              className="px-4 py-1.5 bg-brand-orange hover:bg-orange-600 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>PDF Kaydet / Yazdır</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-10 space-y-6 text-slate-800 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white font-black text-base flex items-center justify-center">
                  <span className="text-brand-orange">L</span>
                </div>
                <span className="font-display text-2xl font-black text-slate-900 tracking-tight">
                  listco<span className="text-brand-orange">.work</span>
                </span>
              </div>
              <p className="text-xs font-bold text-slate-700">listco.work Teknoloji ve Çalışma Alanları A.Ş.</p>
              <p className="text-[11px] text-slate-500">Büyükdere Cad. No:199, Levent 199 Plaza, Şişli / İstanbul</p>
              <p className="text-[11px] text-slate-500">info@listco.work · +90 534 826 65 70</p>
            </div>

            <div className="sm:text-right space-y-1">
              <span className="inline-block px-3 py-1 bg-slate-900 text-white font-display font-extrabold text-xs tracking-wider uppercase rounded">
                PROFORMA FATURA
              </span>
              <p className="text-xs font-mono font-bold text-slate-900 pt-1">Ref No: #{referenceNo}</p>
              <p className="text-[11px] text-slate-500">Düzenleme Tarihi: {todayDateStr}</p>
              <p className="text-[11px] text-slate-500">Geçerlilik Tarihi: {dueDateStr}</p>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                ALICI FİRMA / MÜŞTERİ
              </span>
              <p className="font-bold text-slate-900 text-sm">{companyTitle}</p>
              {billingAddress && <p className="text-slate-600 mt-0.5">{billingAddress}</p>}
            </div>
            <div className="sm:text-right space-y-1">
              {taxOffice && (
                <p>
                  <span className="text-slate-400">Vergi Dairesi:</span> <strong>{taxOffice}</strong>
                </p>
              )}
              {taxNumber && (
                <p>
                  <span className="text-slate-400">Vergi No:</span> <strong className="font-mono">{taxNumber}</strong>
                </p>
              )}
              <p>
                <span className="text-slate-400">Yetkili:</span> <strong>{contactName}</strong>
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b-2 border-slate-900 text-[11px] font-bold text-slate-700 uppercase">
                  <th className="py-2.5 pr-3">Paket</th>
                  <th className="py-2.5 px-3 text-center">Kişi</th>
                  <th className="py-2.5 px-3 text-right">Birim Fiyat</th>
                  <th className="py-2.5 pl-3 text-right">Tutar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((item) => (
                  <tr key={item.tier}>
                    <td className="py-3.5 pr-3">
                      <p className="font-bold text-slate-900">{item.tierLabel}</p>
                      <p className="text-[11px] text-slate-500">
                        {isNomadPlan
                          ? '7 Günlük Tek Seferlik'
                          : isAnnualBilling
                          ? 'Yıllık Peşin Plan · Aylık Eşdeğer'
                          : 'Aylık Esnek Plan'}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-center font-bold">{item.count}</td>
                    <td className="py-3.5 px-3 text-right">{formatPrice(item.unitPrice)}</td>
                    <td className="py-3.5 pl-3 text-right font-bold text-slate-900">
                      {formatPrice(item.count * item.unitPrice)}
                    </td>
                  </tr>
                ))}
                {volumeDiscountAmount > 0 && (
                  <tr className="bg-emerald-50/50">
                    <td colSpan={3} className="py-2.5 pr-3 text-emerald-800 font-semibold">
                      Kurumsal Hacim İndirimi (%{volumeDiscountPercent})
                    </td>
                    <td className="py-2.5 pl-3 text-right font-bold text-emerald-700">
                      -{formatPrice(volumeDiscountAmount)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full sm:w-80 space-y-2 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between text-slate-600">
                <span>Ara Toplam</span>
                <span className="font-semibold">{formatPrice(netSubtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>KDV %20</span>
                <span className="font-semibold">{formatPrice(vatAmount)}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-300">
                <span>GENEL TOPLAM ({currency})</span>
                <span className="text-brand-orange">{formatPrice(grandTotal)}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-500">
            <p className="font-bold text-slate-800 mb-1">Banka Hesap Bilgileri (Alıcı: listco.work Teknoloji A.Ş.)</p>
            <p className="font-mono text-slate-700">Garanti BBVA Maslak Ticari: TR89 0006 2000 0001 2345 6789 01</p>
          </div>
        </div>
      </div>
    </div>
  );
};
