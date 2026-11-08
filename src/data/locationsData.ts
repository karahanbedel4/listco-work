export interface DistrictInfo {
  name: string;
  isPopular?: boolean;
}

export interface CityLocationData {
  city: string;
  popularHubs: string[];
  otherDistricts: string[];
}

export const TURKEY_LOCATIONS: CityLocationData[] = [
  {
    city: 'İstanbul',
    popularHubs: ['Levent', 'Maslak', 'Kadıköy', 'Beşiktaş', 'Ataşehir', 'Şişli / Mecidiyeköy'],
    otherDistricts: ['Beyoğlu / Şişhane', 'Üsküdar', 'Ümraniye', 'Bakırköy', 'Kartal', 'Maltepe', 'Sarıyer']
  },
  {
    city: 'Ankara',
    popularHubs: ['Çankaya', 'Söğütözü', 'ODTÜ Teknokent', 'Kavaklıdere'],
    otherDistricts: ['Yenimahalle', 'Bilkent', 'Gaziosmanpaşa']
  },
  {
    city: 'İzmir',
    popularHubs: ['Alsancak', 'Bayraklı', 'Konak'],
    otherDistricts: ['Bornova', 'Karşıyaka', 'Çınarlı']
  },
  {
    city: 'Bursa',
    popularHubs: ['Nilüfer'],
    otherDistricts: ['Osmangazi', 'Heykel']
  },
  {
    city: 'Antalya',
    popularHubs: ['Muratpaşa', 'Konyaaltı'],
    otherDistricts: ['Lara', 'Kepez']
  },
  {
    city: 'Eskişehir',
    popularHubs: ['Tepebaşı'],
    otherDistricts: ['Odunpazarı']
  },
  {
    city: 'Kocaeli',
    popularHubs: ['İzmit'],
    otherDistricts: ['Gebze']
  },
  {
    city: 'Muğla',
    popularHubs: ['Bodrum'],
    otherDistricts: ['Fethiye', 'Marmaris']
  }
];

export const POPULAR_CHIPS = [
  { label: 'Levent 199', city: 'İstanbul', district: 'Levent' },
  { label: 'Maslak', city: 'İstanbul', district: 'Maslak' },
  { label: 'Kadıköy Moda', city: 'İstanbul', district: 'Kadıköy' },
  { label: 'Alsancak İzmir', city: 'İzmir', district: 'Alsancak' }
];
