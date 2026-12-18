import { useState } from 'react';
import { Home } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  className?: string;
}

export function MediaFrame({ src, alt, className = '' }: MediaFrameProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFE9DF] text-[#5C5852] p-6 text-center ${className}`}
        aria-label={alt}
      >
        <Home className="w-7 h-7 mb-2 opacity-60" strokeWidth={1.5} />
        <span className="text-xs font-medium">{alt}</span>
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
