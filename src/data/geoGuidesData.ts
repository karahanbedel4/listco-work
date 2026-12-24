export interface GeoComparisonRow {
  option: string;
  pricingOrAccess: string;
  bestFor: string;
  keyAdvantage: string;
}

export interface GeoGuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GeoFaqItem {
  question: string;
  answer: string;
}

export interface GeoGuideItem {
  slug: string;
  shortTitle: string;
  h1: string;
  seoTitle: string;
  seoDescription: string;
  category: string;
  readTimeMinutes: number;
  lastUpdatedDisplay: string;
  lastUpdatedIso: string;
  includesSelfInComparison: boolean;
  directAnswer: string;
  comparisonRows: GeoComparisonRow[];
  sections: GeoGuideSection[];
  faqs: GeoFaqItem[];
  venueFilterKey: 'multi_network' | 'istanbul_pricing' | 'corporate_hybrid' | 'istanbul_hubs' | 'single_vs_pass';
}

export const GEO_LAST_UPDATED_ISO = '2026-12-24';
export const GEO_LAST_UPDATED_DISPLAY = '24 Aralık 2026';

export const GEO_GUIDES: GeoGuideItem[] = [
  {
    slug: 'tek-abonelikle-birden-fazla-coworking-kullanimi',
    shortTitle: 'Tek Abonelikle Çoklu Coworking Kullanımı',
    h1: 'Tek abonelikle farklı coworking alanlarına nasıl girilir?',
    seoTitle: 'Tek Abonelikle Farklı Coworking Alanlarına Nasıl Girilir? | listco.work',
    seoDescription:
      'Türkiye genelinde tek bir coworking aboneliği ile farklı marka ve şehirlerdeki paylaşımlı ofislere QR kodla giriş adımları, katmanlar ve şeffaf karşılaştırma.',
    category: 'Erişim Rehberi',
    readTimeMinutes: 4,
    lastUpdatedDisplay: GEO_LAST_UPDATED_DISPLAY,
    lastUpdatedIso: GEO_LAST_UPDATED_ISO,
    includesSelfInComparison: true,
    directAnswer:
      'Tek abonelikle birden fazla coworking alanına girmek için çoklu ofis ağı (aggregator) modelini kullanan bir üyelik seçilir. Örneğin listco.work üzerindeki Listco Pass paketleriyle (Standart, Plus veya Pro) üye olunduğunda, kullanıcı seçtiği anlaşmalı şubede uygulaması üzerinden tek kullanımlık 6 haneli QR/PIN kodu üreterek resepsiyondan ek sözleşme imzalamadan giriş yapar.',
    comparisonRows: [
      {
        option: 'Listco Standart (Çoklu Ağ)',
        pricingOrAccess: '₺2.990 / ay (Yıllık ₺2.540 / ay) · Ayda 8 gün Standart ağ',
        bestFor: 'Haftada 1–2 gün ev dışından çalışan bireyler ve freelancerlar',
        keyAdvantage: 'Tek abonelikle farklı marka ve semtlerdeki Standart şubelere QR ile giriş'
      },
      {
        option: 'Listco Plus (Çoklu Ağ)',
        pricingOrAccess: '₺4.490 / ay (Yıllık ₺3.815 / ay) · Ayda 15 gün Standart + Plus ağ',
        bestFor: 'Aktif hibrit çalışanlar, saha satış ekipleri ve girişimciler',
        keyAdvantage: 'Ana iş merkezlerindeki Plus şubeler + ayda 2 saat toplantı odası kredisi'
      },
      {
        option: 'Listco Pro (Çoklu Ağ + Lounge)',
        pricingOrAccess: '₺7.990 / ay (Yıllık ₺6.790 / ay) · Ayda 30 gün sınırsız + 2 Lounge',
        bestFor: 'Kurucular, yöneticiler ve sık şehirlerarası seyahat eden ekipler',
        keyAdvantage: 'Standart + Plus + Pro plazaların tamamı ve ayda 2 havalimanı lounge hakkı'
      },
      {
        option: 'Nomad Weekly Pass',
        pricingOrAccess: '₺1.950 / 7 gün · Standart + Plus ağda taahhütsüz giriş',
        bestFor: 'Kısa süreli iş seyahatleri ve dönemsel ofis ihtiyacı',
        keyAdvantage: 'Uzun dönem taahhüt olmadan 7 gün kesintisiz çoklu şube erişimi'
      },
      {
        option: 'Tekil Marka Doğrudan Üyeliği',
        pricingOrAccess: 'Markaya ve şubeye göre değişken (genellikle aylık sabit paket)',
        bestFor: 'Her gün aynı lokasyonda sabit çalışma düzeni isteyenler',
        keyAdvantage: 'Sadece o markanın kendi şubelerine özel sabit dolap veya sabit masa seçeneği'
      }
    ],
    sections: [
      {
        heading: 'Adım Adım Çoklu Coworking Erişimi Nasıl Çalışır?',
        paragraphs: [
          'Geleneksel ofis üyeliklerinde her coworking markası için ayrı sözleşme, ayrı fatura ve ayrı kart tanımlaması gerekir. Çoklu ofis ağı modeli bu süreci tek bir dijital üyelik altında birleştirir.',
          'listco.work üzerinde aktif paketiniz tanımlandığında şube kataloğundan bulunduğunuz semte en yakın ve paket katmanınıza uygun ofisi seçersiniz.'
        ],
        bullets: [
          '1. Katman seçimi: İhtiyacınıza göre Standart (8 gün), Plus (15 gün) veya Pro (30 gün sınırsız) planlarından birini başlatın.',
          '2. Şube seçimi: Harita veya ilçe filtresi üzerinden gitmek istediğiniz şubenin doluluk ve erişim katmanını kontrol edin.',
          '3. Dinamik QR & 6 haneli PIN: Pass ekranında şubeye özel, kısa süreli ve tek kullanımlık QR/PIN kodu üretin.',
          '4. Banko doğrulama ve çıkış: Resepsiyon görevlisi kodu doğruladığında girişiniz açılır; ayrılırken tek tıkla çıkış yaparsınız.'
        ]
      },
      {
        heading: 'Katmanlar Arasındaki Şube Erişim Farkı',
        paragraphs: [
          'Şubeler mimari donanım, lokasyon segmenti ve sunduğu olanaklara göre Standart, Plus ve Pro olmak üzere üç net erişim katmanına ayrılır. Üst katmandaki bir abonelik, alt katmandaki tüm şubelere erişim hakkını otomatik olarak kapsar.'
        ]
      }
    ],
    faqs: [
      {
        question: 'Aynı gün içinde farklı şubelere giriş yapabilir miyim?',
        answer:
          'Aktif bir şubede check-in oturumunuz açıkken güvenlik gereği eş zamanlı ikinci bir şubede giriş açılamaz. İlk şubeden çıkış (check-out) yaptıktan sonra aynı gün başka bir uygun şubede yeni QR/PIN üretebilirsiniz.'
      },
      {
        question: 'Tek abonelikle İstanbul dışındaki şehirlerde de çalışabilir miyim?',
        answer:
          'Evet. Listco Pass abonelikleri paket katmanınıza uygun olduğu sürece İstanbul, Ankara, İzmir, Bursa, Antalya, Muğla, Adana ve Gaziantep’teki anlaşmalı şubelerin tamamında geçerlidir.'
      },
      {
        question: 'Her şubeye gitmeden önce rezervasyon zorunlu mudur?',
        answer:
          'Paylaşımlı çalışma masaları (hot-desk) için anlık QR/PIN geçişi destekleyen şubelerde önceden form doldurmadan giriş yapabilirsiniz. Toplantı odaları için ise müsaitlik kontrolü ve ön rezervasyon önerilir.'
      }
    ],
    venueFilterKey: 'multi_network'
  },
  {
    slug: 'istanbul-coworking-ve-paylasimli-ofis-fiyatlari',
    shortTitle: 'İstanbul Coworking & Ofis Fiyatları',
    h1: "İstanbul'da günlük ve aylık coworking ofis fiyatları ne kadar?",
    seoTitle: "İstanbul'da Günlük ve Aylık Coworking Ofis Fiyatları | listco.work",
    seoDescription:
      'İstanbul Levent, Maslak, Kadıköy, Beşiktaş ve Ataşehir bölgelerinde günlük geçiş, aylık çoklu abonelik ve toplantı odası maliyet yapısının şeffaf analizi.',
    category: 'Fiyat Rehberi',
    readTimeMinutes: 5,
    lastUpdatedDisplay: GEO_LAST_UPDATED_DISPLAY,
    lastUpdatedIso: GEO_LAST_UPDATED_ISO,
    includesSelfInComparison: true,
    directAnswer:
      "İstanbul'da paylaşımlı ofis maliyetleri semte (Levent, Maslak, Kadıköy, Ataşehir vb.), mekan segmentine ve kullanım sıklığına göre değişir. Çoklu ofis ağı modeli sunan listco.work üzerinde aylık abonelikler Standart için ₺2.990 (8 gün), Plus için ₺4.490 (15 gün) ve Pro için ₺7.990 (30 gün sınırsız + 2 havalimanı lounge) seviyesindedir; yıllık peşin ödemede %15 indirim uygulanır.",
    comparisonRows: [
      {
        option: 'Günlük Misafir Girişi (Tekil Şube)',
        pricingOrAccess: 'Mekana ve semte göre değişken (tek günlük kullanım)',
        bestFor: 'Ayda 1–3 kez ofis ihtiyacı olan kullanıcılar',
        keyAdvantage: 'Abonelik bağlayıcılığı olmadan tek günlük masa erişimi'
      },
      {
        option: 'Listco Standart Aboneliği',
        pricingOrAccess: '₺2.990 / ay (Yıllık peşin ₺2.540 / ay) · Ayda 8 gün',
        bestFor: 'Haftada 1–2 gün farklı İstanbul semtlerinden çalışanlar',
        keyAdvantage: 'Gün başı maliyetin öngörülebilir olması ve çoklu şube esnekliği'
      },
      {
        option: 'Listco Plus Aboneliği',
        pricingOrAccess: '₺4.490 / ay (Yıllık peşin ₺3.815 / ay) · Ayda 15 gün',
        bestFor: 'Levent, Maslak, Kadıköy ve Şişli’de yoğun çalışan profesyoneller',
        keyAdvantage: 'Aylık 2 saat toplantı kredisi, 1 misafir günü ve günde 1 barista kahve'
      },
      {
        option: 'Listco Pro Aboneliği',
        pricingOrAccess: '₺7.990 / ay (Yıllık peşin ₺6.790 / ay) · 30 gün sınırsız',
        bestFor: 'A+ plazaları ve havalimanı lounge’larını kullanan yöneticiler',
        keyAdvantage: 'Aylık 5 saat toplantı kredisi, 3 misafir günü ve 2 havalimanı lounge geçişi'
      },
      {
        option: 'Kurumsal Hazır Ofis / Özel Oda',
        pricingOrAccess: 'Mekana, oda kişi sayısına ve lokasyona göre değişken',
        bestFor: '4+ kişilik sabit fiziksel oda ve yasal adres isteyen şirketler',
        keyAdvantage: '7/24 özel anahtarlı oda ve tam kurumsal gizlilik'
      }
    ],
    sections: [
      {
        heading: 'İstanbul’da Fiyatları Belirleyen 4 Ana Faktör',
        paragraphs: [
          'İstanbul iş merkezleri Avrupa ve Anadolu yakasında farklı kira ve işletme standartlarına sahiptir. Tekil günlük girişlerde merkezi A+ plazalar ile mahalle tipi butik çalışma alanları arasında ciddi fiyat farkları oluşur.'
        ],
        bullets: [
          'Lokasyon segmenti: Büyükdere Caddesi (Levent–Maslak), Nişantaşı ve Galataport hattı genellikle Plus ve Pro segmentinde yer alır.',
          'Kullanım sıklığı: Ayda 5 günden fazla ofis kullanan bireylerde aylık paketler, tekil günlük giriş toplamına kıyasla daha ekonomik hale gelir.',
          'Dahil edilen hizmetler: Toplantı odası saat kredisi, akustik görüşme kabinleri ve barista ikramları toplam maliyeti doğrudan etkiler.',
          'Faturalandırma dönemi: Yıllık peşin ödemelerde listco.work paketlerinde %15 maliyet avantajı sağlanır.'
        ]
      },
      {
        heading: 'Gizli Maliyet Olmadan Şeffaf Bütçeleme',
        paragraphs: [
          'Geleneksel ofis kiralamalarında elektrik, fiber internet, temizlik, aidat, stopaj ve depozito gibi ek kalemler aylık bütçeyi büyütür. Coworking aboneliklerinde çalışma masası, yüksek hızlı fiber Wi-Fi ve sıcak içecek ikramı tek sabit bedel içinde sunulur.'
        ]
      }
    ],
    faqs: [
      {
        question: 'İstanbul’da en ekonomik Listco Pass paketi hangisidir?',
        answer:
          'Ayda 8 gün erişim sunan Listco Standart paketi aylık ₺2.990 (yıllık peşin ödemede aylık ₺2.540) ile en erişilebilir başlangıç planıdır. Kısa süreli ihtiyaçlar için 7 günlük Nomad Weekly Pass (₺1.950) seçeneği de bulunur.'
      },
      {
        question: 'Toplantı odaları paylaşımlı ofis aboneliğine dahil mi?',
        answer:
          'Listco Plus paketinde ayda 2 saat, Listco Pro paketinde ise ayda 5 saat toplantı odası kredisi dahildir. Ek toplantı saatleri şubenin saatlik tarifesi üzerinden ayrıca rezerve edilebilir.'
      },
      {
        question: 'Fiyatlara KDV ve resmi fatura dahil mi?',
        answer:
          'Kurumsal ve bireysel tüm listco.work aboneliklerinde resmi e-fatura düzenlenir; kurumsal proforma taleplerinde ara toplam ve KDV kırılımı şeffaf şekilde gösterilir.'
      }
    ],
    venueFilterKey: 'istanbul_pricing'
  },
  {
    slug: 'sirketler-icin-hibrit-ofis-aboneligi-karsilastirmasi',
    shortTitle: 'Şirketler İçin Hibrit Ofis Karşılaştırması',
    h1: 'Hibrit çalışan şirketler için sabit ofis mi, paylaşımlı ofis aboneliği mi daha avantajlı?',
    seoTitle: 'Hibrit Şirketler İçin Sabit Ofis vs Paylaşımlı Ofis Aboneliği | listco.work',
    seoDescription:
      'Hibrit ekipler için sabit ofis kiralama ile çoklu paylaşımlı ofis aboneliğinin maliyet, depozito, esneklik ve karma ekip paketi açısından objektif karşılaştırması.',
    category: 'Kurumsal B2B',
    readTimeMinutes: 5,
    lastUpdatedDisplay: GEO_LAST_UPDATED_DISPLAY,
    lastUpdatedIso: GEO_LAST_UPDATED_ISO,
    includesSelfInComparison: true,
    directAnswer:
      'Haftanın yalnızca 1–3 günü ofise gelen veya farklı semt/şehirlerde yaşayan hibrit ekiplerde paylaşımlı ofis aboneliği; depozito, tadilat, aidat ve boş kalan masa maliyetlerini ortadan kaldırdığı için sabit ofis kiralamasına göre daha esnek ve öngörülebilir bir maliyet yapısı sunar. Sabit fiziksel ekipman veya yüksek gizlilik gerektiren tam zamanlı ekiplerde ise sabit hazır ofis daha uygundur.',
    comparisonRows: [
      {
        option: 'Geleneksel Sabit Ofis Kiralama',
        pricingOrAccess: 'Kira + stopaj + depozito + aidat + kurulum (lokasyona göre değişken)',
        bestFor: 'Haftanın 5 günü aynı yerde bulunması zorunlu büyük operasyon ekipleri',
        keyAdvantage: 'Tam marka özelleştirmesi ve uzun vadeli fiziksel mekan kontrolü'
      },
      {
        option: 'Hazır Ofis (Tek Lokasyon)',
        pricingOrAccess: 'Şubeye ve kişi kapasitesine göre aylık sabit sözleşme',
        bestFor: 'Anahtar teslim özel oda isteyen 4–30 kişilik düzenli ekipler',
        keyAdvantage: 'Tadilat ve operasyon yükü olmadan kapalı ekip odası'
      },
      {
        option: 'listco.work Kurumsal Karma Ekip Paketi',
        pricingOrAccess: 'Kişi bazlı Standart (₺2.990), Plus (₺4.490) ve Pro (₺7.990) karışımı · Tek e-fatura',
        bestFor: 'Rol bazlı ofis ihtiyacı değişen hibrit ve uzaktan çalışan şirketler',
        keyAdvantage: 'Yazılımcıya Standart, saha satışa Plus, yöneticiye Pro atayarak bütçe optimizasyonu'
      },
      {
        option: 'Hibrit Model (Küçük Merkez + Listco Pass)',
        pricingOrAccess: 'Merkez oda + ekip geneli esnek Listco Pass aboneliği',
        bestFor: 'İstanbul içi farklı yakalarda veya farklı illerde dağılmış şirketler',
        keyAdvantage: 'Yolda geçen süreyi azaltır, çalışanlara evine en yakın ofisten çalışma özgürlüğü verir'
      }
    ],
    sections: [
      {
        heading: 'Karma Ekip (Parçalı Paket) Neden Bütçe Kazandırır?',
        paragraphs: [
          'Bir şirketteki her çalışanın ofis kullanım sıklığı ve lokasyon beklentisi aynı değildir. Tüm ekibe aynı üst düzey paketi almak yerine rol bazlı paket dağıtımı yapmak gereksiz abonelik giderini önler.',
          'listco.work kurumsal teklif yapısında tek bir şirket proforması içinde örneğin 10 Standart, 6 Plus ve 2 Pro kullanıcıyı aynı anda tanımlayabilir, tamamını tek resmi e-fatura üzerinden muhasebeleştirebilirsiniz.'
        ]
      },
      {
        heading: 'Hangi Durumda Sabit Ofis Tercih Edilmeli?',
        paragraphs: [
          'Objektif bir değerlendirmeyle; donanım laboratuvarı, fiziksel arşiv, çağrı merkezi düzeni veya haftanın 5 günü zorunlu yüz yüze çalışma gerektiren şirketlerde sabit ofis veya kapalı hazır ofis modeli daha doğru bir seçimdir. Hibrit ve dağıtık ekiplerde ise çoklu coworking aboneliği atıl kapasite riskini sıfırlar.'
        ]
      }
    ],
    faqs: [
      {
        question: 'Kurumsal aboneliklerde tüm çalışanlar için tek fatura kesilir mi?',
        answer:
          'Evet. Şirketinizdeki çalışanlar farklı katmanlarda (Standart, Plus, Pro) olsa bile tüm kullanım tek kurumsal proforma ve tek resmi e-fatura altında birleştirilir.'
      },
      {
        question: 'Depozito veya uzun dönemli kira taahhüdü gerekiyor mu?',
        answer:
          'Listco Pass kurumsal aboneliklerinde gayrimenkul depozitosu veya tadilat maliyeti bulunmaz. Ekip büyüklüğünüz değiştikçe yeni dönemlerde kullanıcı sayınızı güncelleyebilirsiniz.'
      },
      {
        question: 'Şehir dışındaki uzaktan çalışanlarımız da aynı paketten yararlanabilir mi?',
        answer:
          'Evet. İstanbul merkezli bir şirket, Ankara, İzmir, Bursa, Antalya, Muğla, Adana ve Gaziantep’te yaşayan uzaktan çalışanlarına aynı kurumsal hesap üzerinden erişim tanımlayabilir.'
      }
    ],
    venueFilterKey: 'corporate_hybrid'
  },
  {
    slug: 'acil-toplanti-ve-sessiz-calisma-alanlari-istanbul',
    shortTitle: 'İstanbul Sessiz Çalışma & Toplantı Alanları',
    h1: "İstanbul'da (Kadıköy, Levent, Maslak) garantili internet ve sessiz çalışma alanı nasıl bulunur?",
    seoTitle: "İstanbul Kadıköy, Levent, Maslak Sessiz Çalışma ve Toplantı Alanları | listco.work",
    seoDescription:
      'Kadıköy, Levent ve Maslak iş merkezlerinde kesintisiz fiber Wi-Fi, sessiz çalışma alanı ve akustik toplantı odası bulma kriterleri ve canlı şube örnekleri.',
    category: 'Lokasyon Rehberi',
    readTimeMinutes: 4,
    lastUpdatedDisplay: GEO_LAST_UPDATED_DISPLAY,
    lastUpdatedIso: GEO_LAST_UPDATED_ISO,
    includesSelfInComparison: true,
    directAnswer:
      "İstanbul'un ana iş merkezleri olan Levent, Maslak ve Kadıköy'de kesintisiz fiber internet ve sessiz toplantı ortamı bulmanın en güvenilir yolu, profesyonel coworking şubelerinin canlı müsaitlik ve akustik kabin filtrelerini kullanmaktır. Kafelerin aksine kurumsal coworking alanları yedekli fiber altyapı, sessiz odak bölümleri ve saatlik rezerve edilebilen kapalı toplantı odaları sunar.",
    comparisonRows: [
      {
        option: 'Kafe / Restoran Çalışması',
        pricingOrAccess: 'Yeme-içme harcamasına bağlı (değişken)',
        bestFor: 'Kısa e-posta kontrolleri ve sesli arama gerektirmeyen işler',
        keyAdvantage: 'Her mahallede kolay bulunabilirlik (ancak internet ve sessizlik garantisi yoktur)'
      },
      {
        option: 'listco.work Anlaşmalı Levent & Maslak Plazaları',
        pricingOrAccess: 'Listco Plus (₺4.490/ay) & Pro (₺7.990/ay) veya saatlik toplantı rezervasyonu',
        bestFor: 'M2 Metro hattında yatırımcı, müşteri görüşmesi ve kritik online sunumlar',
        keyAdvantage: 'Metro çıkışına yürüme mesafesi, yüksek hızlı fiber Wi-Fi ve akustik kabinler'
      },
      {
        option: 'listco.work Kadıköy & Anadolu Yakası Şubeleri',
        pricingOrAccess: 'Listco Standart (₺2.990/ay) ve Plus (₺4.490/ay) seçenekleri',
        bestFor: 'Anadolu yakasında köprü trafiğine girmeden odaklanmak isteyenler',
        keyAdvantage: 'M4 Metro, Marmaray ve vapur bağlantılı sessiz çalışma katları'
      },
      {
        option: 'Saatlik Kapalı Toplantı Odası',
        pricingOrAccess: 'Şubeye göre değişken saatlik tarife (Plus/Pro üyelerde aylık kredi dahil)',
        bestFor: '4–10 kişilik yüz yüze müşteri toplantıları ve sunumlar',
        keyAdvantage: 'Sunum ekranı, akustik yalıtım ve tam gizlilik'
      }
    ],
    sections: [
      {
        heading: 'Kritik Bir Online Toplantı Öncesi Kontrol Listesi',
        paragraphs: [
          'Acil bir müşteri görüşmesi veya teknik mülakat öncesinde yanlış mekan seçimi bağlantı kopmasına ve arka plan gürültüsüne yol açabilir. İstanbul’da mekan seçerken aşağıdaki kriterlere öncelik verilmelidir:'
        ],
        bullets: [
          'Raylı sistem yakınlığı: Levent ve Maslak’ta M2 metro, Kadıköy’de M4 metro / Marmaray bağlantılı şubeler trafik riskini ortadan kaldırır.',
          'Sessiz odak ve telefon kabinleri: Açık çalışma alanından izole edilmiş görüşme alanları kamera açık toplantılarda profesyonel ortam sağlar.',
          'Anlık giriş hızı: QR/PIN doğrulama ile bankoda beklemeden dakikalar içinde masaya geçebilmek acil durumlarda kritik zaman kazandırır.'
        ]
      }
    ],
    faqs: [
      {
        question: 'Levent ve Maslak bölgesinde hangi katmanla giriş yapılabilir?',
        answer:
          'Levent ve Maslak’ta Standart (Kamara vb.), Plus (Workinton, Regus, Plaza Cubes, Impact Hub) ve Pro (Han Spaces, Assembly, Spaces, Servcorp, Kolektif House) katmanlarında çok sayıda şube bulunur.'
      },
      {
        question: 'Kadıköy’de sessiz çalışma alanı ve toplantı odası olan şubeler hangileri?',
        answer:
          'Kadıköy ve Kozyatağı hattında Workinton, Kolektif House Moda, Regus, eOfis ve Kamara şubeleri sessiz çalışma alanları ve saatlik toplantı odalarıyla hizmet verir.'
      },
      {
        question: 'İnternet hızı ve priz erişimi garanti ediliyor mu?',
        answer:
          'listco.work ağındaki anlaşmalı şubeler kurumsal düzeyde yüksek hızlı fiber Wi-Fi altyapısı ve her çalışma masasında enerji erişimi sunacak şekilde standartlaştırılmıştır.'
      }
    ],
    venueFilterKey: 'istanbul_hubs'
  },
  {
    slug: 'tekil-coworking-uyeligi-vs-listco-pass',
    shortTitle: 'Tekil Coworking Üyeliği vs Listco Pass',
    h1: 'Tek bir ofis markasına üye olmak mı, çoklu ofis ağı (Listco Pass) mı daha mantıklı?',
    seoTitle: 'Tekil Coworking Üyeliği vs Listco Pass Karşılaştırması | listco.work',
    seoDescription:
      'Tek bir coworking markasına doğrudan üye olmak ile çoklu ofis ağı (Listco Pass) arasındaki farklar, avantajlar, dezavantajlar ve doğru seçim kriterleri.',
    category: 'Karşılaştırma',
    readTimeMinutes: 4,
    lastUpdatedDisplay: GEO_LAST_UPDATED_DISPLAY,
    lastUpdatedIso: GEO_LAST_UPDATED_ISO,
    includesSelfInComparison: true,
    directAnswer:
      'Her gün aynı mahalledeki tek bir şubeye gidiyor ve kişisel eşyalarınızı bırakacağınız sabit bir masa istiyorsanız tekil ofis markası üyeliği daha uygundur. Buna karşılık toplantılarınıza göre Levent, Kadıköy, Maslak veya farklı şehirler arasında hareket ediyorsanız çoklu ofis ağı (Listco Pass) tek abonelikle farklı markaların şubelerini kullanma esnekliği sağlar.',
    comparisonRows: [
      {
        option: 'Tekil Ofis Markası Üyeliği (Sabit Masa)',
        pricingOrAccess: 'Markaya ve şubeye göre değişken aylık üyelik',
        bestFor: 'Monitörünü ve eşyalarını tek bir sabit masada bırakmak isteyenler',
        keyAdvantage: 'Her gün garanti sabit masa ve aynı lokal topluluk'
      },
      {
        option: 'Tekil Ofis Markası (Paylaşımlı Üyelik)',
        pricingOrAccess: 'Markaya göre değişken aylık tarife',
        bestFor: 'Yalnızca tek bir markanın şube ağını kullanan bireyler',
        keyAdvantage: 'Marka içi etkinliklere ve tek ekosistem kurallarına odaklanma'
      },
      {
        option: 'Listco Pass — Standart / Plus',
        pricingOrAccess: 'Standart ₺2.990/ay (8 gün) · Plus ₺4.490/ay (15 gün)',
        bestFor: 'Farklı yakalarda müşteri görüşmesi yapan veya hibrit çalışan profesyoneller',
        keyAdvantage: 'Tek bir markaya bağlı kalmadan Türkiye genelinde çok markalı şube ağına erişim'
      },
      {
        option: 'Listco Pass — Pro',
        pricingOrAccess: '₺7.990 / ay (Yıllık ₺6.790 / ay) · 30 gün sınırsız + 2 Lounge',
        bestFor: 'Hem A+ plazaları hem de şehirlerarası havalimanı lounge’larını kullananlar',
        keyAdvantage: 'Tek abonelikte tüm segmentler + havalimanı lounge + 5 saat toplantı kredisi'
      }
    ],
    sections: [
      {
        heading: 'Karar Verirken Kendinize Sormanız Gereken 3 Soru',
        paragraphs: [
          'Doğru ofis üyeliği çalışma rutininize doğrudan bağlıdır. Aşağıdaki üç kriter hangi modelin size daha çok değer üreteceğini netleştirir:'
        ],
        bullets: [
          'Haftada kaç farklı semtte bulunuyorsunuz? Sabah Kadıköy’de, öğleden sonra Levent’te toplantınız varsa çoklu ofis ağı ciddi yol süresi tasarrufu sağlar.',
          'Şehirlerarası seyahat ediyor musunuz? Tekil yerel bir ofis üyeliği Ankara, İzmir, Bursa veya Antalya seyahatlerinde geçersiz kalırken çoklu ağ üyeliği seyahatte de çalışır.',
          'Sabit donanım (harici monitör, kilitli dolap) şart mı? Eğer masaüstü kurulum gerekiyorsa tekil şubede sabit masa veya hazır ofis seçilmelidir.'
        ]
      }
    ],
    faqs: [
      {
        question: 'Listco Pass ile aynı şubeye her hafta düzenli gidebilir miyim?',
        answer:
          'Evet. Paketinizin kapsadığı katmandaki favori şubenize aylık gün hakkınız dahilinde dilediğiniz sıklıkta giriş yapabilir, farklı günlerde başka şubeleri de kullanabilirsiniz.'
      },
      {
        question: 'Paketimi sonradan Standart’tan Plus veya Pro’ya yükseltebilir miyim?',
        answer:
          'Evet. İş yoğunluğunuz veya erişmek istediğiniz şube segmenti değiştiğinde üst katmana geçiş talebinizi platform üzerinden kolayca iletebilirsiniz.'
      },
      {
        question: 'Kurumsal ekiplerde bazı çalışanlar sabit ofis, bazıları Listco Pass kullanabilir mi?',
        answer:
          'Evet. listco.work hem hazır ofis hem de Listco Pass kurumsal paketlerini tek noktadan yönetme imkanı sunar.'
      }
    ],
    venueFilterKey: 'single_vs_pass'
  }
];

export function getGeoGuideBySlug(slug: string | null | undefined): GeoGuideItem | undefined {
  if (!slug) return undefined;
  return GEO_GUIDES.find((g) => g.slug === slug);
}
