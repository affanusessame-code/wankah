import { useState } from 'react';
import { Flower2 } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  sizes?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
}

function buildWankahSrcSet(src: string): string | undefined {
  if (!src.startsWith('/src/assets/images/wankah/') || !src.endsWith('.webp')) {
    return undefined;
  }
  const sm = src.replace(/\.webp$/, '-sm.webp');
  const fullWidth = src.endsWith('/b3_p02.webp') ? 1050 : 840;
  return `${sm} 480w, ${src} ${fullWidth}w`;
}

export function SmartImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
  sizes = '(max-width: 639px) 100vw, (max-width: 1024px) 50vw, 440px',
  fetchPriority = 'auto',
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-[#1B1F1D] flex flex-col items-center justify-center p-6 text-center text-[#FAF7F2]/60"
      >
        <Flower2 className="w-8 h-8 mb-2 stroke-[1.25]" />
        <span className="text-xs tracking-wide">{alt}</span>
      </div>
    );
  }

  const srcSet = buildWankahSrcSet(src);

  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
