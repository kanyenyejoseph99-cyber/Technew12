import {useState} from 'react';

interface BrandImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function BrandImage({src, alt, className = '', fallbackLabel = 'TN'}: BrandImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-[#0D1A33] via-[#091224] to-[#060A14] text-sky-400 font-semibold select-none ${className}`}
      >
        <span className="font-[var(--font-display)] tracking-tight">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
