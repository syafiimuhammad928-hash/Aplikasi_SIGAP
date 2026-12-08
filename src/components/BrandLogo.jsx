import React, { useState } from 'react';

export function BrandLogo({ compact = false }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div className="flex flex-col items-center select-none py-1">
        <div className="px-4 py-1.5 rounded-3xl bg-white/95 border-2 border-indigo-200 shadow-md text-center">
          <div className="font-display font-bold text-2xl text-indigo-900 tracking-wide">
            SIGAP
          </div>
          <div className="text-[11px] font-extrabold text-rose-600">
            Fokus Mata, Tajam Ingatan!
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center select-none shrink-0">
      <img
        src="/logo-sigap.png"
        alt="SIGAP — Simulasi Gim Asah Pengamatan: Fokus Mata, Tajam Ingatan!"
        onError={() => setImgFailed(true)}
        draggable={false}
        className={`${
          compact ? 'h-20 sm:h-24 w-auto' : 'w-64 sm:w-76 h-auto'
        } object-contain drop-shadow-[0_6px_12px_rgba(30,58,138,0.16)]`}
      />
    </div>
  );
}
