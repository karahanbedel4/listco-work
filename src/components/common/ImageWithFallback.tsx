import React, { useState } from 'react';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className,
  fallbackSrc,
  ...props
}) => {
  const [hasError, setHasError] = useState(false);

  // High quality architectural coworking fallback placeholder
  const defaultFallback =
    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80';

  return (
    <img
      src={hasError ? fallbackSrc || defaultFallback : src}
      alt={alt || 'Coworking space'}
      className={className}
      loading="lazy"
      onError={() => setHasError(true)}
      {...props}
    />
  );
};
