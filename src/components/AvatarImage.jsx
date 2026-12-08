import React, { useState, useEffect } from 'react';
import { getAvatarMeta } from '../data/avatars';

const SIZE_CLASSES = {
  xs: 'w-7 h-7 text-base',
  sm: 'w-10 h-10 text-xl',
  md: 'w-12 h-12 text-2xl',
  lg: 'w-16 h-16 text-4xl',
  xl: 'w-20 h-20 text-5xl',
  tile: 'w-20 h-20 sm:w-24 sm:h-24 text-5xl',
};

export function AvatarImage({
  avatarId,
  size = 'md',
  shape = 'circle',
  className = '',
}) {
  const meta = getAvatarMeta(avatarId);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [meta.image]);

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const radiusClass = shape === 'rounded' ? 'rounded-2xl' : 'rounded-full';

  return (
    <div
      className={`${sizeClass} ${radiusClass} flex items-center justify-center shrink-0 overflow-hidden border-2 border-white shadow-xs select-none ${className}`}
      style={{ backgroundColor: meta.bgColor }}
      title={meta.name}
    >
      {imgFailed ? (
        <span role="img" aria-label={meta.name} className="leading-none">
          {meta.fallbackEmoji}
        </span>
      ) : (
        <img
          src={meta.image}
          alt={meta.name}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
          draggable={false}
        />
      )}
    </div>
  );
}
