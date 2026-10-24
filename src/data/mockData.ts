import { Venue, UserProfile, HotDeal, PricingPlan } from '../types';
import { TURKEY_COWORKING_VENUES } from '../services/seedData';

export const CURRENT_USER: UserProfile = {
  id: 'usr_emre_yilmaz',
  name: 'Emre Yılmaz',
  email: 'emre.yilmaz@techventures.co',
  company: 'TechVentures A.Ş.',
  role: 'member',
  membershipTier: 'premium',
  membershipStatus: 'active',
  dailyPassRemaining: 18,
  totalDailyQuota: 30,
  coffeeQuotaToday: 2,
  communityPoints: 1450,
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
};

export const MOCK_VENUES: Venue[] = TURKEY_COWORKING_VENUES;

export const MOCK_HOT_DEALS: HotDeal[] = [
  {
    id: 'deal_1',
    venueId: 'venue_workinton_levent_199',
    venueName: 'Workinton Levent 199',
    category: 'Son Dakika Boş Masa',
    dealType: 'Günlük Hot-Desk',
    discountPercent: 40,
    originalPrice: 650,
    discountedPrice: 390,
    unit: 'günlük',
    remainingSeconds: 4320,
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80',
    tag: '⚡ Anında Turnike Geçişi'
  },
  {
    id: 'deal_2',
    venueId: 'venue_kolektif_maslak_no1',
    venueName: 'Kolektif House Maslak No:1',
    category: 'Sessiz Kabin Fırsatı',
    dealType: '2 Saatlik Focus Pod',
    discountPercent: 35,
    originalPrice: 640,
    discountedPrice: 416,
    unit: '2 saatlik paket',
    remainingSeconds: 2840,
    imageUrl: 'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=600&q=80',
    tag: '🎯 Yüksek Odak'
  },
  {
    id: 'deal_3',
    venueId: 'venue_odtu_cozone',
    venueName: 'ODTÜ Teknokent CoZone',
    category: 'Ar-Ge Toplantı Odası',
    dealType: '8 Kişilik Ar-Ge Salonu',
    discountPercent: 25,
    originalPrice: 2800,
    discountedPrice: 2100,
    unit: 'yarım gün',
    remainingSeconds: 6100,
    imageUrl: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=600&q=80',
    tag: '🚀 DeepTech Ekosistemi'
  }
];

export const MOCK_PRICING_PLANS: PricingPlan[] = [
  {
    id: 'plan_nomad',
    name: 'Nomad Weekly Pass',
    badge: 'DIGITAL NOMAD',
    monthlyPrice: 1250,
    usdPrice: 39,
    eurPrice: 35,
    isWeekly: true,
    billingPeriodText: '7 gün geçerli',
    targetAudience: 'Global Gezginler, Dijital Göçebeler ve Şehre Kısa Süreli Gelenler',
    description: '7 gün boyunca kesintisiz geçerli, Türkiye genelinde 250+ anlaşmalı şubede sınırsız turnike geçişi.',
    features: [
      '7 gün boyunca tüm şubelere sınırsız giriş',
      'Tüm Türkiye genelinde 250+ prestijli ortak alan',
      'Anında taranabilir mobil turnike QR ve PIN kodu',
      'Her gün 2 adet ücretsiz taze barista kahvesi',
      '1000 Mbps simetrik gigabit fiber internet',
      'İngilizce & Türkçe 7/24 concierge desteği',
      'Sıfır depozito, taahhütsüz tek seferlik ödeme'
    ],
    excludedFeatures: [
      'Toplantı odası rezervasyon kredisi',
      'Yasal şirket adresi tescili'
    ],
    ctaText: 'Nomad Pass Satın Al'
  },
  {
    id: 'plan_starter',
    name: 'Flexi Pass (Hafif Çalışan)',
    badge: 'AYDA 5 GÜN',
    monthlyPrice: 1650,
    usdPrice: 49,
    eurPrice: 45,
    billingPeriodText: 'aylık',
    targetAudience: 'Freelancerlar ve haftada 1-2 gün evden kaçmak isteyenler',
    description: 'Türkiye genelinde standart ortak çalışma alanlarında ayda 5 tam gün serbest masa hakkı.',
    features: [
      'Ayda 5 gün tüm standart lokasyonlara giriş',
      'Yüksek hızlı fiber Wi-Fi & elektrik altyapısı',
      'Sınırsız çay, filtre kahve ve su ikramı',
      'Telefon ve zoom kabinlerine serbest erişim',
      'Mobil QR ile insan eline değmeden anında giriş'
    ],
    excludedFeatures: [
      'Toplantı odası rezervasyon kredisi',
      'Özel barista kahve ikramı',
      'Otel lounge ve premium plazalara erişim'
    ],
    ctaText: 'Flexi Pass Başlat'
  },
  {
    id: 'plan_standard',
    name: 'Standart Listco Pass',
    badge: 'EN POPÜLER',
    highlighted: true,
    monthlyPrice: 3850,
    usdPrice: 115,
    eurPrice: 105,
    billingPeriodText: 'aylık',
    targetAudience: 'Hibrit çalışan profesyoneller ve dinamik saha ekipleri',
    description: 'Ayda 15 gün boyunca yüzlerce coworking lokasyonunda dilediğiniz masaya geçin ve çalışın.',
    features: [
      'Ayda 15 gün sınırsız lokasyon geçişi',
      'Her gün 2 adet taze barista kahvesi',
      'Aylık 2 saat ücretsiz toplantı odası kredisi',
      'İstanbul, Ankara, İzmir tüm şubelerde geçerli',
      'Sessiz akustik kabinlerde öncelikli rezervasyon',
      'Canlı turnike QR ve anında masaya geçiş'
    ],
    excludedFeatures: [
      '5 Yıldızlı otel lounge ve executive club erişimi'
    ],
    ctaText: 'Standart Pass Seç'
  },
  {
    id: 'plan_premium',
    name: 'Premium All-Access Pass',
    badge: 'SINIRSIZ ERİŞİM',
    monthlyPrice: 6200,
    usdPrice: 185,
    eurPrice: 170,
    billingPeriodText: 'aylık',
    targetAudience: 'C-Level yöneticiler, kurucular ve yoğun seyahat eden ekipler',
    description: 'Sınırsız gün! 5 yıldızlı otel loungeları, plazalar ve VIP toplantı odaları dahil tam yetki.',
    features: [
      'Ayda 30 gün sınırsız her gün giriş',
      'Tüm Premium lokasyonlar (Swissôtel, Ferko Signature vb.)',
      'Sınırsız Barista kahve & gurme ikramlar',
      'Aylık 6 saat VIP toplantı odası kredisi',
      'Öncelikli kapalı otopark & vale indirimi',
      'Özel misafir getirme hakkı (aylık 3 gün)',
      'Konsiyerj desteği ve etkinlik alanlarına davetiye'
    ],
    ctaText: 'Premium Pass Satın Al'
  }
];
