import React from 'react';
import { CardVisual } from '../data/themes';

export function FlipCard({
  theme,
  item,
  level,
  flipped,
  colorMeta = null,
  pairNumber = null,
  compact = false,
  highlight = false,
  onClick = null,
}) {
  // Pure white clean card by default (like reference Image 2),
  // or tinted with colorMeta when playing the 'color-card' mode.
  const frontStyle = colorMeta
    ? {
        backgroundColor: colorMeta.bg,
        borderColor: colorMeta.border,
      }
    : {
        backgroundColor: '#FFFFFF',
        borderColor: '#F1F5F9',
      };

  return (
    <div
      onClick={onClick}
      className={`perspective-1000 w-full aspect-square select-none ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div
        className={`relative w-full h-full transform-style-3d transition-transform duration-500 ${
          flipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* Front Face (Clean white card during Phase 1) */}
        <div
          className={`absolute inset-0 backface-hidden rounded-2xl sm:rounded-3xl border-2 shadow-[0_4px_0_rgba(15,23,42,0.08)] flex items-center justify-center p-2 transition-all ${
            highlight ? 'ring-4 ring-amber-400 scale-[1.03]' : ''
          }`}
          style={frontStyle}
        >
          <CardVisual
            theme={theme}
            item={item}
            level={level}
            compact={compact}
            hideObjectLabel={true}
          />

          {pairNumber !== null && (
            <div className="absolute -top-2 -right-2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1E295B] text-white font-display font-bold text-base sm:text-lg flex items-center justify-center border-2 border-white shadow-md">
              {pairNumber}
            </div>
          )}
        </div>

        {/* Back Face (Deep Navy Blue Question Card like reference Image 1) */}
        <div
          className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl sm:rounded-3xl bg-[#1D3575] border-2 border-[#2A4998] shadow-[0_5px_0_#132454] flex items-center justify-center"
        >
          <span className="font-display font-bold text-4xl sm:text-5xl text-[#7088C9] select-none">
            ?
          </span>
        </div>
      </div>
    </div>
  );
}
