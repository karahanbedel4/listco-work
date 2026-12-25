import { ScreenName } from '../context/AppContext';

export function getScreenUrl(screen: ScreenName, param?: string): string {
  switch (screen) {
    case 'home':
      return '/';
    case 'discovery':
      return '/kesfet';
    case 'pricing':
      return '/listco-pass-paketler';
    case 'checkout':
      return '/kurumsal-b2b-ofis';
    case 'is-ortakligi-portali':
      return '/is-ortakligi-portali';
    case 'onboarding':
      return '/mekanini-listele';
    case 'identity':
      return '/listco-work-nedir';
    case 'how-it-works':
      if (param) {
        const cleanHash = param.replace(/^#+/, '');
        return `/nasil-calisir#${cleanHash}`;
      }
      return '/nasil-calisir';
    case 'guides':
      return '/rehber';
    case 'guide-detail':
      if (param) {
        const cleanSlug = param.replace(/^\/+|\/+$/g, '');
        return `/rehber/${cleanSlug}`;
      }
      return '/rehber';
    case 'detail':
      if (param) {
        const slug = /^[a-z0-9-]+$/.test(param)
          ? param
          : param
              .toLowerCase()
              .replace(/ğ/g, 'g')
              .replace(/ü/g, 'u')
              .replace(/ş/g, 's')
              .replace(/ı/g, 'i')
              .replace(/ö/g, 'o')
              .replace(/ç/g, 'c')
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-+|-+$/g, '');
        return `/mekan/${slug}`;
      }
      return '/kesfet';
    case 'admin-crm':
      return '/yonetim';
    case 'pass':
      return '/pass';
    case 'dashboard':
      return '/dashboard';
    case 'partner':
      return '/partner';
    case 'auth':
      return '/auth';
    default:
      return `/${screen}`;
  }
}

export function parseUrlPath(path: string): { screen: ScreenName; slug?: string } {
  const normalized = path.replace(/\/+$/, '') || '/';
  if (normalized === '/') {
    return { screen: 'home' };
  }
  if (normalized === '/listco-work-nedir') {
    return { screen: 'identity' };
  }
  if (normalized === '/nasil-calisir') {
    return { screen: 'how-it-works' };
  }
  if (normalized.startsWith('/rehber/')) {
    const slug = normalized.replace('/rehber/', '').trim();
    return slug ? { screen: 'guide-detail', slug } : { screen: 'guides' };
  }
  if (normalized === '/rehber') {
    return { screen: 'guides' };
  }
  if (normalized.startsWith('/kesfet')) {
    return { screen: 'discovery' };
  }
  if (normalized.startsWith('/listco-pass-paketler') || normalized === '/paketler') {
    return { screen: 'pricing' };
  }
  if (normalized.startsWith('/kurumsal-b2b-ofis') || normalized === '/kurumsal') {
    return { screen: 'checkout' };
  }
  if (normalized.startsWith('/is-ortakligi-portali')) {
    return { screen: 'is-ortakligi-portali' };
  }
  if (normalized.startsWith('/mekanini-listele')) {
    return { screen: 'onboarding' };
  }
  if (normalized.startsWith('/mekan/')) {
    const slug = normalized.replace('/mekan/', '').trim();
    return { screen: 'detail', slug };
  }
  if (normalized.startsWith('/yonetim')) {
    return { screen: 'admin-crm' };
  }
  if (normalized.startsWith('/pass')) {
    return { screen: 'pass' };
  }
  if (normalized.startsWith('/dashboard')) {
    return { screen: 'dashboard' };
  }
  if (normalized.startsWith('/partner')) {
    return { screen: 'partner' };
  }
  if (normalized.startsWith('/auth')) {
    return { screen: 'auth' };
  }
  return { screen: 'home' };
}
