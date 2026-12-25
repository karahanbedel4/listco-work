import React, { useState, useMemo, useEffect } from 'react';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
  priority?: boolean;
  maxWidth?: number;
}

const DEFAULT_FALLBACK =
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=640&q=75';

function optimizeUnsplashUrl(url?: string, maxWidth: number = 640): string | undefined {
  if (!url || !url.includes('images.unsplash.com')) return url;
  try {
    const parsed = new URL(url);
    parsed.searchParams.set('auto', 'format');
    parsed.searchParams.set('fit', 'crop');
    parsed.searchParams.set('w', String(maxWidth));
    parsed.searchParams.set('q', '75');
    return parsed.toString();
  } catch {
    return url;
  }
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className,
  fallbackSrc,
  priority = false,
  maxWidth = 640,
  loading,
  decoding,
  ...props
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const optimizedSrc = useMemo(() => optimizeUnsplashUrl(src, maxWidth), [src, maxWidth]);
  const optimizedFallback = useMemo(
    () => optimizeUnsplashUrl(fallbackSrc || DEFAULT_FALLBACK, maxWidth) || DEFAULT_FALLBACK,
    [fallbackSrc, maxWidth]
  );

  return (
    <img
      src={hasError || !optimizedSrc ? optimizedFallback : optimizedSrc}
      alt={alt || 'Coworking space'}
      className={className}
      loading={loading ?? (priority ? 'eager' : 'lazy')}
      decoding={decoding ?? (priority ? 'sync' : 'async')}
      fetchPriority={priority ? 'high' : undefined}
      onError={() => setHasError(true)}
      {...props}
    />
  );
};
