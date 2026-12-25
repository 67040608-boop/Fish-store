import { useState } from 'react';
import { Fish as FishIcon } from 'lucide-react';
import { FISH_MAP } from '../data/catalog';
import { FishId } from '../types';

interface FishAvatarProps {
  fishId: FishId;
  className?: string;
  swim?: boolean;
  swimDelay?: string;
}

export function FishAvatar({
  fishId,
  className = 'w-16 h-16 rounded-xl',
  swim = false,
  swimDelay = '0s',
}: FishAvatarProps) {
  const [failed, setFailed] = useState(false);
  const fish = FISH_MAP[fishId];

  if (failed) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-gradient-to-br from-sky-200 via-cyan-100 to-blue-200 text-sky-700 shrink-0`}
        aria-label={fish.name}
      >
        <FishIcon className="w-1/2 h-1/2" strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <div
      className={`${className} relative overflow-hidden bg-gradient-to-br from-sky-200 to-cyan-100 shrink-0`}
    >
      <img
        src={fish.image}
        alt={fish.name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={swim ? { animationDelay: swimDelay } : undefined}
        className={`w-full h-full object-cover ${swim ? 'animate-swim' : ''}`}
      />
    </div>
  );
}
