import { ScreenName } from '../context/AppContext';

export function getScreenUrl(screen: ScreenName, venueName?: string): string {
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
    case 'detail':
      if (venueName) {
        const slug = venueName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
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
    case 'gmail-center':
      return '/gmail-center';
    case 'auth':
      return '/auth';
    default:
      return `/${screen}`;
  }
}

export function parseUrlPath(path: string): { screen: ScreenName; slug?: string } {
  if (path === '/' || path === '') {
    return { screen: 'home' };
  }
  if (path.startsWith('/kesfet')) {
    return { screen: 'discovery' };
  }
  if (path.startsWith('/listco-pass-paketler')) {
    return { screen: 'pricing' };
  }
  if (path.startsWith('/kurumsal-b2b-ofis')) {
    return { screen: 'checkout' };
  }
  if (path.startsWith('/is-ortakligi-portali')) {
    return { screen: 'is-ortakligi-portali' };
  }
  if (path.startsWith('/mekanini-listele')) {
    return { screen: 'onboarding' };
  }
  if (path.startsWith('/mekan/')) {
    const slug = path.replace('/mekan/', '');
    return { screen: 'detail', slug };
  }
  if (path.startsWith('/yonetim')) {
    return { screen: 'admin-crm' };
  }
  if (path.startsWith('/pass')) {
    return { screen: 'pass' };
  }
  if (path.startsWith('/dashboard')) {
    return { screen: 'dashboard' };
  }
  if (path.startsWith('/partner')) {
    return { screen: 'partner' };
  }
  if (path.startsWith('/gmail-center')) {
    return { screen: 'gmail-center' };
  }
  if (path.startsWith('/auth')) {
    return { screen: 'auth' };
  }
  return { screen: 'home' };
}
