// Google Analytics 4 (GA4) Integration Utility
// Account ID: 285057488 (Listco)
// Property ID: 412991815 (Listcowork)

declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
  }
}

const GA_MEASUREMENT_ID = 'G-BENV07HX5P';

export const initGA = () => {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, {
      send_page_view: true
    });
  }
};

export const logEvent = (eventName: string, eventParams?: Record<string, any>) => {
  if (typeof window === 'undefined' || !window.gtag) return;
  try {
    window.gtag('event', eventName, eventParams);
  } catch (err) {
    console.error('GA4 Event Error:', err);
  }
};

export const logPageView = (pagePath: string, pageTitle: string) => {
  logEvent('page_view', {
    page_path: pagePath,
    page_title: pageTitle
  });
};

export const logVenueView = (venueName: string, city: string) => {
  logEvent('view_venue', {
    venue_name: venueName,
    city: city
  });
};

export const logSearch = (query: string, city: string) => {
  logEvent('search', {
    search_term: query,
    city: city
  });
};

export const logCheckIn = (venueName: string, planTier: string) => {
  logEvent('qr_check_in', {
    venue_name: venueName,
    plan_tier: planTier
  });
};
