import React, { useEffect, useState } from 'react';
import { GraduationCap } from 'lucide-react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
  compactFallback?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  compactFallback = false,
  loading = 'lazy',
  ...rest
}) => {
  const [failed, setFailed] = useState(false);

  // Reset error fallback whenever src changes (e.g. after Admin updates an image or live bootstrap arrives)
  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    if (compactFallback) {
      return (
        <div
          role="img"
          aria-label={alt || fallbackTitle || 'KITS Pharmacy visual'}
          className={`flex items-center justify-center bg-gradient-to-br from-[#F5F0FC] to-[#E8DFF5] text-[#52128B] ${className}`}
        >
          <GraduationCap className="w-1/2 h-1/2 opacity-80" />
        </div>
      );
    }
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle || 'KITS Pharmacy visual'}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F5F0FC] to-[#E8DFF5] text-[#52128B] p-4 text-center ${className}`}
      >
        <GraduationCap className="w-8 h-8 mb-2 opacity-70" />
        <span className="text-xs font-medium opacity-80 line-clamp-2">
          {fallbackTitle || alt || 'KITS College of Pharmacy for Women'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || 'KITS College of Pharmacy for Women'}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
};
