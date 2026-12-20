import { PassTier, Venue, VenuePassTier } from '../types';

export const PLAN_MONTHLY_PRICES: Record<PassTier, number> = {
  standart: 2990,
  plus: 4490,
  pro: 7990,
  nomad: 1950
};

export const PLAN_ANNUAL_PRICES: Record<Exclude<PassTier, 'nomad'>, number> = {
  standart: 2540,
  plus: 3815,
  pro: 6790
};

export function normalizePassTier(tier?: string | null): PassTier {
  const val = (tier || '').toLowerCase();
  if (val === 'pro' || val === 'premium') return 'pro';
  if (val === 'plus') return 'plus';
  if (val === 'nomad') return 'nomad';
  return 'standart';
}

export function getPassTierLabel(tier?: string | null): string {
  const normalized = normalizePassTier(tier);
  if (normalized === 'pro') return 'Listco Pro';
  if (normalized === 'plus') return 'Listco Plus';
  if (normalized === 'nomad') return 'Nomad Weekly Pass';
  return 'Listco Standart';
}

export function resolveVenuePassTier(venue: Partial<Venue>): VenuePassTier {
  if (venue.passTier === 'standart' || venue.passTier === 'plus' || venue.passTier === 'pro') {
    return venue.passTier;
  }

  const haystack = `${venue.brandName || ''} ${venue.name || ''} ${venue.companyId || ''}`.toLowerCase();

  if (haystack.includes('assembly') || haystack.includes('han spaces') || haystack.includes('han_spaces')) {
    return 'pro';
  }
  if (
    haystack.includes('workinton') ||
    haystack.includes('kolektif') ||
    haystack.includes('justwork')
  ) {
    return 'plus';
  }
  if (
    haystack.includes('eofis') ||
    haystack.includes('cozone') ||
    haystack.includes('withco') ||
    haystack.includes('regus')
  ) {
    return 'standart';
  }

  const legacy = (venue.passTierRequired || '').toLowerCase();
  if (legacy === 'pro' || legacy === 'premium') return 'pro';
  if (legacy === 'plus') return 'plus';
  return 'standart';
}

export function getVenueTierBadgeMeta(tier: VenuePassTier): {
  label: string;
  fullLabel: string;
  cardBadgeClass: string;
  inlineBadgeClass: string;
} {
  if (tier === 'pro') {
    return {
      label: 'Pro',
      fullLabel: 'Listco Pro',
      cardBadgeClass: 'bg-slate-900/95 text-amber-300 border border-amber-400/40',
      inlineBadgeClass: 'bg-slate-900 text-amber-300 border border-amber-400/40'
    };
  }
  if (tier === 'plus') {
    return {
      label: 'Plus',
      fullLabel: 'Listco Plus',
      cardBadgeClass: 'bg-brand-orange/95 text-white border border-orange-300/40',
      inlineBadgeClass: 'bg-orange-50 text-brand-orange border border-orange-200'
    };
  }
  return {
    label: 'Standart',
    fullLabel: 'Listco Standart',
    cardBadgeClass: 'bg-white/95 text-slate-800 border border-slate-200',
    inlineBadgeClass: 'bg-slate-100 text-slate-700 border border-slate-200'
  };
}

/**
 * Access Tier Hierarchy:
 * standart (1) < plus / nomad (2) < pro (3)
 */
export function getPassTierLevel(tier?: string | null): number {
  const normalized = normalizePassTier(tier);
  if (normalized === 'pro') return 3;
  if (normalized === 'plus' || normalized === 'nomad') return 2;
  return 1;
}

export function canTierAccessVenue(
  userTier?: string | null,
  venueTier?: VenuePassTier | string | null
): boolean {
  return getPassTierLevel(userTier) >= getPassTierLevel(venueTier);
}

export function isUnlimitedTier(tier?: string | null): boolean {
  return normalizePassTier(tier) === 'pro';
}

