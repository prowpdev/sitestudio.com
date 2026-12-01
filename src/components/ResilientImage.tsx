import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { sanitizeMediaUrl } from '../lib/theme';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
  priority?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackClassName = 'bg-slate-200 text-slate-500',
  priority = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeMediaUrl(src);

  if (!safeSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt || 'Visual showcase'}
        className={`flex flex-col items-center justify-center gap-2 p-6 text-center ${fallbackClassName} ${className}`}
      >
        <ImageIcon className="w-6 h-6 opacity-50" strokeWidth={1.5} />
        <span className="text-xs font-medium opacity-75 max-w-xs truncate">
          {alt || 'Visual asset'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
