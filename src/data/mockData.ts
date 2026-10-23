import { Venue, UserProfile, HotDeal, PricingPlan } from '../types';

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
  avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDwDvqiutMGf0jQPr0Z51OqrdIr8fASXXqBmiQ7dESj6uKKbzKoj7r6iiZHy7ErNlD5nXPg6rk8E7ZVB_WYmufL5TVE013xoau7Z_YF-NO_WeQQaVFNQ2DJ0hTJ3n9lUk-0ccWUGfynUXhMIsko9RT4pp7GhU-Fg8VqyAZRX8qNPSLMzFvIICPBR_Vfbb9hg9UZWgrjqvTakctDDpCKPi4Gvbx9WAHfyhu1Siq2ipwIYvBD9Qg5PmI9'
};

export const MOCK_VENUES: Venue[] = [
  {
    id: 'venue_workinton_levent_199',
    slug: 'workinton-levent-199',
    name: 'Workinton Levent 199',
    city: 'İstanbul',
    district: 'Levent',
    address: 'Büyükdere Cad. No:199, Levent 199 Plaza Kat:4, Şişli / İstanbul',
    shortLocation: 'Levent · M2 Metro 1 dk',
    rating: 4.9,
    reviewCount: 324,
    verifiedPartner: true,
    availableHotDesks: 14,
    totalHotDesks: 45,
    currentOccupancyRate: 68,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 940,
    noiseLevelDb: 42,
    metroDistanceText: 'Levent M2 Metro İstasyonu 80m',
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCks1Uu01B3J4lWb13RzF17oN3dJ_pP0p2Bq2n-iB0-5Y9oE6-19TfK3e_kL0p-7PzH4f1t9v0w1u8s3r2q6x5y4z1',
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCks1Uu01B3J4lWb13RzF17oN3dJ_pP0p2Bq2n-iB0-5Y9oE6-19TfK3e_kL0p-7PzH4f1t9v0w1u8s3r2q6x5y4z1',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC7zR9V1b8l0P5t_w3s4X2y1Z0q8n9k7j5h3g2f1e0d-9c8b7a6_5x4w3v2u1t0s9r8q7p6o5n4m3l2k1j0i9',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAx8q1Z0p9O8n7M6l5K4j3H2g1F0e9D8c7B6a5_4z3y2x1w0v9u8t7s6r5q4p3o2n1m0l9k8j7i6h5g4f3e2d1c0b'
    ],
    perks: ['Sınırsız Espresso', '1000 Mbps Fiber', 'Akustik Telefon Kabinleri', 'Panoramik Boğaz & Şehir Manzarası'],
    hourlyMeetingPrice: 450,
    dailyGuestPrice: 550,
    coordinates: {
      lat: 41.0782,
      lng: 29.0125,
      xPercent: 54,
      yPercent: 38
    },
    openHours: '08:00 - 22:00 (Hafta sonu 09:00 - 19:00)',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    subUnits: [
      {
        id: 'sub_levent_hotdesk',
        name: 'Açık Alan Ergonomik Hot-Desk',
        type: 'hotdesk',
        capacity: 45,
        includedInPass: true,
        passTypes: ['starter', 'standard', 'premium'],
        features: ['Herman Miller Aeron Koltuk', 'Type-C & 220V Prizi', 'Doğal Gün Işığı'],
        imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCks1Uu01B3J4lWb13RzF17oN3dJ_pP0p2Bq2n-iB0-5Y9oE6-19TfK3e_kL0p-7PzH4f1t9v0w1u8s3r2q6x5y4z1'
      },
      {
        id: 'sub_levent_focus_pod',
        name: 'Sessiz Odak & Toplantı Kabini (1-2 Kişilik)',
        type: 'meeting',
        capacity: 2,
        hourlyPrice: 320,
        includedInPass: true,
        passTypes: ['standard', 'premium'],
        features: ['38dB Ses Yalıtımı', 'Havalandırma', 'Halka Işık Monitör Entegrasyonu'],
        imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7zR9V1b8l0P5t_w3s4X2y1Z0q8n9k7j5h3g2f1e0d-9c8b7a6_5x4w3v2u1t0s9r8q7p6o5n4m3l2k1j0i9'
      },
      {
        id: 'sub_levent_boardroom',
        name: 'Bosphorus VIP Yönetim Kurulu Odası (12 Kişi)',
        type: 'meeting',
        capacity: 12,
        hourlyPrice: 950,
        includedInPass: false,
        passTypes: ['premium'],
        features: ['4K Logitech Rally Konferans Sistemi', 'Elektronik Beyaz Tahta', 'Özel Garson Servisi'],
        imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAx8q1Z0p9O8n7M6l5K4j3H2g1F0e9D8c7B6a5_4z3y2x1w0v9u8t7s6r5q4p3o2n1m0l9k8j7i6h5g4f3e2d1c0b'
      }
    ],
    reviews: [
      {
        id: 'rev_1',
        userName: 'Zeynep Aktaş',
        userRoleTitle: 'Senior Product Lead · Getir',
        rating: 5,
        date: '2 gün önce',
        comment: 'QR ile kapıdan geçiş saniyeler sürdü. İnternet hızı inanılmaz (900+ Mbps), toplantı kabinlerinin akustik yalıtımı harika. Kesinlikle Levent hattındaki en konforlu alan.',
        isListcoVerified: true,
        source: 'listco'
      },
      {
        id: 'rev_2',
        userName: 'Canberk Öz',
        userRoleTitle: 'Staff Frontend Engineer',
        rating: 5,
        date: '1 hafta önce',
        comment: 'Barista kahvesi gerçekten üçüncü nesil kahve dükkanları kalitesinde. Ergonomik sandalyeler tüm gün çalışırken bel ağrısı yapmıyor.',
        isListcoVerified: true,
        source: 'listco'
      }
    ],
    contactPerson: {
      name: 'Melis Yılmaz',
      title: 'Topluluk & Operasyon Sorumlusu',
      phoneOrExtension: 'Dahili: 104 / Kat 2 Resepsiyon',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
    },
    activeCampaign: {
      id: 'camp_1',
      badge: 'Şubeye Özel',
      title: 'Toplantı Odalarında %25 Ekstra İndirim!',
      description: 'Bugün 14:00 - 17:00 arası rezerve edilen Bosphorus Suite odasında tüm ikramlar ücretsiz.',
      validUntil: "Bugün 18:00'e kadar"
    },
    upcomingEvents: [
      {
        id: 'ev_1',
        title: 'Yapay Zeka Girişimcileri Kahve Buluşması',
        dateText: 'Bugün · 17:00',
        category: 'Networking',
        speakerOrHost: 'TechVentures Hub',
        freeForMembers: true,
        remainingSpots: 7
      }
    ],
    lumaEvents: [
      {
        id: 'luma_1',
        title: 'AI Founder & CTO Meetup İstanbul',
        dateText: 'Bu Akşam · 18:30',
        lumaUrl: 'https://lu.ma/ai-founder-istanbul',
        category: 'Tech & AI',
        remainingSpots: 8,
        highlightText: "🔥 Bu Akşam 18:30'da AI Founder Meetup (Luma)"
      }
    ]
  },
  {
    id: 'venue_kolektif_maslak',
    slug: 'kolektif-house-maslak',
    name: 'Kolektif House Maslak',
    city: 'İstanbul',
    district: 'Maslak',
    address: 'Ahi Evran Cad. No:6, Maslak No:1 Plaza Kat:2-3, Sarıyer / İstanbul',
    shortLocation: 'Maslak · İTÜ Ayazağa 3 dk',
    rating: 4.8,
    reviewCount: 289,
    verifiedPartner: true,
    availableHotDesks: 8,
    totalHotDesks: 38,
    currentOccupancyRate: 79,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 820,
    noiseLevelDb: 46,
    metroDistanceText: 'İTÜ Ayazağa Metro 250m',
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7zR9V1b8l0P5t_w3s4X2y1Z0q8n9k7j5h3g2f1e0d-9c8b7a6_5x4w3v2u1t0s9r8q7p6o5n4m3l2k1j0i9',
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC7zR9V1b8l0P5t_w3s4X2y1Z0q8n9k7j5h3g2f1e0d-9c8b7a6_5x4w3v2u1t0s9r8q7p6o5n4m3l2k1j0i9',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCks1Uu01B3J4lWb13RzF17oN3dJ_pP0p2Bq2n-iB0-5Y9oE6-19TfK3e_kL0p-7PzH4f1t9v0w1u8s3r2q6x5y4z1'
    ],
    perks: ['Canlı Topluluk Etkinlikleri', 'Pet Friendly', 'Açık Teras Bahçesi', 'Taze Meyve Suları'],
    hourlyMeetingPrice: 420,
    dailyGuestPrice: 500,
    coordinates: {
      lat: 41.1114,
      lng: 29.0203,
      xPercent: 62,
      yPercent: 22
    },
    openHours: '08:30 - 21:00',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    subUnits: [
      {
        id: 'sub_maslak_hotdesk',
        name: 'Geniş Ahşap Hot-Desk Masaları',
        type: 'hotdesk',
        capacity: 38,
        includedInPass: true,
        passTypes: ['standard', 'premium'],
        features: ['Bitkilerle Çevrili Ferah Alan', 'Yüksek Tavan', 'Hızlı Wi-Fi 6'],
        imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7zR9V1b8l0P5t_w3s4X2y1Z0q8n9k7j5h3g2f1e0d-9c8b7a6_5x4w3v2u1t0s9r8q7p6o5n4m3l2k1j0i9'
      }
    ],
    reviews: [
      {
        id: 'rev_3',
        userName: 'Murat Yalçın',
        userRoleTitle: 'Girişimci & Founder',
        rating: 5,
        date: '3 gün önce',
        comment: 'Sosyal atmosferi çok canlı, networking imkanı yüksek. Sessiz kalmak istediğimde üst kattaki kütüphane masaları tam odaklanmalık.',
        isListcoVerified: true,
        source: 'listco'
      }
    ],
    contactPerson: {
      name: 'Burak Arslan',
      title: 'Kolektif Host & Topluluk Yöneticisi',
      phoneOrExtension: 'Dahili: 201 / Teras Katı',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    },
    activeCampaign: {
      id: 'camp_2',
      badge: 'Günün Fırsatı',
      title: 'Teras Barista Köşesinde 2. Kahve %50 İndirimli',
      description: 'Bugün 15:00 - 18:00 saatleri arasında teras katı espressolarında indirimli ikram.',
      validUntil: "Bugün 18:00'e kadar"
    },
    upcomingEvents: [
      {
        id: 'ev_2',
        title: 'Kolektif Sunset Networking & Müzik',
        dateText: 'Bugün · 18:30',
        category: 'Happy Hour',
        speakerOrHost: 'Kolektif Maslak Topluluğu',
        freeForMembers: true,
        remainingSpots: 12
      }
    ],
    lumaEvents: [
      {
        id: 'luma_2',
        title: 'Web3 & Cloud Architects Sunset Session',
        dateText: 'Yarın · 19:00',
        lumaUrl: 'https://lu.ma/kolektif-web3-sunset',
        category: 'Cloud & Web3',
        remainingSpots: 14,
        highlightText: '✨ Yarın 19:00 Web3 & Cloud Architects (Luma)'
      }
    ]
  },
  {
    id: 'venue_assembly_ferko',
    slug: 'assembly-ferko-signature',
    name: 'Assembly Ferko Signature',
    city: 'İstanbul',
    district: 'Levent',
    address: 'Büyükdere Cad. No:175, Ferko Signature Plaza, Levent / İstanbul',
    shortLocation: 'Levent · Büyükdere Caddesi',
    rating: 4.95,
    reviewCount: 178,
    verifiedPartner: true,
    availableHotDesks: 6,
    totalHotDesks: 25,
    currentOccupancyRate: 76,
    passTierRequired: 'premium',
    instantTurnstileAccess: true,
    speedtestMbps: 980,
    noiseLevelDb: 38,
    metroDistanceText: 'Levent Metro Girişi Yanı',
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAx8q1Z0p9O8n7M6l5K4j3H2g1F0e9D8c7B6a5_4z3y2x1w0v9u8t7s6r5q4p3o2n1m0l9k8j7i6h5g4f3e2d1c0b',
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAx8q1Z0p9O8n7M6l5K4j3H2g1F0e9D8c7B6a5_4z3y2x1w0v9u8t7s6r5q4p3o2n1m0l9k8j7i6h5g4f3e2d1c0b'
    ],
    perks: ['Özel Concierge', 'Sommelier & Gastronomi Barı', 'Sanat Galerisi', 'Mermer Döşemeli Executive Lounge'],
    hourlyMeetingPrice: 750,
    dailyGuestPrice: 850,
    coordinates: {
      lat: 41.0799,
      lng: 29.0138,
      xPercent: 57,
      yPercent: 35
    },
    openHours: '08:00 - 22:30',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    subUnits: [
      {
        id: 'sub_ferko_executive',
        name: 'Executive Lounge Masaları',
        type: 'hotdesk',
        capacity: 25,
        includedInPass: true,
        passTypes: ['premium'],
        features: ['Özel İkram Servisi', 'İtalyan Deri Koltuklar', 'Kişiye Özel Kilitli Dolap'],
        imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAx8q1Z0p9O8n7M6l5K4j3H2g1F0e9D8c7B6a5_4z3y2x1w0v9u8t7s6r5q4p3o2n1m0l9k8j7i6h5g4f3e2d1c0b'
      }
    ],
    reviews: [
      {
        id: 'rev_4',
        userName: 'Selin Demir',
        userRoleTitle: 'Yatırım Direktörü',
        rating: 5,
        date: 'Dün',
        comment: 'Yabancı yatırımcılarla yaptığımız toplantı için Ferko Signature mükemmel bir intiba bıraktı. Premium pass kesinlikle hakkını veriyor.',
        isListcoVerified: true,
        source: 'listco'
      }
    ]
  },
  {
    id: 'venue_swissotel_lounge',
    slug: 'swissotel-workspace-lounge',
    name: 'Swissôtel Living Workspace Lounge',
    city: 'İstanbul',
    district: 'Beşiktaş',
    address: 'Vişnezade Mah. Acısu Sok. No:19, Maçka / Beşiktaş / İstanbul',
    shortLocation: 'Beşiktaş · Maçka Parkı Yanı',
    rating: 4.88,
    reviewCount: 142,
    verifiedPartner: true,
    availableHotDesks: 9,
    totalHotDesks: 30,
    currentOccupancyRate: 70,
    passTierRequired: 'premium',
    instantTurnstileAccess: true,
    speedtestMbps: 650,
    noiseLevelDb: 40,
    metroDistanceText: 'Taksim & Kabataş Füniküler 10 dk',
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCks1Uu01B3J4lWb13RzF17oN3dJ_pP0p2Bq2n-iB0-5Y9oE6-19TfK3e_kL0p-7PzH4f1t9v0w1u8s3r2q6x5y4z1',
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCks1Uu01B3J4lWb13RzF17oN3dJ_pP0p2Bq2n-iB0-5Y9oE6-19TfK3e_kL0p-7PzH4f1t9v0w1u8s3r2q6x5y4z1'
    ],
    perks: ['Boğaz Manzaralı Havuz Alanı İndirimi', '5 Yıldızlı Otel Servisi', 'Vale Otopark', 'Gurme Açık Büfe İndirimi'],
    hourlyMeetingPrice: 600,
    dailyGuestPrice: 700,
    coordinates: {
      lat: 41.0416,
      lng: 29.0011,
      xPercent: 48,
      yPercent: 62
    },
    openHours: '07:30 - 23:00',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    subUnits: [],
    reviews: []
  },
  {
    id: 'venue_han_spaces_piyalepasa',
    slug: 'han-spaces-piyalepasa',
    name: 'Han Spaces Piyalepaşa',
    city: 'İstanbul',
    district: 'Beyoğlu',
    address: 'İstiklal Mah. Piyalepaşa Bulvarı No:20, Beyoğlu / İstanbul',
    shortLocation: 'Beyoğlu · Piyalepaşa Çarşı',
    rating: 4.79,
    reviewCount: 96,
    verifiedPartner: true,
    availableHotDesks: 12,
    totalHotDesks: 35,
    currentOccupancyRate: 65,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 750,
    noiseLevelDb: 44,
    metroDistanceText: 'Şişhane Metro 7 dk taksi',
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7zR9V1b8l0P5t_w3s4X2y1Z0q8n9k7j5h3g2f1e0d-9c8b7a6_5x4w3v2u1t0s9r8q7p6o5n4m3l2k1j0i9',
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC7zR9V1b8l0P5t_w3s4X2y1Z0q8n9k7j5h3g2f1e0d-9c8b7a6_5x4w3v2u1t0s9r8q7p6o5n4m3l2k1j0i9'
    ],
    perks: ['Sürdürülebilir Yeşil Bina Sertifikası', 'Açık Hava Avlusu', 'Sanat Galerisi', 'Ergonomik Tasarım'],
    hourlyMeetingPrice: 380,
    dailyGuestPrice: 480,
    coordinates: {
      lat: 41.0452,
      lng: 28.9689,
      xPercent: 36,
      yPercent: 58
    },
    openHours: '08:30 - 20:30',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    subUnits: [],
    reviews: []
  },
  {
    id: 'venue_withco_izmir',
    slug: 'withco-coworking-cinarli',
    name: 'Withco Coworking Çınarlı',
    city: 'İzmir',
    district: 'Konak',
    address: 'Çınarlı Mah. Şehit Fethi Bey Cad. No:44, Konak / İzmir',
    shortLocation: 'İzmir · Konak Adliye Yanı',
    rating: 4.85,
    reviewCount: 164,
    verifiedPartner: true,
    availableHotDesks: 15,
    totalHotDesks: 50,
    currentOccupancyRate: 70,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 850,
    noiseLevelDb: 41,
    metroDistanceText: 'Halkapınar Aktarma 5 dk',
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAx8q1Z0p9O8n7M6l5K4j3H2g1F0e9D8c7B6a5_4z3y2x1w0v9u8t7s6r5q4p3o2n1m0l9k8j7i6h5g4f3e2d1c0b',
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAx8q1Z0p9O8n7M6l5K4j3H2g1F0e9D8c7B6a5_4z3y2x1w0v9u8t7s6r5q4p3o2n1m0l9k8j7i6h5g4f3e2d1c0b'
    ],
    perks: ['Tarihi Fabrika Dönüşümü', 'Geniş Avlu', 'Podcasting Stüdyosu', '3. Nesil Kahve'],
    hourlyMeetingPrice: 350,
    dailyGuestPrice: 420,
    coordinates: {
      lat: 38.435,
      lng: 27.172,
      xPercent: 70,
      yPercent: 75
    },
    openHours: '08:00 - 21:00',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    subUnits: [],
    reviews: []
  },
  {
    id: 'venue_cozone_ankara',
    slug: 'cozone-odtu-teknokent',
    name: 'CoZone ODTÜ Teknokent',
    city: 'Ankara',
    district: 'Çankaya',
    address: 'ODTÜ Teknokent Bilişim İnovasyon Merkezi Kat:1, Çankaya / Ankara',
    shortLocation: 'Ankara · ODTÜ Teknokent',
    rating: 4.91,
    reviewCount: 210,
    verifiedPartner: true,
    availableHotDesks: 11,
    totalHotDesks: 60,
    currentOccupancyRate: 81,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 950,
    noiseLevelDb: 40,
    metroDistanceText: 'ODTÜ Metro 10 dk ring',
    coverImage: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCks1Uu01B3J4lWb13RzF17oN3dJ_pP0p2Bq2n-iB0-5Y9oE6-19TfK3e_kL0p-7PzH4f1t9v0w1u8s3r2q6x5y4z1',
    galleryImages: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCks1Uu01B3J4lWb13RzF17oN3dJ_pP0p2Bq2n-iB0-5Y9oE6-19TfK3e_kL0p-7PzH4f1t9v0w1u8s3r2q6x5y4z1'
    ],
    perks: ['DeepTech Topluluğu', '24/7 Güvenlikli Giriş', 'Donanım Lab & 3D Yazıcı', 'Akademik Kaynak Erişimi'],
    hourlyMeetingPrice: 390,
    dailyGuestPrice: 450,
    coordinates: {
      lat: 39.898,
      lng: 32.775,
      xPercent: 78,
      yPercent: 45
    },
    openHours: '24 Saat Açık (MultiPass Üyelerine)',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    subUnits: [],
    reviews: []
  }
];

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
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCks1Uu01B3J4lWb13RzF17oN3dJ_pP0p2Bq2n-iB0-5Y9oE6-19TfK3e_kL0p-7PzH4f1t9v0w1u8s3r2q6x5y4z1',
    tag: '⚡ Anında Turnike Geçişi'
  },
  {
    id: 'deal_2',
    venueId: 'venue_kolektif_maslak',
    venueName: 'Kolektif House Maslak',
    category: 'Sessiz Kabin Fırsatı',
    dealType: '2 Saatlik Focus Pod',
    discountPercent: 35,
    originalPrice: 640,
    discountedPrice: 416,
    unit: '2 saatlik paket',
    remainingSeconds: 2840,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7zR9V1b8l0P5t_w3s4X2y1Z0q8n9k7j5h3g2f1e0d-9c8b7a6_5x4w3v2u1t0s9r8q7p6o5n4m3l2k1j0i9',
    tag: '🎯 Yüksek Odak'
  },
  {
    id: 'deal_3',
    venueId: 'venue_assembly_ferko',
    venueName: 'Assembly Ferko Signature',
    category: 'Yönetim Toplantı Odası',
    dealType: '8 Kişilik Executive Salon',
    discountPercent: 25,
    originalPrice: 3200,
    discountedPrice: 2400,
    unit: 'yarım gün',
    remainingSeconds: 6100,
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAx8q1Z0p9O8n7M6l5K4j3H2g1F0e9D8c7B6a5_4z3y2x1w0v9u8t7s6r5q4p3o2n1m0l9k8j7i6h5g4f3e2d1c0b',
    tag: '👑 VIP İkram Servisi'
  }
];

export const MOCK_PRICING_PLANS: PricingPlan[] = [
  {
    id: 'plan_starter',
    name: 'Flexi Pass (Hafif Çalışan)',
    badge: 'AYDA 5 GÜN',
    monthlyPrice: 1650,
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
    name: 'Standart MultiPass™',
    badge: 'EN POPÜLER',
    highlighted: true,
    monthlyPrice: 3850,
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
