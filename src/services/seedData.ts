import { Venue } from '../types';

export const TURKEY_COWORKING_VENUES: Venue[] = [
  {
    id: 'venue_workinton_levent_199',
    slug: 'workinton-levent-199',
    name: 'Workinton Levent 199',
    city: 'İstanbul',
    district: 'Levent',
    address: 'Büyükdere Cad. No:199, Levent 199 Plaza Kat:4, Şişli / İstanbul',
    shortLocation: 'Levent · M2 Metro 1 dk',
    rating: 4.92,
    reviewCount: 428,
    verifiedPartner: true,
    availableHotDesks: 14,
    totalHotDesks: 45,
    currentOccupancyRate: 68,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 960,
    noiseLevelDb: 41,
    metroDistanceText: 'Levent M2 Metro İstasyonu 80m',
    coverImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['Sınırsız Nespresso & Barista', '1000 Mbps Fiber Simetrik', 'Akustik Telefon Kabinleri', 'Panoramik Şehir Manzarası'],
    hourlyMeetingPrice: 450,
    dailyGuestPrice: 550,
    coordinates: {
      lat: 41.0782,
      lng: 29.0125,
      xPercent: 54,
      yPercent: 36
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
    contactPerson: {
      name: 'Melis Yılmaz',
      title: 'Topluluk & Operasyon Sorumlusu',
      phoneOrExtension: 'Dahili: 104 / Kat 4 Resepsiyon',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_levent_1',
      badge: 'Şubeye Özel',
      title: 'Toplantı Odalarında %25 Ekstra İndirim!',
      description: 'Bugün 14:00 - 17:00 arası rezerve edilen Bosphorus Suite odasında tüm ikramlar ücretsiz.',
      validUntil: "Bugün 18:00'e kadar"
    },
    lumaEvents: [
      {
        id: 'luma_ai_founder_levent',
        title: 'AI & SaaS Founder Meetup - İstanbul',
        dateText: 'Bugün · 18:30',
        lumaUrl: 'https://lu.ma/ai-founder-levent',
        category: 'Networking',
        remainingSpots: 7,
        highlightText: "🔥 Bu Akşam 18:30'da AI Founder Meetup (Luma)"
      }
    ],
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
    subUnits: [
      {
        id: 'sub_levent_hotdesk',
        name: 'Açık Alan Ergonomik Hot-Desk',
        type: 'hotdesk',
        capacity: 45,
        includedInPass: true,
        passTypes: ['starter', 'standard', 'premium'],
        features: ['Herman Miller Aeron Koltuk', 'Type-C & 220V Prizi', 'Doğal Gün Işığı'],
        imageUrl: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80'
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
        imageUrl: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_1',
        userName: 'Zeynep Aktaş',
        userRoleTitle: 'Senior Product Lead · Getir',
        rating: 5,
        date: '2 gün önce',
        comment: 'Metro çıkışında olması ve internet hızının 900+ Mbps olması müthiş. Toplantı kabinleri çok sessiz.',
        isListcoVerified: true,
        source: 'listco',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
      }
    ]
  },
  {
    id: 'venue_kolektif_maslak_no1',
    slug: 'kolektif-house-maslak-no1',
    name: 'Kolektif House Maslak No:1',
    city: 'İstanbul',
    district: 'Maslak',
    address: 'Eski Büyükdere Cad. No:1, Maslak No:1 Plaza Kat:2, Sarıyer / İstanbul',
    shortLocation: 'Maslak · İTÜ Ayazağa 2 dk',
    rating: 4.95,
    reviewCount: 512,
    verifiedPartner: true,
    availableHotDesks: 8,
    totalHotDesks: 50,
    currentOccupancyRate: 84,
    passTierRequired: 'premium',
    instantTurnstileAccess: true,
    speedtestMbps: 1000,
    noiseLevelDb: 39,
    metroDistanceText: 'İTÜ Ayazağa M2 Metro 150m',
    coverImage: 'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['Kolektif Barista & Taze Kruvasan', 'Girişimci Topluluğu', 'Podcast ve Video Stüdyosu', 'Geniş Teras & Yoga Alanı'],
    hourlyMeetingPrice: 550,
    dailyGuestPrice: 650,
    coordinates: {
      lat: 41.1112,
      lng: 29.0210,
      xPercent: 57,
      yPercent: 22
    },
    openHours: '7/24 Kesintisiz Üye Erişimi',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    contactPerson: {
      name: 'Caner Öztürk',
      title: 'Topluluk Direktörü & Host',
      phoneOrExtension: 'Dahili: 201 / Ana Karşılama',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_maslak_podcast',
      badge: 'Şubeye Özel',
      title: 'Podcast ve Yayın Stüdyosu %30 İndirimli!',
      description: 'Shure mikrofonlu ve 4K kameralı profesyonel stüdyoda bugün üyelerimize indirim.',
      validUntil: 'Cuma 19:00'
    },
    lumaEvents: [
      {
        id: 'luma_web3_maslak',
        title: 'Web3 & Fintech Founders Roundtable',
        dateText: 'Yarın · 17:00',
        lumaUrl: 'https://lu.ma/web3-maslak',
        category: 'Panel',
        remainingSpots: 12,
        highlightText: '⚡ Yarın 17:00 FinTech Roundtable (Luma)'
      }
    ],
    upcomingEvents: [
      {
        id: 'ev_kolektif_brunch',
        title: 'Topluluk Brunchı & Yatırımcı Sohbeti',
        dateText: 'Cuma · 10:30',
        category: 'Networking',
        speakerOrHost: 'Kolektif Ventures',
        freeForMembers: true,
        remainingSpots: 15
      }
    ],
    subUnits: [
      {
        id: 'sub_maslak_flex',
        name: 'Kolektif Flex Masa',
        type: 'hotdesk',
        capacity: 50,
        includedInPass: true,
        passTypes: ['standard', 'premium'],
        features: ['Steelcase Gesture Koltuk', 'Sessiz Bölge', 'Bahçe Manzarası'],
        imageUrl: 'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_maslak_1',
        userName: 'Murat Can',
        userRoleTitle: 'CTO · FinTech A.Ş.',
        rating: 5,
        date: 'Dün',
        comment: 'Türkiye genelindeki en iyi coworking atmosferi. İnternet ve espresso kalitesi mükemmel.',
        isListcoVerified: true,
        source: 'google',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80'
      }
    ]
  },
  {
    id: 'venue_han_spaces_sishane',
    slug: 'han-spaces-sishane',
    name: 'Han Spaces Şişhane Piyalepaşa',
    city: 'İstanbul',
    district: 'Beyoğlu',
    address: 'Meşrutiyet Cad. No:88, Şişhane Metro Çıkışı, Beyoğlu / İstanbul',
    shortLocation: 'Şişhane · Tarihi Pera & Metro',
    rating: 4.88,
    reviewCount: 290,
    verifiedPartner: true,
    availableHotDesks: 11,
    totalHotDesks: 35,
    currentOccupancyRate: 68,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 880,
    noiseLevelDb: 42,
    metroDistanceText: 'Şişhane Metro İstasyonu 40m',
    coverImage: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['Tarihi Tavanlar & Doğa Işığı', 'Özel V60 Kahve Barı', 'Sanat Galerisi Ortamı', 'Ergonomik Mobilyalar'],
    hourlyMeetingPrice: 420,
    dailyGuestPrice: 500,
    coordinates: {
      lat: 41.0298,
      lng: 28.9742,
      xPercent: 44,
      yPercent: 50
    },
    openHours: '08:30 - 21:00 (Hafta sonu kapalı)',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: false,
      terrace: true,
      lounge: true
    },
    contactPerson: {
      name: 'Zeynep Arslan',
      title: 'Deneyim Tasarımcısı & Kat Lideri',
      phoneOrExtension: 'Dahili: 102 / Kat 2',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_han_artisan',
      badge: 'Günün İkramı',
      title: 'Artisan V60 Filtre Kahve & Kruvasan Eşleşmesi',
      description: 'Bugün turnikeden geçen tüm ListCo üyelerine özel barista ikramı.',
      validUntil: '12:00 - 15:00 Arası'
    },
    lumaEvents: [
      {
        id: 'luma_creative_sishane',
        title: 'Creative Mornings & Tasarım Sohbetleri',
        dateText: 'Perşembe · 09:30',
        lumaUrl: 'https://lu.ma/creative-sishane',
        category: 'Workshop',
        remainingSpots: 15,
        highlightText: '🎨 Perşembe 09:30 Tasarım Buluşması (Luma)'
      }
    ],
    upcomingEvents: [],
    subUnits: [
      {
        id: 'sub_han_hotdesk',
        name: 'Pera Salonu Hotdesk',
        type: 'hotdesk',
        capacity: 35,
        includedInPass: true,
        passTypes: ['starter', 'standard', 'premium'],
        features: ['Tarihi Ahşap Masa', 'Yüksek Tavan', 'Hızlı İnternet'],
        imageUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_han_1',
        userName: 'Kerem Vural',
        userRoleTitle: 'Creative Director',
        rating: 5,
        date: '3 gün önce',
        comment: 'Tarihi doku ve sessiz çalışma ortamı mükemmel dengelenmiş.',
        isListcoVerified: true,
        source: 'listco'
      }
    ]
  },
  {
    id: 'venue_kolektif_moda',
    slug: 'kolektif-house-moda',
    name: 'Kolektif House Moda Kadıköy',
    city: 'İstanbul',
    district: 'Kadıköy',
    address: 'Caferağa Mah. Mühürdar Cad. No:74, Moda / Kadıköy / İstanbul',
    shortLocation: 'Moda Sahil · Kadıköy Vapur 6 dk',
    rating: 4.93,
    reviewCount: 380,
    verifiedPartner: true,
    availableHotDesks: 6,
    totalHotDesks: 38,
    currentOccupancyRate: 84,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 920,
    noiseLevelDb: 43,
    metroDistanceText: 'Kadıköy M4 Metro ve Vapur İskelesi 450m',
    coverImage: 'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['Deniz Esintili Teras', 'Moda Kültür & Kafe Çevresi', 'Pet Friendly (Evcil Hayvan Dostu)', 'Cold Brew Musluğu'],
    hourlyMeetingPrice: 380,
    dailyGuestPrice: 480,
    coordinates: {
      lat: 40.9850,
      lng: 29.0280,
      xPercent: 66,
      yPercent: 64
    },
    openHours: '08:00 - 23:00 (Haftanın her günü)',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: false,
      terrace: true,
      lounge: true
    },
    contactPerson: {
      name: 'Deniz Doğan',
      title: 'Topluluk Yöneticisi',
      phoneOrExtension: 'Dahili: 110 / Teras Katı',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_moda_teras',
      badge: 'Açık Hava',
      title: 'Moda Terası Açık Hava Çalışma Masaları Ücretsiz!',
      description: 'Hava harika, terasta prizli ve fiber internetli masalarda yerinizi ayırtın.',
      validUntil: 'Bugün gün boyu'
    },
    lumaEvents: [
      {
        id: 'luma_remote_kadikoy',
        title: 'Remote Workers & Freelancers Sunset Happy Hour',
        dateText: 'Cuma · 18:00',
        lumaUrl: 'https://lu.ma/remote-kadikoy',
        category: 'Happy Hour',
        remainingSpots: 20,
        highlightText: '🍻 Cuma 18:00 Moda Teras Happy Hour (Luma)'
      }
    ],
    upcomingEvents: [],
    subUnits: [
      {
        id: 'sub_moda_terrace_desk',
        name: 'Moda Teras & Bahçe Masası',
        type: 'hotdesk',
        capacity: 38,
        includedInPass: true,
        passTypes: ['starter', 'standard', 'premium'],
        features: ['Açık Hava', 'Güneş Koruması', 'Hızlı WiFi'],
        imageUrl: 'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_moda_1',
        userName: 'Elif Kaya',
        userRoleTitle: 'UX Designer',
        rating: 5,
        date: 'Geçen hafta',
        comment: 'Kadıköy tarafında çalışabileceğiniz en tatlı ve canlı mekan. Terası özellikle akşamüstleri harika.',
        isListcoVerified: true,
        source: 'google'
      }
    ]
  },
  {
    id: 'venue_workinton_atasehir',
    slug: 'workinton-metropol-atasehir',
    name: 'Workinton Metropol Ataşehir',
    city: 'İstanbul',
    district: 'Ataşehir',
    address: 'Atatürk Mah. Ertuğrul Gazi Sok. Metropol İstanbul AVM Kule B Kat:3, Ataşehir / İstanbul',
    shortLocation: 'Finans Merkezi Yanı · Metropol İstanbul',
    rating: 4.86,
    reviewCount: 310,
    verifiedPartner: true,
    availableHotDesks: 16,
    totalHotDesks: 55,
    currentOccupancyRate: 71,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 950,
    noiseLevelDb: 40,
    metroDistanceText: 'Ataşehir Finans Merkezi Metrosu 5 dk',
    coverImage: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['Kapalı Otopark Dahil', 'Geniş Toplantı Odaları', 'Finans Merkezi Yakınlığı', 'Ergonomik Çalışma İstasyonları'],
    hourlyMeetingPrice: 480,
    dailyGuestPrice: 520,
    coordinates: {
      lat: 40.9960,
      lng: 29.1245,
      xPercent: 78,
      yPercent: 52
    },
    openHours: '08:00 - 22:00',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: false,
      lounge: true
    },
    contactPerson: {
      name: 'Burak Şahin',
      title: 'Şube Müdürü & B2B Destek',
      phoneOrExtension: 'Dahili: 305 / Kat 3',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_atasehir_corp',
      badge: 'Kurumsal',
      title: 'Kurumsal Ekip Geçişinde %20 İndirim!',
      description: '4 kişi ve üzeri toplantı odası kiralamalarında barista ikram paketi hediye.',
      validUntil: 'Bu ay sonuna kadar'
    },
    lumaEvents: [
      {
        id: 'luma_cloud_atasehir',
        title: 'Cloud Native & DevOps Workshop',
        dateText: 'Cumartesi · 11:00',
        lumaUrl: 'https://lu.ma/cloud-atasehir',
        category: 'Workshop',
        remainingSpots: 6,
        highlightText: '☁️ Cumartesi 11:00 DevOps Atölyesi (Luma)'
      }
    ],
    upcomingEvents: [],
    subUnits: [
      {
        id: 'sub_atasehir_desk',
        name: 'Workinton Ergonomik Desk',
        type: 'hotdesk',
        capacity: 55,
        includedInPass: true,
        passTypes: ['starter', 'standard', 'premium'],
        features: ['Monitör Standı', 'Ergonomik Koltuk', 'Sessiz Ortam'],
        imageUrl: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_atasehir_1',
        userName: 'Selin Eren',
        userRoleTitle: 'Finansal Analist',
        rating: 5,
        date: '5 gün önce',
        comment: 'Finans merkezindeki toplantılarım için vazgeçilmez nokta. Otopark kolaylığı büyük avantaj.',
        isListcoVerified: true,
        source: 'google'
      }
    ]
  },
  {
    id: 'venue_odtu_cozone',
    slug: 'odtu-teknokent-cozone',
    name: 'ODTÜ Teknokent CoZone Hub',
    city: 'Ankara',
    district: 'Çankaya',
    address: 'ODTÜ Teknokent İkizler Binası Ar-Ge Bölgesi No:4, Çankaya / Ankara',
    shortLocation: 'ODTÜ Teknokent · Üniversiteler Mah.',
    rating: 4.95,
    reviewCount: 460,
    verifiedPartner: true,
    availableHotDesks: 15,
    totalHotDesks: 60,
    currentOccupancyRate: 75,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 1000,
    noiseLevelDb: 38,
    metroDistanceText: 'ODTÜ Metro İstasyonu ring otobüsü 3 dk',
    coverImage: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['ODTÜ Ar-Ge Ekosistemi', '1 Gbps Simetrik ULAKBİM Fiber', '38dB Akustik Sessiz Odalar', 'Girişimci Kuluçkası'],
    hourlyMeetingPrice: 350,
    dailyGuestPrice: 420,
    coordinates: {
      lat: 39.8912,
      lng: 32.7780,
      xPercent: 38,
      yPercent: 42
    },
    openHours: '7/24 Kesintisiz Ar-Ge Erişimi',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    contactPerson: {
      name: 'Dr. Selin Korkmaz',
      title: 'Ar-Ge & Girişimcilik Direktörü',
      phoneOrExtension: 'Dahili: 101 / CoZone Karşılama',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_cozone_tubitak',
      badge: 'Ar-Ge Destek',
      title: 'TÜBİTAK ve DeepTech Projelerine Özel %30 İndirim',
      description: 'Ar-Ge ekibi olan ekipler için toplantı odaları ve donanım laboratuvarı erişimi avantajlı.',
      validUntil: 'Hafta boyunca geçerli'
    },
    lumaEvents: [
      {
        id: 'luma_deeptech_ankara',
        title: 'DeepTech & Robotik Girişimleri Demo Day',
        dateText: 'Çarşamba · 14:00',
        lumaUrl: 'https://lu.ma/deeptech-ankara',
        category: 'Panel',
        remainingSpots: 25,
        highlightText: '🚀 Çarşamba 14:00 ODTÜ DeepTech Demo Day'
      }
    ],
    upcomingEvents: [],
    subUnits: [
      {
        id: 'sub_cozone_focus',
        name: 'CoZone Ar-Ge Hotdesk',
        type: 'hotdesk',
        capacity: 60,
        includedInPass: true,
        passTypes: ['starter', 'standard', 'premium'],
        features: ['Ultra Sessiz Bölge', 'Monitörlü Masa Seçeneği', 'Sınırsız Çay & Kahve'],
        imageUrl: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_cozone_1',
        userName: 'Ahmet Karaca',
        userRoleTitle: 'AI Research Engineer',
        rating: 5,
        date: '1 hafta önce',
        comment: 'Ankara genelinde odaklanarak kod yazabileceğiniz en sessiz ve donanımlı yer. İnternet hızı rekor kırıyor.',
        isListcoVerified: true,
        source: 'listco'
      }
    ]
  },
  {
    id: 'venue_workinton_nextlevel',
    slug: 'workinton-next-level-cankaya',
    name: 'Workinton Next Level Çankaya',
    city: 'Ankara',
    district: 'Çankaya',
    address: 'Kızılırmak Mah. Dumlupınar Bulv. Next Level AVM Kat:5, Söğütözü / Çankaya / Ankara',
    shortLocation: 'Söğütözü · Armada & Bakanlıklar Hattı',
    rating: 4.89,
    reviewCount: 345,
    verifiedPartner: true,
    availableHotDesks: 9,
    totalHotDesks: 40,
    currentOccupancyRate: 77,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 900,
    noiseLevelDb: 40,
    metroDistanceText: 'Söğütözü M2 Metro İstasyonu 120m',
    coverImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['VIP Toplantı Alanları', 'Bakanlıklar ve Elçilikler Hattı', 'Otopark ve Vale Hizmeti', 'Özel Görüşme Odaları'],
    hourlyMeetingPrice: 440,
    dailyGuestPrice: 500,
    coordinates: {
      lat: 39.9085,
      lng: 32.8120,
      xPercent: 52,
      yPercent: 54
    },
    openHours: '08:30 - 21:00',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: false,
      lounge: true
    },
    contactPerson: {
      name: 'Mert Kaya',
      title: 'Operasyon Yöneticisi',
      phoneOrExtension: 'Dahili: 212 / Resepsiyon',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_nextlevel_vip',
      badge: 'İkram',
      title: 'VIP Toplantı Odalarında Kurabiye & Barista Barı',
      description: 'Bugün 2 saat üzeri toplantı rezervasyonlarında özel ikram büfesi ücretsiz.',
      validUntil: 'Bugün 18:00'
    },
    lumaEvents: [
      {
        id: 'luma_legal_ankara',
        title: 'Startuplar için KVKK ve Hukuki Uyum Paneli',
        dateText: 'Pazartesi · 16:30',
        lumaUrl: 'https://lu.ma/legal-ankara',
        category: 'Panel',
        remainingSpots: 10,
        highlightText: '⚖️ Pazartesi Hukuki Uyum Paneli'
      }
    ],
    upcomingEvents: [],
    subUnits: [
      {
        id: 'sub_nextlevel_desk',
        name: 'Next Level Açık Ofis Masası',
        type: 'hotdesk',
        capacity: 40,
        includedInPass: true,
        passTypes: ['standard', 'premium'],
        features: ['Prestijli Ortam', 'Hızlı İnternet', 'Kahve Barı'],
        imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_nextlevel_1',
        userName: 'Dilek Yalçın',
        userRoleTitle: 'Kamu İlişkileri Danışmanı',
        rating: 5,
        date: '2 hafta önce',
        comment: 'Söğütözü metrosuna çok yakın. Resepsiyon ve ikramlar her zaman çok kaliteli.',
        isListcoVerified: true,
        source: 'google'
      }
    ]
  },
  {
    id: 'venue_originn_cinarli',
    slug: 'originn-coworking-cinarli',
    name: 'Originn Coworking Hub',
    city: 'İzmir',
    district: 'Konak',
    address: '1587/1 Sok. No:8/B, Çınarlı Sanayi Sitesi Yanı, Konak / İzmir',
    shortLocation: 'Çınarlı · Sanayi Dönüşüm Loftu & Metro',
    rating: 4.93,
    reviewCount: 410,
    verifiedPartner: true,
    availableHotDesks: 12,
    totalHotDesks: 42,
    currentOccupancyRate: 71,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 950,
    noiseLevelDb: 41,
    metroDistanceText: 'Stadyum Metro İstasyonu 250m',
    coverImage: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['Makerspace & 3D Yazıcı Laboratuvarı', 'Yüksek Tavan Loft Mimarisi', 'Girişimci & Sanatçı Buluşmaları', 'Avlu Kafe'],
    hourlyMeetingPrice: 380,
    dailyGuestPrice: 450,
    coordinates: {
      lat: 38.4410,
      lng: 27.1720,
      xPercent: 36,
      yPercent: 46
    },
    openHours: '08:30 - 22:00',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    contactPerson: {
      name: 'Ece Güler',
      title: 'Kreatif Topluluk Sorumlusu',
      phoneOrExtension: 'Dahili: 103 / Loft Alanı',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_originn_maker',
      badge: 'Makerspace',
      title: 'Makerspace 3D Yazıcı & Prototipleme %40 İndirimli',
      description: 'Fiziksel ürün veya prototip geliştiren girişimcilere atölye malzemeleri indirimli.',
      validUntil: 'Pazar 20:00'
    },
    lumaEvents: [
      {
        id: 'luma_design_izmir',
        title: 'İzmir UI/UX Designers & Figma Jam',
        dateText: 'Bu Cuma · 17:30',
        lumaUrl: 'https://lu.ma/design-izmir',
        category: 'Workshop',
        remainingSpots: 14,
        highlightText: '🎯 Bu Cuma 17:30 Figma Jam (Luma)'
      }
    ],
    upcomingEvents: [],
    subUnits: [
      {
        id: 'sub_originn_loft',
        name: 'Originn Sanayi Loft Masası',
        type: 'hotdesk',
        capacity: 42,
        includedInPass: true,
        passTypes: ['starter', 'standard', 'premium'],
        features: ['Geniş Ahşap Tezgah', 'Bol Priz', 'Hızlı Fiber'],
        imageUrl: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_originn_1',
        userName: 'Barış Altın',
        userRoleTitle: 'Endüstriyel Tasarımcı',
        rating: 5,
        date: '4 gün önce',
        comment: 'İzmir’in en ilham verici alanı. Hem teknoloji hem tasarım topluluğu bir arada.',
        isListcoVerified: true,
        source: 'listco'
      }
    ]
  },
  {
    id: 'venue_withco_alsancak',
    slug: 'withco-coworking-alsancak',
    name: 'Withco Coworking & Space',
    city: 'İzmir',
    district: 'Konak',
    address: 'Çınarlı Mah. Şehit Fethi Bey Cad. No:92, Alsancak / İzmir',
    shortLocation: 'Alsancak · Kordon ve Tramvaya 4 dk',
    rating: 4.91,
    reviewCount: 375,
    verifiedPartner: true,
    availableHotDesks: 10,
    totalHotDesks: 48,
    currentOccupancyRate: 79,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 900,
    noiseLevelDb: 39,
    metroDistanceText: 'Alsancak Gar ve Tramvay 280m',
    coverImage: 'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['Geniş İç Avlu ve Ağaçlar', 'Kahve Barı & Smoothie', 'Sessiz Çalışma Hücreleri', 'Özel Etkinlik Amfisi'],
    hourlyMeetingPrice: 400,
    dailyGuestPrice: 480,
    coordinates: {
      lat: 38.4350,
      lng: 27.1420,
      xPercent: 50,
      yPercent: 62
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
    contactPerson: {
      name: 'Kaan Erdem',
      title: 'Withco Host & Operasyon Lideri',
      phoneOrExtension: 'Dahili: 105 / Avlu Resepsiyon',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_withco_avlu',
      badge: 'Açık Alan',
      title: 'Yeşil Avluda Gün Batımı Çalışma Alanı',
      description: 'Akşamüstü saatlerinde avluda buzlu cold brew ikramı eşliğinde çalışın.',
      validUntil: '17:00 - 20:00 Arası'
    },
    lumaEvents: [
      {
        id: 'luma_startup_izmir',
        title: 'Ege Girişimcilik Ekosistemi Buluşması',
        dateText: 'Salı · 18:00',
        lumaUrl: 'https://lu.ma/startup-izmir',
        category: 'Networking',
        remainingSpots: 18,
        highlightText: '🌟 Salı 18:00 Ege Girişimcilik Buluşması'
      }
    ],
    upcomingEvents: [],
    subUnits: [
      {
        id: 'sub_withco_desk',
        name: 'Withco Avlu Masası',
        type: 'hotdesk',
        capacity: 48,
        includedInPass: true,
        passTypes: ['starter', 'standard', 'premium'],
        features: ['Avlu Manzarası', 'Hızlı WiFi', 'Ergonomik Sırt Desteği'],
        imageUrl: 'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_withco_1',
        userName: 'Cansu Şen',
        userRoleTitle: 'Full-stack Developer',
        rating: 5,
        date: 'Geçen hafta',
        comment: 'Alsancak’ın göbeğinde bu kadar sakin ve ferah bir çalışma alanı bulmak harika.',
        isListcoVerified: true,
        source: 'google'
      }
    ]
  },
  {
    id: 'venue_atolye_nilufer',
    slug: 'atolye-nilufer-coworking',
    name: 'Atölye Nilüfer Coworking',
    city: 'Bursa',
    district: 'Nilüfer',
    address: 'İhsaniye Mah. Fatih Sultan Mehmet Bulvarı No:42, Nilüfer / Bursa',
    shortLocation: 'FSM Bulvarı · Nilüfer Metro 5 dk',
    rating: 4.88,
    reviewCount: 220,
    verifiedPartner: true,
    availableHotDesks: 14,
    totalHotDesks: 36,
    currentOccupancyRate: 61,
    passTierRequired: 'starter',
    instantTurnstileAccess: true,
    speedtestMbps: 850,
    noiseLevelDb: 42,
    metroDistanceText: 'FSM Metro İstasyonu 350m',
    coverImage: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['FSM Bulvarı Kafeler Bölgesi', 'Sessiz Odak Masaları', 'Taze Filtre Kahve', 'Hızlı Giriş Turnikesi'],
    hourlyMeetingPrice: 300,
    dailyGuestPrice: 380,
    coordinates: {
      lat: 40.2150,
      lng: 28.9850,
      xPercent: 47,
      yPercent: 44
    },
    openHours: '08:30 - 21:30',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    contactPerson: {
      name: 'Gamze Tunç',
      title: 'Topluluk Sorumlusu',
      phoneOrExtension: 'Dahili: 106 / Resepsiyon',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_nilufer_industry',
      badge: 'Sektörel',
      title: 'Otomotiv & Yazılım Ekiplerine %20 İndirim',
      description: 'Bursa teknoloji ve üretim ekosistemine özel toplantı odası indirimi.',
      validUntil: 'Hafta sonu dahil'
    },
    lumaEvents: [
      {
        id: 'luma_mobility_bursa',
        title: 'Mobility & Connected Cars Girişimleri Buluşması',
        dateText: 'Perşembe · 18:30',
        lumaUrl: 'https://lu.ma/mobility-bursa',
        category: 'Networking',
        remainingSpots: 11,
        highlightText: '🚗 Perşembe Mobility & EV Girişimleri'
      }
    ],
    upcomingEvents: [],
    subUnits: [
      {
        id: 'sub_nilufer_desk',
        name: 'Nilüfer Ergonomik Desk',
        type: 'hotdesk',
        capacity: 36,
        includedInPass: true,
        passTypes: ['starter', 'standard', 'premium'],
        features: ['Geniş Çalışma Alanı', 'Hızlı İnternet', 'Kahve'],
        imageUrl: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_nilufer_1',
        userName: 'Gökhan Yıldız',
        userRoleTitle: 'Yazılım Mimarı',
        rating: 5,
        date: '1 hafta önce',
        comment: 'Bursa’da modern, temiz ve profesyonel bir çalışma ortamı arayanlar için en doğru adres.',
        isListcoVerified: true,
        source: 'google'
      }
    ]
  },
  {
    id: 'venue_the_workstation_antalya',
    slug: 'the-workstation-muratpasa',
    name: 'The Workstation Muratpaşa',
    city: 'Antalya',
    district: 'Muratpaşa',
    address: 'Şirinyalı Mah. İsmet Gökşen Cad. No:65/A, Muratpaşa / Antalya',
    shortLocation: 'Şirinyalı · Falezler & Deniz Manzarası',
    rating: 4.92,
    reviewCount: 285,
    verifiedPartner: true,
    availableHotDesks: 11,
    totalHotDesks: 35,
    currentOccupancyRate: 68,
    passTierRequired: 'standard',
    instantTurnstileAccess: true,
    speedtestMbps: 880,
    noiseLevelDb: 41,
    metroDistanceText: 'Antray Tramvay Hattı 10 dk',
    coverImage: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['Akdeniz Güneşi ve Teras', 'Digital Nomad Topluluğu', 'İngilizce / Rusça / Türkçe Destek', 'Barista Espresso'],
    hourlyMeetingPrice: 360,
    dailyGuestPrice: 420,
    coordinates: {
      lat: 36.8710,
      lng: 30.7250,
      xPercent: 62,
      yPercent: 72
    },
    openHours: '08:00 - 23:00',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: true,
      terrace: true,
      lounge: true
    },
    contactPerson: {
      name: 'Alina Demir',
      title: 'Global Community Lead',
      phoneOrExtension: 'Dahili: 108 / Karşılama',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_antalya_nomad',
      badge: 'Nomad',
      title: 'Digital Nomad Haftalık Paketinde %15 İndirim',
      description: 'Uzaktan çalışan küresel profesyonellere özel limitsiz pass ve teras erişimi.',
      validUntil: 'Ay boyunca'
    },
    lumaEvents: [
      {
        id: 'luma_nomad_antalya',
        title: 'Antalya Digital Nomads & Global Tech Connect',
        dateText: 'Cumartesi · 17:00',
        lumaUrl: 'https://lu.ma/nomad-antalya',
        category: 'Networking',
        remainingSpots: 16,
        highlightText: '🌴 Cumartesi Global Nomad Connect'
      }
    ],
    upcomingEvents: [],
    subUnits: [
      {
        id: 'sub_antalya_desk',
        name: 'Falezler Hotdesk',
        type: 'hotdesk',
        capacity: 35,
        includedInPass: true,
        passTypes: ['starter', 'standard', 'premium'],
        features: ['Geniş Masa', 'Priz', 'Deniz Esintisi'],
        imageUrl: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_antalya_1',
        userName: 'Mark Stevenson',
        userRoleTitle: 'Remote Engineering Lead',
        rating: 5,
        date: '3 gün önce',
        comment: 'Great coworking space in Antalya with solid fiber wifi, good coffee and welcoming community.',
        isListcoVerified: true,
        source: 'google'
      }
    ]
  },
  {
    id: 'venue_anadolu_design_hub',
    slug: 'anadolu-tasarim-kulucka-hub',
    name: 'Anadolu Tasarım & Kuluçka Hub',
    city: 'Eskişehir',
    district: 'Tepebaşı',
    address: 'Yenibağlar Mah. Üniversite Cad. Espark Karşısı No:14, Tepebaşı / Eskişehir',
    shortLocation: 'Üniversite Cad. · Anadolu Ünv. 4 dk',
    rating: 4.89,
    reviewCount: 195,
    verifiedPartner: true,
    availableHotDesks: 13,
    totalHotDesks: 32,
    currentOccupancyRate: 59,
    passTierRequired: 'starter',
    instantTurnstileAccess: true,
    speedtestMbps: 820,
    noiseLevelDb: 43,
    metroDistanceText: 'Espark Tramvay Durağı 120m',
    coverImage: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['Öğrenci ve Girişimci Dostu', 'Oyun Geliştirme Laboratuvarı', '7/24 Sıcak Kahve & Çay', 'Ergonomik Çalışma Alanı'],
    hourlyMeetingPrice: 280,
    dailyGuestPrice: 340,
    coordinates: {
      lat: 39.7820,
      lng: 30.5120,
      xPercent: 36,
      yPercent: 66
    },
    openHours: '7/24 Kesintisiz Erişim',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: false,
      terrace: true,
      lounge: true
    },
    contactPerson: {
      name: 'Berkant Aydın',
      title: 'Kuluçka Yöneticisi',
      phoneOrExtension: 'Dahili: 112 / Hub Katı',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_eskisehir_student',
      badge: 'Genç Girişimci',
      title: 'Öğrenci & Mezun Girişimcilere Gece Masası Ücretsiz',
      description: '20:00 - 02:00 saatleri arasında indie proje geliştiren gençlere limitsiz kahve ikramı.',
      validUntil: 'Hafta içi her gün'
    },
    lumaEvents: [
      {
        id: 'luma_gamedev_eskisehir',
        title: 'Eskişehir Indie Game Developers & Game Jam',
        dateText: 'Bu Pazar · 13:00',
        lumaUrl: 'https://lu.ma/gamedev-eskisehir',
        category: 'Workshop',
        remainingSpots: 8,
        highlightText: '🎮 Bu Pazar Indie Game Jam'
      }
    ],
    upcomingEvents: [],
    subUnits: [
      {
        id: 'sub_eskisehir_desk',
        name: 'Kuluçka Hotdesk',
        type: 'hotdesk',
        capacity: 32,
        includedInPass: true,
        passTypes: ['starter', 'standard', 'premium'],
        features: ['Hızlı İnternet', 'Monitör Bağlantısı', 'Sessiz Oda'],
        imageUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_eskisehir_1',
        userName: 'Onur Çetin',
        userRoleTitle: 'Game Developer',
        rating: 5,
        date: '5 gün önce',
        comment: 'Eskişehir’de game development ile uğraşan herkesin buluşma noktası. Çok ferah.',
        isListcoVerified: true,
        source: 'listco'
      }
    ]
  },
  {
    id: 'venue_arch_alsancak',
    slug: 'archerson-coworking-kosk',
    name: 'Archerson Coworking Köşk',
    city: 'İzmir',
    district: 'Konak',
    address: 'Kültür Mah. 1386 Sok. Tarihi Rum Köşkü No:12, Alsancak / İzmir',
    shortLocation: 'Alsancak Gül Sokak · Sahile 3 dk',
    rating: 4.96,
    reviewCount: 340,
    verifiedPartner: true,
    availableHotDesks: 7,
    totalHotDesks: 30,
    currentOccupancyRate: 76,
    passTierRequired: 'premium',
    instantTurnstileAccess: true,
    speedtestMbps: 940,
    noiseLevelDb: 38,
    metroDistanceText: 'Alsancak Tramvay 150m',
    coverImage: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=1200&q=80'
    ],
    perks: ['Tarihi Levanten Bahçesi', 'Barista Kalitesinde Espresso', 'Özel Görüşme Salonları', 'Sessiz Bahçe Masaları'],
    hourlyMeetingPrice: 480,
    dailyGuestPrice: 580,
    coordinates: {
      lat: 38.4380,
      lng: 27.1450,
      xPercent: 54,
      yPercent: 58
    },
    openHours: '08:30 - 22:00',
    features: {
      baristaCoffee: true,
      highSpeedFiber: true,
      quietBooths: true,
      parking: false,
      terrace: true,
      lounge: true
    },
    contactPerson: {
      name: 'Aylin Sönmez',
      title: 'Tarihi Köşk Koordinatörü',
      phoneOrExtension: 'Dahili: 107 / Bahçe Danışma',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80'
    },
    activeCampaign: {
      id: 'camp_arch_garden',
      badge: 'Özel Bahçe',
      title: 'Tarihi Bahçede Sınırsız Soğuk Demleme Kahve',
      description: 'Günün sıcak saatlerinde yeşillikler içindeki bahçede premium kahve servisi.',
      validUntil: 'Tüm hafta 14:00 - 18:00'
    },
    lumaEvents: [
      {
        id: 'luma_architecture_izmir',
        title: 'Mimari Tasarım ve Dijital Fabrikasyon Buluşması',
        dateText: 'Gelecek Salı · 18:30',
        lumaUrl: 'https://lu.ma/architecture-izmir',
        category: 'Panel',
        remainingSpots: 14,
        highlightText: '🏛️ Gelecek Salı Mimari Tasarım Buluşması'
      }
    ],
    upcomingEvents: [],
    subUnits: [
      {
        id: 'sub_arch_desk',
        name: 'Köşk Bahçe Masası',
        type: 'hotdesk',
        capacity: 30,
        includedInPass: true,
        passTypes: ['premium'],
        features: ['Doğal Ortam', 'Hızlı İnternet', 'Özel Servis'],
        imageUrl: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=800&q=80'
      }
    ],
    reviews: [
      {
        id: 'rev_arch_1',
        userName: 'Deniz Meriç',
        userRoleTitle: 'Mimar & Tasarımcı',
        rating: 5,
        date: 'Dün',
        comment: 'Tarihi yapının restore edilmiş hali tek kelimeyle büyüleyici. Çalışırken inanılmaz ilham veriyor.',
        isListcoVerified: true,
        source: 'google'
      }
    ]
  }
];
