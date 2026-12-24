import { useEffect } from 'react';
import { updatePageSEO, getVenueSEOData } from '../utils/seo';
import { Venue } from '../types';

export const useSEO = (options?: {
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  structuredData?: object | object[];
  venue?: Venue;
}) => {
  const structuredDataKey = options?.structuredData ? JSON.stringify(options.structuredData) : '';

  useEffect(() => {
    if (options?.venue) {
      const venueSEO = getVenueSEOData(options.venue);
      updatePageSEO(venueSEO);
    } else if (options?.title && options?.description) {
      updatePageSEO({
        title: options.title,
        description: options.description,
        canonicalPath: options.canonicalPath || '',
        ogType: options.ogType,
        structuredData: options.structuredData
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    options?.venue,
    options?.title,
    options?.description,
    options?.canonicalPath,
    options?.ogType,
    structuredDataKey
  ]);
};
