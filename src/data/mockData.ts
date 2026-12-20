import { Venue, HotDeal, PricingPlan } from '../types';
import { MASTER_TURKEY_VENUES } from './masterTurkeyVenues';

export const DEFAULT_USER_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

// Single Source of Truth for Turkey venues catalog (fallback before Firestore snapshot arrives)
export const MOCK_VENUES: Venue[] = MASTER_TURKEY_VENUES;

export const MOCK_HOT_DEALS: HotDeal[] = [
  {
    id: 'deal_1',
    venueId: 'venue_workinton_levent_199',
    venueName: 'Workinton Levent 199',
    category: 'Günlük Çalışma Masası',
    dealType: 'Günlük Hot-Desk',
    discountPercent: 40,
    originalPrice: 650,
    discountedPrice: 390,
    unit: 'günlük',
    remainingSeconds: 4320,
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
    tag: 'Listco Pass Geçerli'
  },
  {
    id: 'deal_2',
    venueId: 'venue_kolektif_maslak_no1',
    venueName: 'Kolektif House Maslak No:1',
    category: 'Sessiz Çalışma Alanı',
    dealType: '2 Saatlik Focus Kabini',
    discountPercent: 35,
    originalPrice: 640,
    discountedPrice: 416,
    unit: '2 saatlik paket',
    remainingSeconds: 2840,
    imageUrl: 'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=600&q=80',
    tag: 'Akustik Kabin'
  },
  {
    id: 'deal_3',
    venueId: 'venue_odtu_cozone',
    venueName: 'ODTÜ Teknokent CoZone',
    category: 'Toplantı Odası',
    dealType: '8 Kişilik Toplantı Salonu',
    discountPercent: 25,
    originalPrice: 2800,
    discountedPrice: 2100,
    unit: 'yarım gün',
    remainingSeconds: 6100,
    imageUrl: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=600&q=80',
    tag: 'Kurumsal Sunum'
  }
];

export const MOCK_PRICING_PLANS: PricingPlan[] = [
  {
    id: 'plan_standart',
    name: 'Listco Standart',
    badge: 'AYDA 8 GÜN',
    monthlyPrice: 2990,
    annualMonthlyPrice: 2540,
    usdPrice: 89,
    eurPrice: 82,
    billingPeriodText: 'aylık',
    targetAudience: 'Haftada 1–2 gün ofis ortamına ihtiyaç duyan hibrit çalışanlar.',
    description: 'Ayda 8 gün Standart Ağ (eOfis, CoZone, Withco ve anlaşmalı yerel şubeler) erişimi.',
    features: [
      'Ayda 8 gün Standart Ağ erişimi (eOfis, CoZone, Withco ve yerel şubeler)',
      'Yüksek hızlı fiber Wi-Fi altyapısı',
      'Sınırsız çay ve filtre kahve ikramı',
      'Mobil QR ile hızlı giriş'
    ],
    excludedFeatures: [
      'Plus & Pro şubeler',
      'Toplantı odası kredisi',
      'Havalimanı lounge erişimi'
    ],
    ctaText: 'Listco Standart Seç'
  },
  {
    id: 'plan_plus',
    name: 'Listco Plus',
    badge: 'AYDA 15 GÜN',
    highlighted: true,
    monthlyPrice: 4490,
    annualMonthlyPrice: 3815,
    usdPrice: 135,
    eurPrice: 124,
    billingPeriodText: 'aylık',
    targetAudience: 'Aktif hibrit çalışanlar, saha satış ekipleri ve girişimciler.',
    description: 'Standart + Plus Ağ dahil tüm ana iş merkezlerinde ayda 15 gün esnek çalışma.',
    features: [
      'Ayda 15 gün Standart + Plus Ağ (Workinton, Kolektif House, JustWork dahil)',
      'Aylık 2 saat toplantı odası kredisi',
      'Aylık 1 gün misafir davet hakkı',
      'Günde 1 barista kahve ikramı',
      'Sessiz çalışma kabinleri'
    ],
    excludedFeatures: [
      'Pro plazalar ve havalimanı lounge erişimi'
    ],
    ctaText: 'Listco Plus Seç'
  },
  {
    id: 'plan_pro',
    name: 'Listco Pro',
    badge: 'SINIRSIZ + LOUNGE',
    monthlyPrice: 7990,
    annualMonthlyPrice: 6790,
    usdPrice: 239,
    eurPrice: 219,
    billingPeriodText: 'aylık',
    targetAudience: 'Kurucular, üst düzey yöneticiler ve sık seyahat eden kurumsal ekipler.',
    description: 'Ayda 30 gün sınırsız erişim, Pro plazalar ve havalimanı lounge ayrıcalıkları.',
    features: [
      'Ayda 30 gün Sınırsız Erişim (Standart + Plus + Pro Ağ: Assembly, Han Spaces ve otel lobileri)',
      'Ayda 2 Havalimanı Lounge Girişi (IST, SAW, ESB, ADB ve global lounge’lar)',
      'Aylık 5 saat toplantı odası kredisi',
      'Aylık 3 gün misafir davet hakkı',
      'Sınırsız barista kahve ikramı',
      'Öncelikli otopark ve vale avantajları'
    ],
    ctaText: 'Listco Pro Seç'
  },
  {
    id: 'plan_nomad',
    name: 'Nomad Weekly Pass',
    badge: '7 GÜN',
    monthlyPrice: 1950,
    usdPrice: 59,
    eurPrice: 54,
    isWeekly: true,
    billingPeriodText: '7 gün geçerli',
    targetAudience: 'Kısa süreli iş seyahati ve Türkiye ziyaretleri için taahhütsüz erişim.',
    description: '7 gün boyunca Standart + Plus ağda taahhütsüz sınırsız çalışma imkanı.',
    features: [
      '7 gün boyunca Standart + Plus ağda sınırsız giriş',
      'Mobil QR ile hızlı resepsiyon girişi',
      'Yüksek hızlı fiber Wi-Fi ve sıcak içecek ikramı',
      'Taahhütsüz ve depozitosuz tek seferlik kullanım'
    ],
    ctaText: 'Nomad Pass Başlat'
  }
];
