import React, { useState } from 'react';
import { X, Trophy, Star, CheckCircle2, Trash2, Gamepad2 } from 'lucide-react';
import { GAME_MODES, LEVEL_CONFIG } from '../data/modes';
import { THEME_META } from '../data/themes';
import { ModeIcon } from './ModeIcon';
import { sound } from '../utils/sound';

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function HistoryModal({ stats, onClose, onResetStats }) {
  const [confirmReset, setConfirmReset] = useState(false);
  const history = stats.history || [];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-pop-in">
      <div className="w-full max-w-md bg-white rounded-3xl border-4 border-sky-100 shadow-2xl overflow-hidden flex flex-col max-h-[85dvh]">
        {/* Header */}
        <div className="px-5 py-4 bg-sky-50 border-b border-sky-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            <h2 className="font-display font-bold text-xl text-slate-900">
              Riwayat &amp; Progres
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            aria-label="Tutup"
            className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Stats */}
        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-amber-50 rounded-2xl p-3 border border-amber-200 flex items-center gap-2.5">
              <Star className="w-6 h-6 fill-amber-400 text-amber-500 shrink-0" />
              <div>
                <div className="text-[11px] font-extrabold text-amber-800">
                  Total Bintang
                </div>
                <div className="font-display font-bold text-xl text-amber-950">
                  {stats.totalStars || 0}
                </div>
              </div>
            </div>
            <div className="bg-indigo-50 rounded-2xl p-3 border border-indigo-200 flex items-center gap-2.5">
              <Trophy className="w-6 h-6 text-indigo-600 shrink-0" />
              <div>
                <div className="text-[11px] font-extrabold text-indigo-800">
                  Skor Terbaik
                </div>
                <div className="font-display font-bold text-xl text-indigo-950">
                  {stats.bestScore || 0}
                </div>
              </div>
            </div>
            <div className="bg-sky-50 rounded-2xl p-3 border border-sky-200 flex items-center gap-2.5">
              <Gamepad2 className="w-6 h-6 text-sky-600 shrink-0" />
              <div>
                <div className="text-[11px] font-extrabold text-sky-800">
                  Sesi Dimainkan
                </div>
                <div className="font-display font-bold text-xl text-sky-950">
                  {stats.totalPlayed || 0}
                </div>
              </div>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-3 border border-emerald-200 flex items-center gap-2.5">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <div className="text-[11px] font-extrabold text-emerald-800">
                  Jawaban Benar
                </div>
                <div className="font-display font-bold text-xl text-emerald-950">
                  {stats.totalCorrect || 0}
                </div>
              </div>
            </div>
          </div>

          {/* Recent History List */}
          <div className="space-y-2">
            <h3 className="font-display font-bold text-sm text-slate-700">
              Sesi Terakhir ({history.length})
            </h3>
            {history.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center text-xs font-bold text-slate-500">
                Belum ada riwayat permainan. Ayo pilih salah satu mode dan mainkan!
              </div>
            ) : (
              <div className="space-y-2">
                {history.map((item, idx) => {
                  const m = GAME_MODES.find((x) => x.id === item.modeId);
                  const t = THEME_META[item.theme];
                  const l = LEVEL_CONFIG[item.level];
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-200"
                    >
                      <ModeIcon modeId={item.modeId} size="sm" />
                      <div className="flex-1 min-w-0">
                        <div className="font-display font-bold text-sm text-slate-900 truncate">
                          {m?.title || item.modeId}
                        </div>
                        <div className="text-[11px] font-bold text-slate-500 flex flex-wrap gap-x-1.5">
                          <span>{t?.shortName || item.theme}</span>
                          <span>•</span>
                          <span>Lv.{l?.level || item.level}</span>
                          <span>•</span>
                          <span>{item.playerMode === 'class' ? 'Kelas' : 'Solo'}</span>
                          {item.date && (
                            <>
                              <span>•</span>
                              <span>{formatDate(item.date)}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900 font-display font-bold text-sm shrink-0">
                        {item.topScore} pts
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer / Safe 2-step Reset */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setConfirmReset(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset Progres &amp; Bintang</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onResetStats();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-extrabold cursor-pointer"
              >
                Ya, Hapus Semua
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-700 text-xs font-extrabold cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white font-display font-bold text-sm cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
