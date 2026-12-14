import { useState } from 'react';

interface ExhibitArtworkProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export function ExhibitArtwork({
  src,
  alt,
  title,
  className = '',
}: ExhibitArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#1A1A20] to-[#0E0E11] p-6 text-center ${className}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="mb-3 h-14 w-14 text-[#C69C53]/50"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
        >
          <rect x="20" y="16" width="80" height="88" />
          <rect x="34" y="30" width="52" height="60" />
          <line x1="20" y1="104" x2="100" y2="104" />
        </svg>
        <span className="font-display text-lg text-[#F3EFE6]">{title}</span>
        <span className="mt-1 text-xs text-[#A39E93]">Archival Gallery Plate</span>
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
