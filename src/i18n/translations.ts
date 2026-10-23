export type Language = 'tr' | 'en';

export const translations = {
  tr: {
    // Navigation
    home: 'Ana Sayfa',
    discovery: 'Mekanları Keşfet',
    pricing: 'Abonelik Paketleri',
    b2bCheckout: 'B2B Ekip Satın Al',
    partners: 'İş Ortakları İçin',
    listVenue: 'Mekanını Listele',
    passActive: 'Giriş Hakkı: Aktif',
    insideAt: 'İçeride',
    premiumMember: 'Premium Üye',
    standardMember: 'Standart Üye',

    // Hero & Search
    heroTag: 'Türkiye Genelinde 250+ Prestijli Çalışma Alanı',
    heroTitle1: 'Siz İşinize Odaklanın,',
    heroTitle2: 'Mekanı Biz Ayarlayalım!',
    heroDesc: 'Tek bir Listco Pass aboneliğiyle Türkiye genelinde yüzlerce coworking alanı, otel lobisi ve toplantı odasına turnikeden anında giriş yapın.',
    tabInstantPass: 'Listco Pass ile Sınırsız Masaya Eriş',
    tabMeetingRoom: 'Toplantı Odası',
    tabReadyOffice: 'Hazır & Sanal Ofis',
    locationLabel: 'Lokasyon & Semt',
    timeLabel: 'Zaman Dilimi',
    todayInstant: 'Bugün · Hemen Giriş',
    modelLabel: 'Geçiş Modeli',
    turnstileQr: 'Listco Pass QR',
    findSpace: 'Mekanları Listele',

    // Discovery
    instantPassOnly: 'Hemen Giriş (Turnike API)',
    fastFiber: '800+ Mbps Fiber',
    baristaCoffee: 'Barista Kahve',
    quietBooths: 'Sessiz Kabin',
    venuesFound: 'mekan bulundu',
    resetFilters: 'Sıfırla',
    availableDesks: 'Boş Masa',
    occupied: 'Dolu',
    detailsAndEnter: 'Listco Pass ile Masanı Aç',
    showMap: 'Haritayı Göster',
    showList: 'Listeyi Göster',

    // Turnstile & Pass
    liveCodeActive: 'CANLI GİRİŞ KODU AKTİF',
    turnstileOpen: 'Turnikeden Hemen Geç',
    passRemaining: 'Giriş Kaldı',
    scanInstructions: 'Turnike okuyucusuna 10-15 cm mesafeden tutun',
    refreshCode: 'Kodu Yenile',
    backupPin: 'YEDEK GÜVENLİK PIN KODU',
    copyPin: 'PIN Kopyala',
    pinCopied: 'Kopyalandı',
    checkInAction: 'Turnikeden Geçtim & Masama Oturdum',
    checkedInAt: 'Şu an mecandasınız',
    checkOutAction: 'Mekandan Çıkış Yap',
    claimCoffee: 'Ücretsiz İkram Al',
    autoConnectWifi: 'Otomatik Bağlan',
    wifiCredentialsTitle: 'Mekan Wi-Fi Bilgileri',

    // Smart Check-Out Alert
    activeSessionWarning: 'Mekanda oturumunuz açık görünüyor. Masadan ayrıldıysanız kotanızın boşa gitmemesi için lütfen çıkış yapın.',
    activeSessionElapsed: 'Oturum Süresi',

    // Host & Campaign & Luma
    hostContact: 'ŞUBE HOSTU & TOPLULUK SORUMLUSU',
    getSupport: 'Destek Al',
    lumaBadge: 'Luma Etkinliği',
    registerOnLuma: "Luma'da Kayıt Ol →",
    freeForMembers: 'Üyelere Ücretsiz',

    // Auth
    memberEmployee: 'Üye / Çalışan',
    venuePartner: 'İş Ortağı (Mekan Sahibi)',
    welcomeBack: 'Tekrar Hoş Geldiniz',
    createAccount: 'Hesap Oluşturun',
    googleSignIn: 'Google ile Giriş',
    appleSignIn: 'Apple ile Giriş',
    emailLabel: 'İş E-Posta Adresi',
    passwordLabel: 'Şifre',
    loginAction: 'Giriş Yap & Turnikeye Bağlan',
    registerAction: 'Hesabımı Oluştur',
    signOut: 'Çıkış Yap'
  },
  en: {
    // Navigation
    home: 'Home',
    discovery: 'Explore Spaces',
    pricing: 'Plans & Pricing',
    b2bCheckout: 'B2B Team Pass',
    partners: 'For Partners',
    listVenue: 'List Your Space',
    passActive: 'Pass Status: Active',
    insideAt: 'Checked In',
    premiumMember: 'Premium Member',
    standardMember: 'Standard Member',

    // Hero & Search
    heroTag: '250+ Prestigious Workspaces Across Turkey',
    heroTitle1: 'Focus on Your Work,',
    heroTitle2: 'We Handle the Space!',
    heroDesc: 'Access hundreds of coworking spaces, hotel lounges, and meeting rooms across Turkey with a single Listco Pass subscription.',
    tabInstantPass: 'Access Unlimited Desks with Listco Pass',
    tabMeetingRoom: 'Meeting Room',
    tabReadyOffice: 'Serviced Office',
    locationLabel: 'Location & District',
    timeLabel: 'Time Frame',
    todayInstant: 'Today · Instant Access',
    modelLabel: 'Access Mode',
    turnstileQr: 'Listco Pass QR',
    findSpace: 'Explore Venues',

    // Discovery
    instantPassOnly: 'Instant Turnstile Access',
    fastFiber: '800+ Mbps Fiber',
    baristaCoffee: 'Barista Coffee',
    quietBooths: 'Quiet Pods',
    venuesFound: 'spaces found',
    resetFilters: 'Reset',
    availableDesks: 'Desks Free',
    occupied: 'Occupied',
    detailsAndEnter: 'Unlock Desk with Listco Pass',
    showMap: 'Show Map',
    showList: 'Show List',

    // Turnstile & Pass
    liveCodeActive: 'LIVE TURNSTILE CODE ACTIVE',
    turnstileOpen: 'Instant Turnstile Access',
    passRemaining: 'Passes Left',
    scanInstructions: 'Hold 10-15 cm away from the turnstile scanner',
    refreshCode: 'Refresh Code',
    backupPin: 'BACKUP SECURITY PIN CODE',
    copyPin: 'Copy PIN',
    pinCopied: 'Copied',
    checkInAction: 'Checked In & Seated at Desk',
    checkedInAt: 'You are currently inside',
    checkOutAction: 'Check Out of Space',
    claimCoffee: 'Claim Free Drink',
    autoConnectWifi: 'Auto Connect',
    wifiCredentialsTitle: 'Space Wi-Fi Info',

    // Smart Check-Out Alert
    activeSessionWarning: 'Your workspace session is currently active. If you have left, please check out to prevent unused quota deduction.',
    activeSessionElapsed: 'Session Duration',

    // Host & Campaign & Luma
    hostContact: 'COMMUNITY MANAGER & HOST',
    getSupport: 'Get Help',
    lumaBadge: 'Luma Event',
    registerOnLuma: 'Register on Luma →',
    freeForMembers: 'Free for Members',

    // Auth
    memberEmployee: 'Member / Employee',
    venuePartner: 'Venue Partner',
    welcomeBack: 'Welcome Back',
    createAccount: 'Create Account',
    googleSignIn: 'Sign in with Google',
    appleSignIn: 'Sign in with Apple',
    emailLabel: 'Work Email Address',
    passwordLabel: 'Password',
    loginAction: 'Sign In & Connect Pass',
    registerAction: 'Create My Account',
    signOut: 'Sign Out'
  }
};
