import { useEffect } from 'react';
import { Venue } from '../types';
import { updatePageSEO, getVenueSEOData } from '../utils/seo';

export const useVenueSEO = (venue: Venue | null | undefined) => {
  useEffect(() => {
    if (venue) {
      const seoData = getVenueSEOData(venue);
      updatePageSEO(seoData);
    }
  }, [venue]);
};
