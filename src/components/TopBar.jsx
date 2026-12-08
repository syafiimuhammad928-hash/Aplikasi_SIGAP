import React from 'react';
import { Volume2, VolumeX, ArrowLeft, Home, Users, Star, Trophy } from 'lucide-react';
import { AvatarImage } from './AvatarImage';
import { sound } from '../utils/sound';

export function TopBar({
  muted,
  onToggleMute,
  mode = 'home', // 'onboarding' | 'home' | 'game' | 'result'
  appState = null,
  onOpenProfile = null,
  onOpenHistory = null,
  onBack = null,
  centerSlot = null,
  rightExtra = null,
}) {
  if (mode === 'onboarding') {
    return (
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
        className="fixed top-3 right-3 sm:top-4 sm:right-4 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 border-2 border-white shadow-md flex items-center justify-center text-slate-700 cursor-pointer active:scale-95 transition-transform"
      >
        {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </button>
    );
  }

  if (mode === 'home' && appState) {
    const isClass = appState.playerMode === 'class';
    const label = isClass
      ? `Kelas (${appState.classSettings.playerCount} Tim)`
      : appState.soloProfile.name?.trim() || 'Dzaki';
    const avatarId = isClass
      ? appState.classSettings.players[0]?.avatarId
      : appState.soloProfile.avatarId;

    return (
      <header className="w-full flex items-center justify-between gap-2 py-1 relative z-10">
        {/* Profile / Mode Switcher Chip (matches Image 3 top-left pill) */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenProfile?.();
          }}
          className="inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full bg-white/95 hover:bg-white border-2 border-white shadow-sm cursor-pointer active:scale-95 transition-all"
          title="Ubah Profil atau Mode Kelas"
        >
          <AvatarImage avatarId={avatarId} size="xs" />
          <span className="font-display font-bold text-sm text-slate-800 max-w-[140px] truncate">
            {label}
          </span>
          {isClass ? (
            <Users className="w-4 h-4 text-violet-600 shrink-0" />
          ) : (
            <Home className="w-4 h-4 text-amber-500 shrink-0" />
          )}
        </button>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenHistory?.();
            }}
            title="Lihat Riwayat & Progres"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/95 hover:bg-white border-2 border-white shadow-sm cursor-pointer active:scale-95 transition-all"
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
            <span className="font-display font-bold text-sm text-slate-800">
              {appState.stats?.totalStars || 0}
            </span>
            <Trophy className="w-4 h-4 text-indigo-500 ml-0.5" />
          </button>
          {rightExtra}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
            className={`w-11 h-11 rounded-full border-2 border-white shadow-sm flex items-center justify-center cursor-pointer active:scale-95 transition-all ${
              muted ? 'bg-slate-200 text-slate-500' : 'bg-white/95 text-slate-800'
            }`}
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </header>
    );
  }

  // Game & Result compact header (matches Images 1 & 2)
  return (
    <header className="w-full flex items-center justify-between gap-2 py-1 relative z-10">
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onBack?.();
        }}
        aria-label="Kembali"
        className="w-11 h-11 rounded-full bg-white/90 hover:bg-white border-2 border-white shadow-sm flex items-center justify-center text-slate-700 cursor-pointer active:scale-95 transition-all shrink-0"
      >
        <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
      </button>

      <div className="flex-1 min-w-0 flex justify-center">{centerSlot}</div>

      <div className="flex items-center gap-1.5 shrink-0">
        {rightExtra}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
          className={`w-10 h-10 rounded-full border-2 border-white shadow-sm flex items-center justify-center cursor-pointer active:scale-95 transition-all ${
            muted ? 'bg-slate-200 text-slate-500' : 'bg-white/90 text-slate-700'
          }`}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
