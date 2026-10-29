import { useEffect } from 'react';
import { updatePageSEO, getVenueSEOData } from '../utils/seo';
import { Venue } from '../types';

export const useSEO = (options?: {
  title?: string;
  description?: string;
  canonicalPath?: string;
  venue?: Venue;
}) => {
  useEffect(() => {
    if (options?.venue) {
      const venueSEO = getVenueSEOData(options.venue);
      updatePageSEO(venueSEO);
    } else if (options?.title && options?.description) {
      updatePageSEO({
        title: options.title,
        description: options.description,
        canonicalPath: options.canonicalPath || ''
      });
    }
  }, [options?.venue, options?.title, options?.description, options?.canonicalPath]);
};
