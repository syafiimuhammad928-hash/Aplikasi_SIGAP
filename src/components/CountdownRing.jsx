import React from 'react';

export function CountdownRing({ secondsLeft, totalSeconds }) {
  const size = 56;
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = totalSeconds > 0 ? Math.max(0, secondsLeft / totalSeconds) : 0;
  const dashOffset = circumference * (1 - progress);

  const isUrgent = secondsLeft <= 3 && secondsLeft > 0;
  const strokeColor =
    secondsLeft <= 3 ? '#F43F5E' : secondsLeft <= 6 ? '#F97316' : '#3B82F6';

  return (
    <div
      className={`relative flex items-center justify-center w-14 h-14 shrink-0 ${
        isUrgent ? 'animate-pulse-ring' : ''
      }`}
      aria-label={`Sisa waktu ${secondsLeft} detik`}
    >
      <svg width={size} height={size} className="-rotate-90 drop-shadow-sm">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="#1E295B"
          stroke="#CBD5E1"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.35s linear, stroke 0.25s ease' }}
        />
      </svg>
      <span
        className={`absolute font-display font-bold text-xl ${
          isUrgent ? 'text-amber-300' : 'text-white'
        }`}
      >
        {secondsLeft}
      </span>
    </div>
  );
}