export function getMonthlyQuotaForTier(tier?: string | null): number {
  const normalized = normalizePassTier(tier);
  if (normalized === 'pro') return 999;
  if (normalized === 'plus') return 15;
  if (normalized === 'nomad') return 7;
  return 8;
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export const PRO_MONTHLY_LOUNGE_ALLOWANCE = 2;

export interface AirportLoungeOption {
  code: 'IST' | 'SAW' | 'ESB' | 'ADB';
  name: string;
  loungeName: string;
  terminalInfo: string;
}

export const AIRPORT_LOUNGE_OPTIONS: AirportLoungeOption[] = [
  {
    code: 'IST',
    name: 'İstanbul Havalimanı (IST)',
    loungeName: 'IGA Lounge',
    terminalInfo: 'İç Hatlar & Dış Hatlar Terminali'
  },
  {
    code: 'SAW',
    name: 'Sabiha Gökçen (SAW)',
    loungeName: 'Plaza Premium / Kepler Lounge',
    terminalInfo: 'İç Hatlar & Dış Hatlar Terminali'
  },
  {
    code: 'ESB',
    name: 'Ankara Esenboğa (ESB)',
    loungeName: 'Primeclass Lounge',
    terminalInfo: 'İç Hatlar & Dış Hatlar Terminali'
  },
  {
    code: 'ADB',
    name: 'İzmir Adnan Menderes (ADB)',
    loungeName: 'Primeclass Lounge',
    terminalInfo: 'İç Hatlar & Dış Hatlar Terminali'
  }
];

function getCryptoRandomUint32Array(length: number): Uint32Array {
  const array = new Uint32Array(length);
  if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.getRandomValues === 'function') {
    window.crypto.getRandomValues(array);
  } else if (typeof globalThis !== 'undefined' && globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(array);
  } else {
    throw new Error('Cryptographically secure random number generator is unavailable.');
  }
  return array;
}

function generateCryptoDigits(length: number): string {
  const values = getCryptoRandomUint32Array(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += String(values[i] % 10);
  }
  return result;
}

function generateCryptoCode(length: number): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const values = getCryptoRandomUint32Array(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += alphabet[values[i] % alphabet.length];
  }
  return result;
}

export interface GeneratedPassToken {
  tokenId: string;
  pin: string;
  expiresAt: string;
  expiresAtMs: number;
  qrPayload: string;
}

export function generateSecurePassToken(params: {
  uid: string;
  venueId: string;
  tier: PassTier;
  ttlSeconds?: number;
}): GeneratedPassToken {
  const ttlSeconds = params.ttlSeconds ?? 300;
  const now = Date.now();
  const expiresAtMs = now + ttlSeconds * 1000;
  const expiresAt = new Date(expiresAtMs).toISOString();
  const rawDigits = generateCryptoDigits(6);
  const pin = `${rawDigits.slice(0, 3)} - ${rawDigits.slice(3, 6)}`;
  const randomSuffix = generateCryptoCode(6);
  const tokenId = `LC-${now}-${randomSuffix}`;

  const qrPayload = JSON.stringify({
    tokenId,
    uid: params.uid,
    venueId: params.venueId,
    tier: params.tier,
    pin,
    expiresAt
  });

  return {
    tokenId,
    pin,
    expiresAt,
    expiresAtMs,
    qrPayload
  };
}

export interface GeneratedLoungeToken extends GeneratedPassToken {
  referenceCode: string;
}

export function generateSecureLoungeToken(params: {
  uid: string;
  airportCode: string;
  airportName: string;
  monthKey: string;
}): GeneratedLoungeToken {
  const now = Date.now();
  const expiresAtMs = now + 24 * 60 * 60 * 1000;
  const expiresAt = new Date(expiresAtMs).toISOString();
  const rawDigits = generateCryptoDigits(6);
  const pin = `${rawDigits.slice(0, 3)} - ${rawDigits.slice(3, 6)}`;
  const randomSuffix = generateCryptoCode(6);
  const tokenId = `LC-LNG-${params.airportCode}-${now}-${randomSuffix}`;
  const referenceCode = `LC-${params.airportCode}-${randomSuffix}`;

  const qrPayload = JSON.stringify({
    type: 'airport_lounge',
    tokenId,
    referenceCode,
    uid: params.uid,
    airportCode: params.airportCode,
    airportName: params.airportName,
    tier: 'pro',
    pin,
    monthKey: params.monthKey,
    expiresAt
  });

  return {
    tokenId,
    pin,
    referenceCode,
    expiresAt,
    expiresAtMs,
    qrPayload
  };
}
