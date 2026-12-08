import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Home, Star, Trophy, MessageCircle, RefreshCw } from 'lucide-react';
import { TEAM_COLORS } from '../data/avatars';
import { AvatarImage } from './AvatarImage';
import { THEME_META } from '../data/themes';
import { GAME_MODES, LEVEL_CONFIG } from '../data/modes';
import { getRandomReflection } from '../data/reflectionCards';
import { sound } from '../utils/sound';
import { voice } from '../utils/voice';

function calcStars(correctCount, turnsPlayed) {
  if (turnsPlayed <= 0) return 1;
  const ratio = correctCount / turnsPlayed;
  if (ratio >= 0.8) return 3;
  if (ratio >= 0.4) return 2;
  return 1;
}

export function ResultScreen({ result, onPlayAgain, onBackHome }) {
  const [reflectionText, setReflectionText] = useState(() =>
    getRandomReflection(result.theme)
  );

  const modeMeta = GAME_MODES.find((m) => m.id === result.modeId) || GAME_MODES[0];
  const themeMeta = THEME_META[result.theme] || THEME_META.objects;
  const levelMeta = LEVEL_CONFIG[result.level] || LEVEL_CONFIG[1];

  const sortedPlayers = [...result.players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.correctCount - a.correctCount;
  });

  useEffect(() => {
    sound.playFanfare();
    voice.play('finish', 800);
    const timer = setTimeout(() => {
      confetti({
        particleCount: 85,
        spread: 80,
        origin: { y: 0.55 },
      });
    }, 180);
    return () => {
      clearTimeout(timer);
      voice.stop();
    };
  }, []);

  const handleShuffleReflection = () => {
    sound.playClick();
    setReflectionText((prev) => getRandomReflection(result.theme, prev));
  };

  return (
    <div className="space-y-5 pb-8 animate-pop-in">
      {/* Header Summary */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-indigo-100 shadow-md text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold">
          <span>{modeMeta.icon} {modeMeta.title}</span>
          <span>•</span>
          <span>{themeMeta.shortName}</span>
          <span>•</span>
          <span>{levelMeta.shortName}</span>
        </div>

        {result.playerMode === 'solo' ? (
          (() => {
            const p = sortedPlayers[0];
            const stars = calcStars(p.correctCount, p.turnsPlayed);
            return (
              <div className="flex flex-col items-center gap-3">
                <AvatarImage avatarId={p.avatarId} size="xl" />
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
                  Luar Biasa, {p.name}! 🎉
                </h2>
                <div className="flex items-center gap-2">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-10 h-10 transition-all ${
                        s <= stars
                          ? 'fill-amber-400 text-amber-500 scale-110'
                          : 'fill-slate-100 text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3 w-full max-w-xs pt-1">
                  <div className="bg-indigo-50 rounded-2xl p-3 border border-indigo-200">
                    <div className="text-xs font-extrabold text-indigo-600">Total Skor</div>
                    <div className="font-display font-bold text-2xl text-indigo-950">
                      {p.score}
                    </div>
                  </div>
                  <div className="bg-emerald-50 rounded-2xl p-3 border border-emerald-200">
                    <div className="text-xs font-extrabold text-emerald-600">Benar</div>
                    <div className="font-display font-bold text-2xl text-emerald-950">
                      {p.correctCount} / {p.turnsPlayed}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()
        ) : (
          /* MULTI-PLAYER CLASS PODIUM */
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2">
              <Trophy className="w-8 h-8 text-amber-500" />
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
                Podium Juara Kelas! 🏆
              </h2>
            </div>

            {/* Podium Visual (Top 3) */}
            <div className="flex items-end justify-center gap-2 sm:gap-4 pt-4">
              {/* Reorder visual: 2nd (left), 1st (center), 3rd (right) */}
              {[sortedPlayers[1], sortedPlayers[0], sortedPlayers[2]]
                .filter(Boolean)
                .map((player) => {
                  const rank = sortedPlayers.findIndex((x) => x.id === player.id) + 1;
                  const c = TEAM_COLORS[player.colorId] || TEAM_COLORS.blue;
                  const stars = calcStars(player.correctCount, player.turnsPlayed);
                  const heightClass =
                    rank === 1 ? 'h-32 sm:h-36' : rank === 2 ? 'h-24 sm:h-28' : 'h-20 sm:h-24';
                  const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉';

                  return (
                    <div
                      key={player.id}
                      className="flex flex-col items-center flex-1 max-w-[140px]"
                    >
                      <AvatarImage
                        avatarId={player.avatarId}
                        size={rank === 1 ? 'lg' : 'md'}
                        className="mb-1.5"
                      />
                      <div className="font-display font-bold text-sm sm:text-base text-slate-900 truncate max-w-full px-1">
                        {player.name}
                      </div>
                      <div className="flex items-center gap-0.5 my-1">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= stars
                                ? 'fill-amber-400 text-amber-500'
                                : 'fill-slate-200 text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                      <div
                        className={`w-full ${heightClass} rounded-t-2xl border-2 border-b-0 flex flex-col items-center justify-center p-2 text-white shadow-inner ${c.bannerBg} ${c.bannerBorder}`}
                      >
                        <span className="text-2xl leading-none">{medal}</span>
                        <span className="font-display font-bold text-xs uppercase mt-1 opacity-90">
                          Juara {rank}
                        </span>
                        <span className="font-display font-bold text-lg sm:text-xl">
                          {player.score}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* 4th place if 4 players */}
            {sortedPlayers[3] && (
              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200 flex items-center justify-between max-w-md mx-auto">
                <div className="flex items-center gap-2.5">
                  <span className="font-display font-bold text-sm text-slate-500 px-2">
                    #4
                  </span>
                  <AvatarImage avatarId={sortedPlayers[3].avatarId} size="sm" />
                  <span className="font-display font-bold text-slate-800">
                    {sortedPlayers[3].name}
                  </span>
                </div>
                <span className="font-display font-bold text-slate-700">
                  {sortedPlayers[3].score} pts ({sortedPlayers[3].correctCount} benar)
                </span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onPlayAgain();
            }}
            className="py-4 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold text-lg border-b-4 border-emerald-700 active:translate-y-1 cursor-pointer flex items-center justify-center gap-2 shadow-sm"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Main Lagi</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onBackHome();
            }}
            className="py-4 px-5 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-display font-bold text-lg border-b-4 border-indigo-700 active:translate-y-1 cursor-pointer flex items-center justify-center gap-2 shadow-sm"
          >
            <Home className="w-5 h-5" />
            <span>Ganti Mode / Tema</span>
          </button>
        </div>
      </div>

      {/* KARTU NGOBROL AYAH/BUNDA & GURU */}
      <div className="bg-amber-50 rounded-3xl p-5 border-2 border-amber-300 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-lg text-amber-950">
              💬 Kartu Ngobrol Ayah/Bunda &amp; Guru
            </h3>
          </div>
          <button
            type="button"
            onClick={handleShuffleReflection}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-100 text-amber-900 text-xs font-extrabold border border-amber-300 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Acak</span>
          </button>
        </div>

        <p className="font-display font-semibold text-base sm:text-lg text-slate-800 bg-white rounded-2xl p-4 border border-amber-200 leading-relaxed">
          “{reflectionText}”
        </p>
      </div>
    </div>
  );
}
