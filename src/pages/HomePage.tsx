import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Heart,
  Map as MapIcon,
  RotateCcw,
  CreditCard,
  MapPin,
  QrCode,
  Coffee
} from 'lucide-react';
import { useApp, ScreenName } from '../context/AppContext';
import { ImageWithFallback } from '../components/common/ImageWithFallback';
import { useSEO } from '../hooks/useSEO';
import { Venue, WorkspaceCategory } from '../types';
import { resolveVenuePassTier } from '../utils/tierUtils';

interface BusinessHubItem {
  id: string;
  label: string;
  city: string;
  district: string;
  fallbackImage: string;
}

const POPULAR_BUSINESS_HUBS: BusinessHubItem[] = [
  {
    id: 'levent',
    label: 'Levent',
    city: 'İstanbul',
    district: 'Levent',
    fallbackImage:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=640&q=75'
  },
  {
    id: 'maslak',
    label: 'Maslak',
    city: 'İstanbul',
    district: 'Maslak',
    fallbackImage:
      'https://images.unsplash.com/photo-1479839672679-a46483c0e7c8?auto=format&fit=crop&w=640&q=75'
  },
  {
    id: 'kadikoy',
    label: 'Kadıköy',
    city: 'İstanbul',
    district: 'Kadıköy',
    fallbackImage:
      'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=640&q=75'
  },
  {
    id: 'besiktas',
    label: 'Beşiktaş',
    city: 'İstanbul',
    district: 'Beşiktaş',
    fallbackImage:
      'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=640&q=75'
  },
  {
    id: 'atasehir',
    label: 'Ataşehir',
    city: 'İstanbul',
    district: 'Ataşehir',
    fallbackImage:
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=640&q=75'
  },
  {
    id: 'sisli',
    label: 'Şişli',
    city: 'İstanbul',
    district: 'Şişli',
    fallbackImage:
      'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=640&q=75'
  },
  {
    id: 'ankara-cankaya',
    label: 'Ankara · Çankaya',
    city: 'Ankara',
    district: 'Çankaya',
    fallbackImage:
      'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=640&q=75'
  },
  {
    id: 'izmir-alsancak',
    label: 'İzmir · Alsancak',
    city: 'İzmir',
    district: 'Alsancak',
    fallbackImage:
      'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=640&q=75'
  },
  {
    id: 'bursa-nilufer',
    label: 'Bursa · Nilüfer',
    city: 'Bursa',
    district: 'Nilüfer',
    fallbackImage:
      'https://images.unsplash.com/photo-1486325212027-8081e485255e?auto=format&fit=crop&w=640&q=75'
  }
];

const MEETING_OFFICE_FALLBACK_IMAGES: string[] = [
  'https://images.unsplash.com/photo-1577412647305-991150c7d163?auto=format&fit=crop&w=640&q=75',
  'https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=640&q=75',
  'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=640&q=75',
  'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=640&q=75',
  'https://images.unsplash.com/photo-1497215842964-222b430dc094?auto=format&fit=crop&w=640&q=75',
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=640&q=75'
];

type InspirationTabKey =
  | 'popular'
  | 'istanbul'
  | 'ankara'
  | 'izmir'
  | 'meetings'
  | 'lounge';

interface InspirationLinkItem {
  title: string;
  subtitle: string;
  href: string;
  screen: ScreenName;
  city?: string;
  query?: string;
  workspaceType?: WorkspaceCategory;
  passTier?: string;
}

const INSPIRATION_TABS: { key: InspirationTabKey; label: string }[] = [
  { key: 'popular', label: 'Popüler' },
  { key: 'istanbul', label: 'İstanbul' },
  { key: 'ankara', label: 'Ankara' },
  { key: 'izmir', label: 'İzmir' },
  { key: 'meetings', label: 'Toplantı Odaları' },
  { key: 'lounge', label: 'Havalimanı Lounge' }
];

function normalizeText(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

function matchesHub(venue: Venue, city: string, district: string): boolean {
  if (normalizeText(venue.city) !== normalizeText(city)) return false;
  const distNorm = normalizeText(district);
  const haystack = normalizeText(
    `${venue.district || ''} ${venue.name || ''} ${venue.shortLocation || ''} ${venue.address || ''}`
  );
  if (distNorm === 'sisli') {
    return haystack.includes('sisli') || haystack.includes('nisantasi') || haystack.includes('bomonti') || haystack.includes('mecidiyekoy');
  }
  return haystack.includes(distNorm);
}

function formatRatingTr(rating: number): string {
  return (rating || 4.8).toFixed(1).replace('.', ',');
}

function getTierDisplayLabel(venue: Venue): 'Standart' | 'Plus' | 'Pro' {
  const tier = resolveVenuePassTier(venue);
  if (tier === 'pro') return 'Pro';
  if (tier === 'plus') return 'Plus';
  return 'Standart';
}

function getVenueHref(venue: Venue): string {
  const slug =
    venue.slug ||
    normalizeText(venue.name)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  return `/mekan/${slug}`;
}

function getShortPerk(venue: Venue): string {
  if (venue.perks && venue.perks.length > 0) {
    return venue.perks.slice(0, 2).join(' & ');
  }
  if (venue.features?.highSpeedFiber && venue.features?.baristaCoffee) {
    return 'Fiber Wi-Fi & Kahve';
  }
  if (venue.features?.quietBooths) {
    return 'Sessiz Kabinler';
  }
  return 'Fiber Wi-Fi & Çalışma Alanı';
}

export const HomePage: React.FC = () => {
  useSEO({
    title: 'listco.work | Türkiye Genelinde Coworking, Toplantı Odası & Listco Pass',
    description:
      'Tek abonelikle Türkiye genelindeki anlaşmalı coworking alanlarına, toplantı odalarına ve hazır ofislere QR kodla anında giriş yapın.',
    canonicalPath: '/'
  });

  const {
    venues,
    filteredVenues,
    filters,
    setFilters,
    resetFilters,
    navigateTo,
    formatPrice,
    toggleSaveVenue,
    isVenueSaved
  } = useApp();

  const [passRowPage, setPassRowPage] = useState(0);
  const [meetingRowPage, setMeetingRowPage] = useState(0);
  const [activeInspirationTab, setActiveInspirationTab] =
    useState<InspirationTabKey>('popular');

  const hubStripRef = useRef<HTMLDivElement | null>(null);

  const activeVenues = useMemo(
    () => venues.filter((v) => v.status !== 'closed'),
    [venues]
  );

  // Reset pagination whenever filters change
  useEffect(() => {
    setPassRowPage(0);
    setMeetingRowPage(0);
  }, [
    filters.city,
    filters.query,
    filters.workspaceType,
    filters.passTier,
    filters.teamSize
  ]);

  // Precompute dynamic hub counts while keeping unique exterior city/plaza architecture photos
  const hubsWithStats = useMemo(() => {
    return POPULAR_BUSINESS_HUBS.map((hub) => {
      const matched = activeVenues.filter((v) =>
        matchesHub(v, hub.city, hub.district)
      );
      return {
        ...hub,
        count: matched.length,
        image: hub.fallbackImage
      };
    });
  }, [activeVenues]);

  // Row 2: Live filtered venues for main Pass / Category row
  const passRowVenues = useMemo(() => {
    const list = filteredVenues.length > 0 ? filteredVenues : [];
    return [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }, [filteredVenues]);

  const PAGE_SIZE = 6;
  const passTotalPages = Math.max(1, Math.ceil(passRowVenues.length / PAGE_SIZE));
  const safePassPage = Math.min(passRowPage, passTotalPages - 1);
  const visiblePassVenues = passRowVenues.slice(
    safePassPage * PAGE_SIZE,
    safePassPage * PAGE_SIZE + PAGE_SIZE
  );

  // Track IDs & cover photos shown in Row 2 so Row 3 never repeats the same venues or visuals
  const displayedPassVenueIds = useMemo(
    () => new Set(visiblePassVenues.map((v) => v.id)),
    [visiblePassVenues]
  );
  const displayedPassImageUrls = useMemo(
    () => new Set(visiblePassVenues.map((v) => v.coverImage).filter(Boolean)),
    [visiblePassVenues]
  );

  // Row 3: Live Meeting Rooms & Ready Offices from Firestore (strictly excluding Row 2 venues)
  const meetingAndOfficeVenues = useMemo(() => {
    const matchesMeetingOrOffice = (v: Venue) =>
      v.supportedModels?.includes('meeting_room') ||
      v.supportedModels?.includes('private_office') ||
      v.subUnits?.some((u) => u.type === 'meeting' || u.type === 'private') ||
      Boolean(v.hourlyMeetingPrice && v.hourlyMeetingPrice > 0) ||
      Boolean(v.monthlyReadyOfficePrice && v.monthlyReadyOfficePrice > 0);

    const scoreMeetingOffice = (v: Venue) => {
      let score = (v.rating || 4.7) * 10;
      if (v.subUnits?.some((u) => u.type === 'meeting' || u.type === 'private')) score += 15;
      if (v.supportedModels?.includes('meeting_room') && v.supportedModels?.includes('private_office')) score += 8;
      if (v.galleryImages && v.galleryImages.length > 1) score += 5;
      return score;
    };

    // Match active city/district filter first, excluding venues already visible in Row 2
    const scopedDistinct = activeVenues.filter((v) => {
      if (displayedPassVenueIds.has(v.id)) return false;
      if (!matchesMeetingOrOffice(v)) return false;
      if (
        filters.city &&
        filters.city !== 'Tüm Türkiye' &&
        filters.city !== 'Tümü' &&
        normalizeText(v.city) !== normalizeText(filters.city)
      ) {
        return false;
      }
      if (filters.query.trim()) {
        const q = normalizeText(filters.query.trim());
        const hay = normalizeText(
          `${v.name} ${v.district} ${v.shortLocation || ''} ${v.address || ''}`
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sortedScoped = [...scopedDistinct].sort(
      (a, b) => scoreMeetingOffice(b) - scoreMeetingOffice(a)
    );

    if (sortedScoped.length >= PAGE_SIZE) {
      return sortedScoped;
    }

    // Top up with other distinct meeting/office venues (same city first, then nationwide)
    const seenIds = new Set<string>([...displayedPassVenueIds, ...sortedScoped.map((v) => v.id)]);
    const remainingPool = activeVenues
      .filter((v) => !seenIds.has(v.id) && matchesMeetingOrOffice(v))
      .sort((a, b) => {
        const sameCityA =
          filters.city &&
          filters.city !== 'Tüm Türkiye' &&
          normalizeText(a.city) === normalizeText(filters.city)
            ? 1
            : 0;
        const sameCityB =
          filters.city &&
          filters.city !== 'Tüm Türkiye' &&
          normalizeText(b.city) === normalizeText(filters.city)
            ? 1
            : 0;
        if (sameCityB !== sameCityA) return sameCityB - sameCityA;
        return scoreMeetingOffice(b) - scoreMeetingOffice(a);
      });

    return [...sortedScoped, ...remainingPool];
  }, [activeVenues, filters.city, filters.query, displayedPassVenueIds]);

  const meetingTotalPages = Math.max(
    1,
    Math.ceil(meetingAndOfficeVenues.length / PAGE_SIZE)
  );
  const safeMeetingPage = Math.min(meetingRowPage, meetingTotalPages - 1);
  const visibleMeetingVenues = meetingAndOfficeVenues.slice(
    safeMeetingPage * PAGE_SIZE,
    safeMeetingPage * PAGE_SIZE + PAGE_SIZE
  );

  const hasActiveFilter =
    (filters.city && filters.city !== 'Tüm Türkiye' && filters.city !== 'Tümü') ||
    Boolean(filters.query.trim()) ||
    (filters.passTier && filters.passTier !== 'all') ||
    (filters.workspaceType && filters.workspaceType !== 'all');

  const handleToggleHub = (hub: BusinessHubItem) => {
    const isCurrentlyActive =
      normalizeText(filters.city) === normalizeText(hub.city) &&
      normalizeText(filters.query) === normalizeText(hub.district);

    if (isCurrentlyActive) {
      setFilters((prev) => ({
        ...prev,
        city: 'Tüm Türkiye',
        query: ''
      }));
    } else {
      setFilters((prev) => ({
        ...prev,
        city: hub.city,
        query: hub.district
      }));
    }
  };

  const scrollHubStrip = (direction: 'left' | 'right') => {
    if (!hubStripRef.current) return;
    hubStripRef.current.scrollBy({
      left: direction === 'left' ? -320 : 320,
      behavior: 'smooth'
    });
  };

  const handleSpaNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    screen: ScreenName,
    param?: string
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      navigateTo(screen, param);
    }
  };

  const countByCityDistrict = (city: string, district?: string) => {
    return activeVenues.filter((v) => {
      if (city !== 'Tüm Türkiye' && normalizeText(v.city) !== normalizeText(city)) {
        return false;
      }
      if (!district) return true;
      return matchesHub(v, city, district);
    }).length;
  };

  // Dynamic Inspiration / SEO Links Grid per Tab
  const inspirationLinks: InspirationLinkItem[] = useMemo(() => {
    if (activeInspirationTab === 'istanbul') {
      return [
        {
          title: 'Levent Coworking',
          subtitle: `${countByCityDistrict('İstanbul', 'Levent')} esnek mekan`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Levent'
        },
        {
          title: 'Maslak Hazır Ofis',
          subtitle: `${countByCityDistrict('İstanbul', 'Maslak')} kurumsal plaza`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Maslak',
          workspaceType: 'ready_office'
        },
        {
          title: 'Kadıköy Paylaşımlı Ofis',
          subtitle: `${countByCityDistrict('İstanbul', 'Kadıköy')} yaratıcı merkez`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Kadıköy'
        },
        {
          title: 'Beşiktaş Toplantı Odası',
          subtitle: `${countByCityDistrict('İstanbul', 'Beşiktaş')} merkezi şube`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Beşiktaş',
          workspaceType: 'meeting'
        },
        {
          title: 'Ataşehir Finans Merkezi',
          subtitle: `${countByCityDistrict('İstanbul', 'Ataşehir')} modern şube`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Ataşehir'
        },
        {
          title: 'Şişli & Nişantaşı',
          subtitle: `${countByCityDistrict('İstanbul', 'Şişli')} butik alan`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Şişli'
        },
        {
          title: 'Ümraniye Teknoloji',
          subtitle: `${countByCityDistrict('İstanbul', 'Ümraniye')} büyük kampüs`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Ümraniye'
        },
        {
          title: 'Beyoğlu & Karaköy',
          subtitle: `${countByCityDistrict('İstanbul', 'Beyoğlu')} tasarım alanı`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Beyoğlu'
        },
        {
          title: 'Bakırköy & Florya',
          subtitle: 'Avrupa yakası şubeleri',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Bakırköy'
        },
        {
          title: 'Sarıyer & Vadistanbul',
          subtitle: 'Kuzey iş hattı',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Sarıyer'
        },
        {
          title: 'İstanbul Pro Plazalar',
          subtitle: 'Listco Pro erişimi',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          passTier: 'pro'
        },
        {
          title: 'Tüm İstanbul Şubeleri',
          subtitle: `${countByCityDistrict('İstanbul')} aktif şube`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul'
        }
      ];
    }

    if (activeInspirationTab === 'ankara') {
      return [
        {
          title: 'Çankaya Coworking',
          subtitle: `${countByCityDistrict('Ankara', 'Çankaya')} şube`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'Ankara',
          query: 'Çankaya'
        },
        {
          title: 'Söğütözü Plazaları',
          subtitle: 'Kurumsal ofis hattı',
          href: '/kesfet',
          screen: 'discovery',
          city: 'Ankara',
          query: 'Söğütözü'
        },
        {
          title: 'ODTÜ Teknokent',
          subtitle: 'Girişim & teknoloji ağı',
          href: '/kesfet',
          screen: 'discovery',
          city: 'Ankara',
          query: 'ODTÜ'
        },
        {
          title: 'Ankara Toplantı Odaları',
          subtitle: 'Saatlik sunum salonları',
          href: '/kesfet',
          screen: 'discovery',
          city: 'Ankara',
          workspaceType: 'meeting'
        },
        {
          title: 'Ankara Hazır Ofisler',
          subtitle: 'Özel ekip odaları',
          href: '/kesfet',
          screen: 'discovery',
          city: 'Ankara',
          workspaceType: 'ready_office'
        },
        {
          title: 'Tüm Ankara Şubeleri',
          subtitle: `${countByCityDistrict('Ankara')} aktif şube`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'Ankara'
        }
      ];
    }

    if (activeInspirationTab === 'izmir') {
      return [
        {
          title: 'Alsancak Açık Masa',
          subtitle: `${countByCityDistrict('İzmir', 'Alsancak')} sahil ofisi`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'İzmir',
          query: 'Alsancak'
        },
        {
          title: 'Bayraklı İş Kuleleri',
          subtitle: 'Mistral & Folkart hattı',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İzmir',
          query: 'Bayraklı'
        },
        {
          title: 'Konak & Merkez',
          subtitle: 'Merkezi ofis çözümleri',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İzmir',
          query: 'Konak'
        },
        {
          title: 'İzmir Toplantı Odaları',
          subtitle: 'Saatlik kurumsal salonlar',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İzmir',
          workspaceType: 'meeting'
        },
        {
          title: 'İzmir Listco Pass',
          subtitle: 'Tek kartla tüm şubeler',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İzmir',
          workspaceType: 'pass'
        },
        {
          title: 'Tüm İzmir Şubeleri',
          subtitle: `${countByCityDistrict('İzmir')} aktif şube`,
          href: '/kesfet',
          screen: 'discovery',
          city: 'İzmir'
        }
      ];
    }

    if (activeInspirationTab === 'meetings') {
      return [
        {
          title: 'Levent Toplantı Odaları',
          subtitle: 'M2 Metro hattı',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Levent',
          workspaceType: 'meeting'
        },
        {
          title: 'Maslak Boardroom',
          subtitle: 'Kurul & sunum salonları',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Maslak',
          workspaceType: 'meeting'
        },
        {
          title: 'Kadıköy Toplantı Alanları',
          subtitle: 'Anadolu yakası erişimi',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Kadıköy',
          workspaceType: 'meeting'
        },
        {
          title: 'Ataşehir Kurumsal Salon',
          subtitle: 'Finans merkezi çevresi',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İstanbul',
          query: 'Ataşehir',
          workspaceType: 'meeting'
        },
        {
          title: 'Ankara Toplantı Salonları',
          subtitle: 'Çankaya & Söğütözü',
          href: '/kesfet',
          screen: 'discovery',
          city: 'Ankara',
          workspaceType: 'meeting'
        },
        {
          title: 'İzmir Toplantı Odaları',
          subtitle: 'Alsancak & Bayraklı',
          href: '/kesfet',
          screen: 'discovery',
          city: 'İzmir',
          workspaceType: 'meeting'
        }
      ];
    }

    if (activeInspirationTab === 'lounge') {
      return [
        {
          title: 'İstanbul Havalimanı (IST)',
          subtitle: 'Listco Pro · Ayda 2 geçiş',
          href: '/listco-pass-paketler',
          screen: 'pricing'
        },
        {
          title: 'Sabiha Gökçen (SAW)',
          subtitle: 'Listco Pro lounge hakkı',
          href: '/listco-pass-paketler',
          screen: 'pricing'
        },
        {
          title: 'Ankara Esenboğa (ESB)',
          subtitle: 'Uçuş öncesi sessiz alan',
          href: '/listco-pass-paketler',
          screen: 'pricing'
        },
        {
          title: 'İzmir Adnan Menderes (ADB)',
          subtitle: 'Yüksek hızlı Wi-Fi & ikram',
          href: '/listco-pass-paketler',
          screen: 'pricing'
        },
        {
          title: 'Pro Plazalar & Lobiler',
          subtitle: 'A+ kurumsal çalışma ağı',
          href: '/kesfet',
          screen: 'discovery',
          passTier: 'pro'
        },
        {
          title: 'Listco Pro Paket Detayı',
          subtitle: '30 gün sınırsız + 2 Lounge',
          href: '/listco-pass-paketler',
          screen: 'pricing'
        }
      ];
    }

    // Default: Popüler (12 items — 2 full rows of 6)
    return [
      {
        title: 'Levent Coworking',
        subtitle: `${countByCityDistrict('İstanbul', 'Levent')} esnek mekan`,
        href: '/kesfet',
        screen: 'discovery',
        city: 'İstanbul',
        query: 'Levent'
      },
      {
        title: 'Maslak Hazır Ofis',
        subtitle: `${countByCityDistrict('İstanbul', 'Maslak')} kurumsal plaza`,
        href: '/kesfet',
        screen: 'discovery',
        city: 'İstanbul',
        query: 'Maslak',
        workspaceType: 'ready_office'
      },
      {
        title: 'Kadıköy Paylaşımlı Ofis',
        subtitle: `${countByCityDistrict('İstanbul', 'Kadıköy')} yaratıcı merkez`,
        href: '/kesfet',
        screen: 'discovery',
        city: 'İstanbul',
        query: 'Kadıköy'
      },
      {
        title: 'Beşiktaş Toplantı Odası',
        subtitle: `${countByCityDistrict('İstanbul', 'Beşiktaş')} merkezi şube`,
        href: '/kesfet',
        screen: 'discovery',
        city: 'İstanbul',
        query: 'Beşiktaş',
        workspaceType: 'meeting'
      },
      {
        title: 'Ataşehir Finans Merkezi',
        subtitle: `${countByCityDistrict('İstanbul', 'Ataşehir')} modern şube`,
        href: '/kesfet',
        screen: 'discovery',
        city: 'İstanbul',
        query: 'Ataşehir'
      },
      {
        title: 'Şişli & Nişantaşı',
        subtitle: `${countByCityDistrict('İstanbul', 'Şişli')} butik alan`,
        href: '/kesfet',
        screen: 'discovery',
        city: 'İstanbul',
        query: 'Şişli'
      },
      {
        title: 'Çankaya Sanal Ofis',
        subtitle: `${countByCityDistrict('Ankara', 'Çankaya')} Ankara şubesi`,
        href: '/kesfet',
        screen: 'discovery',
        city: 'Ankara',
        query: 'Çankaya'
      },
      {
        title: 'Alsancak Açık Masa',
        subtitle: `${countByCityDistrict('İzmir', 'Alsancak')} sahil ofisi`,
        href: '/kesfet',
        screen: 'discovery',
        city: 'İzmir',
        query: 'Alsancak'
      },
      {
        title: 'Beyoğlu & Karaköy',
        subtitle: `${countByCityDistrict('İstanbul', 'Beyoğlu')} tasarım alanı`,
        href: '/kesfet',
        screen: 'discovery',
        city: 'İstanbul',
        query: 'Beyoğlu'
      },
      {
        title: 'Ümraniye Teknoloji',
        subtitle: `${countByCityDistrict('İstanbul', 'Ümraniye')} büyük kampüs`,
        href: '/kesfet',
        screen: 'discovery',
        city: 'İstanbul',
        query: 'Ümraniye'
      },
      {
        title: 'Nilüfer İş Merkezi',
        subtitle: `${countByCityDistrict('Bursa', 'Nilüfer')} Bursa şubesi`,
        href: '/kesfet',
        screen: 'discovery',
        city: 'Bursa',
        query: 'Nilüfer'
      },
      {
        title: 'İGA Havalimanı Pass',
        subtitle: 'Listco Pro lounge erişimi',
        href: '/listco-pass-paketler',
        screen: 'pricing'
      }
    ];
  }, [activeInspirationTab, activeVenues]);

  const handleInspirationClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: InspirationLinkItem
  ) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      if (item.screen === 'discovery') {
        setFilters((prev) => ({
          ...prev,
          city: item.city || 'Tüm Türkiye',
          query: item.query || '',
          workspaceType: item.workspaceType || 'all',
          passTier: item.passTier || 'all'
        }));
      }
      navigateTo(item.screen);
    }
  };

  const passSectionHeading = useMemo(() => {
    if (filters.query.trim()) {
      return `${filters.query} bölgesindeki çalışma alanları`;
    }
    if (filters.workspaceType === 'meeting') {
      return 'Toplantı odası sunan şubeler';
    }
    if (filters.workspaceType === 'ready_office') {
      return 'Hazır ofis ve ekip alanları';
    }
    return 'Listco Pass ile hemen çalış';
  }, [filters.query, filters.workspaceType]);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-16 space-y-8">
        {/* ROW 1: POPÜLER İŞ MERKEZLERİ (9'lu Kompakt Kare Şerit) */}
        <section aria-labelledby="districts-heading">
          <div className="flex items-center justify-between mb-3">
            <h1
              id="districts-heading"
              className="font-display text-[20px] font-bold text-slate-900 tracking-tight"
            >
              Popüler iş merkezleri
            </h1>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollHubStrip('left')}
                aria-label="Önceki iş merkezleri"
                className="w-7 h-7 rounded-full border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-800 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollHubStrip('right')}
                aria-label="Sonraki iş merkezleri"
                className="w-7 h-7 rounded-full border border-slate-300 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-800 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={hubStripRef}
            className="flex lg:grid lg:grid-cols-9 gap-3 overflow-x-auto lg:overflow-visible pb-1 no-scrollbar"
          >
            {hubsWithStats.map((hub, index) => {
              const isSelected =
                normalizeText(filters.city) === normalizeText(hub.city) &&
                normalizeText(filters.query) === normalizeText(hub.district);

              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => handleToggleHub(hub)}
                  aria-pressed={isSelected}
                  className="group text-left shrink-0 w-[108px] sm:w-[120px] lg:w-auto focus:outline-none cursor-pointer"
                >
                  <div
                    className={`aspect-square rounded-xl overflow-hidden bg-slate-100 mb-1.5 transition-all ${
                      isSelected
                        ? 'ring-2 ring-slate-900 ring-offset-2 border border-slate-900'
                        : 'border border-slate-200/90 group-hover:border-slate-400'
                    }`}
                  >
                    <ImageWithFallback
                      src={hub.image}
                      alt={`${hub.label} coworking ve paylaşımlı ofisler`}
                      priority={index < 4}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div
                    className={`text-[12px] font-semibold truncate leading-tight ${
                      isSelected ? 'text-[#F97316] font-bold' : 'text-slate-900'
                    }`}
                  >
                    {hub.label}
                  </div>
                  <div className="text-[12px] text-slate-500 tabular-nums leading-snug">
                    {hub.count} şube
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ROW 2: DİNAMİK ŞUBE KARTLARI ("Listco Pass ile hemen çalış →") */}
        <section aria-labelledby="pass-venues-heading">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-3 flex-wrap">
              <a
                href="/kesfet"
                onClick={(e) => handleSpaNav(e, 'discovery')}
                className="group inline-flex items-center gap-1.5"
              >
                <h2
                  id="pass-venues-heading"
                  className="font-display text-[20px] font-bold text-slate-900 tracking-tight group-hover:underline"
                >
                  {passSectionHeading}
                </h2>
                <ArrowRight className="w-5 h-5 text-slate-900 group-hover:translate-x-0.5 transition-transform" />
              </a>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-950 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Filtreyi temizle ({passRowVenues.length})</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <a
                href="/kesfet"
                onClick={(e) => handleSpaNav(e, 'discovery')}
                className="text-[13px] font-semibold text-slate-700 hover:text-slate-950 hover:underline transition-colors whitespace-nowrap mr-1 tabular-nums"
              >
                Tümünü gör ({passRowVenues.length})
              </a>
              <button
                type="button"
                onClick={() => setPassRowPage((p) => Math.max(0, p - 1))}
                disabled={safePassPage === 0}
                aria-label="Önceki şubeler"
                className="w-7 h-7 rounded-full border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-slate-800 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setPassRowPage((p) => Math.min(passTotalPages - 1, p + 1))
                }
                disabled={safePassPage >= passTotalPages - 1}
                aria-label="Sonraki şubeler"
                className="w-7 h-7 rounded-full border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-slate-800 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {visiblePassVenues.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {visiblePassVenues.map((venue) => {
                const tierLabel = getTierDisplayLabel(venue);
                const saved = isVenueSaved(venue.id);
                const venueHref = getVenueHref(venue);

                return (
                  <article key={venue.id} className="group">
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 mb-2">
                      <a
                        href={venueHref}
                        onClick={(e) => handleSpaNav(e, 'detail', venue.id)}
                        className="block w-full h-full"
                      >
                        <ImageWithFallback
                          src={venue.coverImage}
                          alt={venue.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </a>
                      <span className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/92 backdrop-blur-xs text-[11px] font-bold text-slate-900 shadow-xs">
                        {tierLabel}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSaveVenue(venue.id);
                        }}
                        aria-label={saved ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center hover:scale-110 transition-transform cursor-pointer shadow-xs"
                      >
                        <Heart
                          className={`w-4 h-4 transition-colors ${
                            saved
                              ? 'fill-[#F97316] text-[#F97316]'
                              : 'text-slate-700 hover:text-slate-950'
                          }`}
                        />
                      </button>
                    </div>

                    <a
                      href={venueHref}
                      onClick={(e) => handleSpaNav(e, 'detail', venue.id)}
                      className="block focus:outline-none"
                    >
                      <h3 className="text-[14px] font-semibold text-slate-900 truncate leading-snug group-hover:text-[#F97316] transition-colors">
                        {venue.name}
                      </h3>
                      <p className="text-[13px] text-slate-500 truncate leading-snug">
                        {venue.district} · {getShortPerk(venue)}
                      </p>
                      <p className="text-[12px] font-semibold text-slate-900 mt-0.5 tabular-nums truncate">
                        Listco {tierLabel} ile dahil · ★ {formatRatingTr(venue.rating)}
                      </p>
                    </a>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-800">
                Seçili filtre kriterlerine uygun şube bulunamadı.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold hover:bg-black transition-colors cursor-pointer"
              >
                Tüm Şubeleri Göster
              </button>
            </div>
          )}
        </section>

        {/* SUBSCRIPTION CONVERSION STRIP */}
        <section
          aria-label="Listco Pass Abonelik"
          className="w-full rounded-2xl bg-[#0F172A] border border-slate-800 shadow-lg px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-white"
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F97316] text-white text-[11px] font-bold tracking-wider uppercase">
                LISTCO PASS
              </span>
              <h2 className="font-display text-[17px] sm:text-[18px] leading-snug font-bold text-white">
                Tek abonelikle Türkiye'deki 90+ çalışma alanına erişin.
              </h2>
            </div>
            <p className="text-[13px] text-slate-300 leading-relaxed">
              Her mekana ayrı ödeme yapmayın. Standart, Plus ve Pro paketleriyle QR kodla anında giriş yapın.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
            <a
              href="/listco-pass-paketler"
              onClick={(e) => handleSpaNav(e, 'pricing')}
              className="flex-1 md:flex-none inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#F97316] hover:bg-[#ea580c] text-white text-[14px] font-bold transition-colors shadow-xs whitespace-nowrap"
            >
              Paketleri İncele →
            </a>
            <a
              href="/kurumsal-b2b-ofis"
              onClick={(e) => handleSpaNav(e, 'checkout')}
              className="flex-1 md:flex-none inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-white/25 hover:bg-white/10 text-white text-[14px] font-semibold transition-colors whitespace-nowrap"
            >
              Kurumsal B2B
            </a>
          </div>
        </section>

        {/* ROW 3: TOPLANTI ODALARI VE HAZIR OFİSLER */}
        <section aria-labelledby="meeting-rooms-heading">
          <div className="flex items-center justify-between gap-2 mb-3">
            <a
              href="/kesfet"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  setFilters((prev) => ({ ...prev, workspaceType: 'meeting' }));
                  navigateTo('discovery');
                }
              }}
              className="group inline-flex items-center gap-1.5"
            >
              <h2
                id="meeting-rooms-heading"
                className="font-display text-[20px] font-bold text-slate-900 tracking-tight group-hover:underline"
              >
                Öne çıkan toplantı odaları ve ofisler
              </h2>
              <ArrowRight className="w-5 h-5 text-slate-900 group-hover:translate-x-0.5 transition-transform" />
            </a>

            <div className="flex items-center gap-2">
              <a
                href="/kesfet"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    e.preventDefault();
                    setFilters((prev) => ({
                      ...prev,
                      workspaceType:
                        prev.workspaceType === 'ready_office' ? 'ready_office' : 'meeting'
                    }));
                    navigateTo('discovery');
                  }
                }}
                className="text-[13px] font-semibold text-slate-700 hover:text-slate-950 hover:underline transition-colors whitespace-nowrap mr-1 tabular-nums"
              >
                Tümünü gör ({meetingAndOfficeVenues.length})
              </a>
              <button
                type="button"
                onClick={() => setMeetingRowPage((p) => Math.max(0, p - 1))}
                disabled={safeMeetingPage === 0}
                aria-label="Önceki toplantı odaları"
                className="w-7 h-7 rounded-full border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-slate-800 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setMeetingRowPage((p) => Math.min(meetingTotalPages - 1, p + 1))
                }
                disabled={safeMeetingPage >= meetingTotalPages - 1}
                aria-label="Sonraki toplantı odaları"
                className="w-7 h-7 rounded-full border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-slate-800 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {visibleMeetingVenues.map((venue, idx) => {
              const meetingUnit = venue.subUnits?.find((u) => u.type === 'meeting');
              const privateUnit = venue.subUnits?.find((u) => u.type === 'private');
              const showAsOffice =
                idx % 2 === 1 &&
                (Boolean(privateUnit) || venue.supportedModels?.includes('private_office'));

              const badgeText = showAsOffice ? 'Hazır Ofis' : 'Toplantı';
              const specText = showAsOffice
                ? `${venue.district} · ${privateUnit ? `${privateUnit.capacity} Kişilik Özel Ofis` : 'Ekip Ofisi'}`
                : `${venue.district} · ${meetingUnit ? `${meetingUnit.capacity} Kişilik Toplantı` : 'Toplantı Salonu'}`;

              const hourlyPrice =
                meetingUnit?.hourlyPrice || venue.hourlyMeetingPrice || 650;
              const dailyOfficePrice =
                privateUnit?.dailyPrice ||
                (venue.monthlyReadyOfficePrice
                  ? Math.round(venue.monthlyReadyOfficePrice / 22)
                  : 1950);

              const priceLabel = showAsOffice
                ? `${formatPrice(dailyOfficePrice)} / gün`
                : `${formatPrice(hourlyPrice)} / saat`;

              const saved = isVenueSaved(venue.id);
              const venueHref = getVenueHref(venue);

              const unitPreferredImage = showAsOffice
                ? privateUnit?.imageUrl
                : meetingUnit?.imageUrl;
              const secondaryGalleryImage = venue.galleryImages?.find(
                (img) =>
                  Boolean(img) &&
                  img !== venue.coverImage &&
                  !displayedPassImageUrls.has(img)
              );
              const distinctMeetingCardImage =
                (unitPreferredImage && !displayedPassImageUrls.has(unitPreferredImage)
                  ? unitPreferredImage
                  : null) ||
                secondaryGalleryImage ||
                (venue.galleryImages?.[1] && !displayedPassImageUrls.has(venue.galleryImages[1])
                  ? venue.galleryImages[1]
                  : null) ||
                (venue.coverImage && !displayedPassImageUrls.has(venue.coverImage)
                  ? venue.coverImage
                  : null) ||
                MEETING_OFFICE_FALLBACK_IMAGES[idx % MEETING_OFFICE_FALLBACK_IMAGES.length];

              return (
                <article key={`room-${venue.id}`} className="group">
                  <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 mb-2">
                    <a
                      href={venueHref}
                      onClick={(e) => handleSpaNav(e, 'detail', venue.id)}
                      className="block w-full h-full"
                    >
                      <ImageWithFallback
                        src={distinctMeetingCardImage}
                        alt={`${venue.name} ${badgeText}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </a>
                    <span className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/92 backdrop-blur-xs text-[11px] font-bold text-slate-900 shadow-xs">
                      {badgeText}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaveVenue(venue.id);
                      }}
                      aria-label={saved ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                      className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center hover:scale-110 transition-transform cursor-pointer shadow-xs"
                    >
                      <Heart
                        className={`w-4 h-4 transition-colors ${
                          saved
                            ? 'fill-[#F97316] text-[#F97316]'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      />
                    </button>
                  </div>

                  <a
                    href={venueHref}
                    onClick={(e) => handleSpaNav(e, 'detail', venue.id)}
                    className="block focus:outline-none"
                  >
                    <h3 className="text-[14px] font-semibold text-slate-900 truncate leading-snug group-hover:text-[#F97316] transition-colors">
                      {venue.name}
                    </h3>
                    <p className="text-[13px] text-slate-500 truncate leading-snug">
                      {specText}
                    </p>
                    <p className="text-[12px] font-semibold text-slate-900 mt-0.5 tabular-nums truncate">
                      {priceLabel} · ★ {formatRatingTr(venue.rating)}
                    </p>
                  </a>
                </article>
              );
            })}
          </div>

          {/* Centered Clean Outline CTA to Browse All Venues Unfiltered */}
          <div className="pt-8 flex justify-center">
            <a
              href="/kesfet"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  setFilters((prev) => ({
                    ...prev,
                    city: 'Tüm Türkiye',
                    query: '',
                    workspaceType: 'all',
                    passTier: 'all',
                    teamSize: 'all',
                    instantPassOnly: false,
                    baristaCoffee: false,
                    highSpeedFiber: false,
                    quietBooths: false,
                    parking: false,
                    premiumLounge: false
                  }));
                  navigateTo('discovery');
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-slate-300 bg-white hover:border-slate-900 hover:bg-slate-50 text-slate-900 text-[14px] font-semibold transition-all shadow-2xs whitespace-nowrap tabular-nums"
            >
              <span>Tüm {activeVenues.length} çalışma alanını keşfet →</span>
            </a>
          </div>
        </section>

        {/* 4-STEP "LISTCO PASS DENEYİMİ" FLOW (WeWork-Style Vertical Card Grid) */}
        <section aria-labelledby="how-it-works-home-heading" className="pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
            <h2
              id="how-it-works-home-heading"
              className="font-display text-[22px] sm:text-[26px] font-bold text-slate-900 tracking-tight"
            >
              4 adımda esnek çalışma özgürlüğü
            </h2>
            <a
              href="/nasil-calisir"
              onClick={(e) => handleSpaNav(e, 'how-it-works')}
              className="text-[13px] font-semibold text-slate-800 hover:text-[#F97316] underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              Tüm rehberi incele →
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: '01',
                anchor: 'adim-1',
                icon: CreditCard,
                title: "Listco Pass'ini Seç",
                description:
                  'Çalışma ritmine göre Standart, Plus veya Pro paketini seç; tek abonelikle tüm ağı aç.',
                image:
                  'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=800&q=80',
                imageAlt: 'Modern ofis alanı ve Listco Pass abonelik seçenekleri'
              },
              {
                step: '02',
                anchor: 'adim-2',
                icon: MapPin,
                title: 'Çalışma Alanını Bul',
                description:
                  'İstanbul, Ankara, İzmir ve 8 şehirdeki 90+ anlaşmalı şube arasından konumuna en uygun ofisi seç.',
                image:
                  'https://images.unsplash.com/photo-1527192491265-7e15c55b1ed2?auto=format&fit=crop&w=800&q=80',
                imageAlt: 'Türkiye genelindeki anlaşmalı coworking çalışma alanları'
              },
              {
                step: '03',
                anchor: 'adim-3',
                icon: QrCode,
                title: 'Şubede QR Okut',
                description:
                  "Mekana vardığında telefonundaki 5 dakikalık dinamik QR kodu veya 6 haneli PIN'i okut, beklemeden geç.",
                image:
                  'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80',
                imageAlt: 'Mobil QR kod ve PIN ile hızlı resepsiyon girişi'
              },
              {
                step: '04',
                anchor: 'adim-4',
                icon: Coffee,
                title: 'Çalışmaya Başla',
                description:
                  "Yüksek hızlı fiber Wi-Fi'a bağlan, kahveni al; toplantı odaları ve sessiz kabinlerle verimli çalış.",
                image:
                  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
                imageAlt: 'Yüksek hızlı Wi-Fi, kahve ve sessiz çalışma ortamı'
              }
            ].map((card) => {
              const Icon = card.icon;
              return (
                <article
                  key={card.step}
                  className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
                >
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <Icon className="w-5 h-5 text-slate-900 stroke-[2]" />
                        <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                          {card.step}
                        </span>
                      </div>
                      <h3 className="font-display text-[18px] font-bold text-slate-900 leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-[13px] text-slate-600 leading-relaxed">
                        {card.description}
                      </p>
                    </div>

                    <div className="pt-1">
                      <a
                        href={`/nasil-calisir#${card.anchor}`}
                        onClick={(e) => handleSpaNav(e, 'how-it-works', card.anchor)}
                        className="text-[13px] font-semibold text-slate-900 hover:text-[#F97316] underline underline-offset-4 transition-colors inline-block"
                      >
                        Detaylı incele
                      </a>
                    </div>
                  </div>

                  <a
                    href={`/nasil-calisir#${card.anchor}`}
                    onClick={(e) => handleSpaNav(e, 'how-it-works', card.anchor)}
                    className="block aspect-[16/10] w-full overflow-hidden bg-slate-100"
                  >
                    <ImageWithFallback
                      src={card.image}
                      alt={card.imageAlt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </a>
                </article>
              );
            })}
          </div>
        </section>

        {/* BOTTOM DISCOVERY & SEO LINK GRID */}
        <section
          aria-labelledby="inspiration-heading"
          className="pt-6 border-t border-slate-200"
        >
          <h2
            id="inspiration-heading"
            className="font-display text-[20px] font-bold text-slate-900 tracking-tight mb-4"
          >
            Şehir ve çalışma modeline göre keşfet
          </h2>

          {/* Horizontal Tabs */}
          <div className="flex items-center gap-6 border-b border-slate-200 mb-5 overflow-x-auto no-scrollbar">
            {INSPIRATION_TABS.map((tab) => {
              const isActive = activeInspirationTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveInspirationTab(tab.key)}
                  className={`text-[14px] pb-2.5 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-slate-950 border-slate-950 font-semibold'
                      : 'text-slate-500 border-transparent hover:text-slate-900 font-medium'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 6-Column Minimal Text Link Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-4 gap-x-6">
            {inspirationLinks.map((item) => (
              <a
                key={`${activeInspirationTab}-${item.title}`}
                href={item.href}
                onClick={(e) => handleInspirationClick(e, item)}
                className="group block focus:outline-none"
              >
                <div className="text-[13px] font-semibold text-slate-900 group-hover:underline truncate">
                  {item.title}
                </div>
                <div className="text-[12px] text-slate-500 truncate tabular-nums">
                  {item.subtitle}
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>

      {/* FLOATING CENTERED "HARİTADA GÖSTER" PILL */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30">
        <button
          type="button"
          onClick={() => navigateTo('discovery')}
          className="flex items-center gap-2 bg-[#0F172A] hover:bg-slate-800 text-white px-5 py-3 rounded-full shadow-xl hover:scale-105 active:scale-95 transition-all text-[14px] font-semibold cursor-pointer whitespace-nowrap"
        >
          <span>Haritada Göster</span>
          <MapIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
