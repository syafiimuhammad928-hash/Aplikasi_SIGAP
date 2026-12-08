import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Star,
  Users,
  User,
  Trophy,
  RotateCcw,
  Check,
} from 'lucide-react';
import { THEME_META } from '../data/themes';
import { GAME_MODES, LEVEL_CONFIG } from '../data/modes';
import {
  TEAM_COLORS,
  getAvatarsByGender,
  getAvatarMeta,
} from '../data/avatars';
import { AvatarImage } from './AvatarImage';
import { BrandLogo } from './BrandLogo';
import { ModeIcon } from './ModeIcon';
import { sound } from '../utils/sound';

const THEME_SUBTEXT = {
  objects: '15 gambar',
  hijaiyah: '29 huruf',
  numbers: 'Angka & dadu',
};

export function HomeScreen({
  appState,
  onUpdateState,
  onStartMode,
  onOpenHistory,
}) {
  const [openHowToId, setOpenHowToId] = useState(null);
  const [classPanelOpen, setClassPanelOpen] = useState(
    () => appState.playerMode === 'class'
  );
  const [editingTeamIdx, setEditingTeamIdx] = useState(null);
  const [teamAvatarGender, setTeamAvatarGender] = useState('boy');

  const { playerMode, theme, level, roundsPerPlayer, classSettings, stats } = appState;
  const activeTeams = classSettings.players.slice(0, classSettings.playerCount);
  const avatarOptions = getAvatarsByGender(teamAvatarGender);

  const updateClass = (patch) => {
    onUpdateState({
      classSettings: { ...classSettings, ...patch },
    });
  };

  const updateClassPlayer = (idx, patch) => {
    const nextPlayers = classSettings.players.map((p, i) =>
      i === idx ? { ...p, ...patch } : p
    );
    updateClass({ players: nextPlayers });
  };

  const applyTeamPresets = () => {
    sound.playClick();
    updateClass({
      players: [
        { id: 'p1', name: 'Tim Merah', colorId: 'red', avatarId: 'boy-harimau' },
        { id: 'p2', name: 'Tim Biru', colorId: 'blue', avatarId: 'girl-pesut' },
        { id: 'p3', name: 'Tim Hijau', colorId: 'green', avatarId: 'boy-komodo' },
        { id: 'p4', name: 'Tim Kuning', colorId: 'yellow', avatarId: 'girl-beruang' },
      ],
    });
  };

  return (
    <div className="space-y-4 pb-8 relative z-10">
      {/* Center Sticker Brand Logo */}
      <div className="flex flex-col items-center">
        <BrandLogo compact />
      </div>

      {/* Direct 2-Button Mode Pemain Switcher (Solo vs Kelas iPad) */}
      <div className="flex flex-col items-center gap-2.5">
        <div className="inline-grid grid-cols-2 gap-1.5 bg-white/75 backdrop-blur-xs p-1.5 rounded-2xl border-2 border-white shadow-sm w-full max-w-sm">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onUpdateState({ playerMode: 'solo' });
              setEditingTeamIdx(null);
            }}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-display font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              playerMode === 'solo'
                ? 'bg-white text-slate-900 border-2 border-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-2 border-transparent'
            }`}
          >
            <User className="w-4 h-4 text-sky-600 shrink-0" />
            <span>1 Anak (Solo)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onUpdateState({ playerMode: 'class' });
              setClassPanelOpen(true);
            }}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl font-display font-bold text-xs sm:text-sm transition-all cursor-pointer ${
              playerMode === 'class'
                ? 'bg-white text-slate-900 border-2 border-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 border-2 border-transparent'
            }`}
          >
            <Users className="w-4 h-4 text-violet-600 shrink-0" />
            <span>Kelas ({classSettings.playerCount} Tim)</span>
          </button>
        </div>

        {/* Inline Class Quick-Setup Panel (no page navigation needed!) */}
        {playerMode === 'class' && (
          <div className="w-full max-w-xl bg-white/95 rounded-3xl border-2 border-violet-200 shadow-md overflow-hidden animate-pop-in">
            {/* Panel Header / Compact Summary */}
            <div className="px-4 py-2.5 bg-violet-50 border-b border-violet-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-display font-bold text-sm text-violet-950">
                  Peserta Kelas ({classSettings.playerCount} Tim • {roundsPerPlayer} soal/tim)
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setClassPanelOpen((v) => !v);
                  setEditingTeamIdx(null);
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white hover:bg-violet-100 border border-violet-200 text-xs font-extrabold text-violet-800 cursor-pointer"
              >
                <span>{classPanelOpen ? 'Lipat' : 'Atur Tim'}</span>
                {classPanelOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {!classPanelOpen ? (
              /* Compact Summary Chips when collapsed */
              <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-center gap-2">
                {activeTeams.map((team, idx) => {
                  const color = TEAM_COLORS[team.colorId] || TEAM_COLORS.red;
                  return (
                    <div
                      key={team.id}
                      className={`inline-flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full border ${color.softBg} ${color.softBorder}`}
                    >
                      <AvatarImage avatarId={team.avatarId} size="xs" />
                      <span className="text-xs font-extrabold text-slate-800">
                        {team.name?.trim() || color.label || `Tim ${idx + 1}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Expanded Inline Quick Editor */
              <div className="p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold text-slate-700">
                      Jumlah Tim:
                    </span>
                    {[2, 3, 4].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          updateClass({ playerCount: cnt });
                          setEditingTeamIdx(null);
                        }}
                        className={`w-9 h-9 rounded-xl font-display font-bold text-sm border-2 transition-all cursor-pointer ${
                          classSettings.playerCount === cnt
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'bg-violet-50 border-violet-200 text-slate-800 hover:bg-violet-100'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold text-slate-700">
                      Soal/Tim:
                    </span>
                    {[2, 3, 4].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          onUpdateState({ roundsPerPlayer: r });
                        }}
                        className={`px-2.5 h-8 rounded-xl font-display font-bold text-xs border-2 transition-all cursor-pointer ${
                          roundsPerPlayer === r
                            ? 'bg-amber-400 border-amber-600 text-amber-950'
                            : 'bg-white border-violet-200 text-slate-700'
                        }`}
                      >
                        {r}×
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={applyTeamPresets}
                      title="Reset ke Tim Merah, Biru, Hijau, Kuning"
                      className="inline-flex items-center gap-1 px-2.5 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeTeams.map((player, idx) => {
                    const color = TEAM_COLORS[player.colorId] || TEAM_COLORS.red;
                    const isPicking = editingTeamIdx === idx;
                    return (
                      <div
                        key={player.id}
                        className={`rounded-2xl p-2.5 border-2 ${color.softBg} ${color.softBorder} space-y-2`}
                      >
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              if (isPicking) {
                                setEditingTeamIdx(null);
                              } else {
                                const meta = getAvatarMeta(player.avatarId);
                                setTeamAvatarGender(meta.gender || 'boy');
                                setEditingTeamIdx(idx);
                              }
                            }}
                            className="relative cursor-pointer shrink-0"
                            title="Ketuk untuk ganti avatar"
                          >
                            <AvatarImage avatarId={player.avatarId} size="sm" />
                            <span className="absolute -bottom-1 -right-1 text-[9px] bg-white rounded-full px-1 border border-slate-300 shadow-xs">
                              ✏️
                            </span>
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1 mb-0.5">
                              <span className="text-xs">{color.dot}</span>
                              <span className={`text-[11px] font-extrabold ${color.text}`}>
                                Peserta {idx + 1}
                              </span>
                            </div>
                            <input
                              type="text"
                              maxLength={16}
                              value={player.name}
                              onChange={(e) =>
                                updateClassPlayer(idx, { name: e.target.value })
                              }
                              placeholder={color.label}
                              className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 focus:border-slate-900 focus:outline-none font-extrabold text-sm text-slate-800"
                            />
                          </div>
                        </div>

                        {isPicking && (
                          <div className="space-y-1.5 pt-1.5 border-t border-white/80 animate-pop-in">
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  setTeamAvatarGender('boy');
                                }}
                                className={`py-1 px-2 rounded-xl text-[11px] font-extrabold cursor-pointer border ${
                                  teamAvatarGender === 'boy'
                                    ? 'bg-white border-slate-900 text-slate-900'
                                    : 'bg-white/60 border-transparent text-slate-600'
                                }`}
                              >
                                👦 Laki-laki
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  setTeamAvatarGender('girl');
                                }}
                                className={`py-1 px-2 rounded-xl text-[11px] font-extrabold cursor-pointer border ${
                                  teamAvatarGender === 'girl'
                                    ? 'bg-white border-slate-900 text-slate-900'
                                    : 'bg-white/60 border-transparent text-slate-600'
                                }`}
                              >
                                👧 Perempuan
                              </button>
                            </div>
                            <div className="grid grid-cols-6 gap-1">
                              {avatarOptions.map((av) => (
                                <button
                                  key={av.id}
                                  type="button"
                                  onClick={() => {
                                    sound.playClick();
                                    updateClassPlayer(idx, { avatarId: av.id });
                                    setEditingTeamIdx(null);
                                  }}
                                  className={`p-0.5 rounded-xl flex justify-center cursor-pointer ${
                                    player.avatarId === av.id
                                      ? 'bg-white ring-2 ring-slate-900'
                                      : 'hover:bg-white/75'
                                  }`}
                                >
                                  <AvatarImage avatarId={av.id} size="xs" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setEditingTeamIdx(null);
                      setClassPanelOpen(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold text-xs sm:text-sm border-b-2 border-emerald-700 active:translate-y-0.5 cursor-pointer"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Simpan &amp; Tutup</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* PILIH TEMA & LEVEL */}
      <div className="max-w-xl mx-auto w-full space-y-3.5">
        {/* PILIH TEMA KARTU */}
        <section className="space-y-1.5">
          <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 text-center">
            Pilih Tema Kartu
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {Object.values(THEME_META).map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onUpdateState({ theme: t.id });
                  }}
                  className={`py-2.5 px-2 rounded-2xl bg-white text-center transition-all cursor-pointer active:translate-y-0.5 ${
                    active
                      ? 'border-2 border-slate-900 shadow-md scale-[1.02]'
                      : 'border-2 border-white/80 opacity-90 hover:opacity-100 shadow-xs'
                  }`}
                >
                  <div className="text-xl sm:text-2xl font-arabic font-bold text-slate-900 leading-tight">
                    {t.emoji}
                  </div>
                  <div className="font-display font-bold text-xs sm:text-sm text-slate-900 mt-0.5">
                    {t.shortName}
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-bold text-slate-500">
                    {THEME_SUBTEXT[t.id]}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* PILIH LEVEL */}
        <section className="space-y-1.5">
          <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 text-center">
            Pilih Level
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {[1, 2, 3].map((lvl) => {
              const cfg = LEVEL_CONFIG[lvl];
              const active = level === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onUpdateState({ level: lvl });
                  }}
                  className={`py-2.5 px-2 rounded-2xl bg-white text-center transition-all cursor-pointer active:translate-y-0.5 ${
                    active
                      ? 'border-2 border-slate-900 shadow-md scale-[1.02]'
                      : 'border-2 border-white/80 opacity-90 hover:opacity-100 shadow-xs'
                  }`}
                >
                  <div className="font-display font-bold text-sm sm:text-base text-slate-900 leading-tight">
                    Level {lvl}
                  </div>
                  <div className="text-xs font-extrabold text-slate-700">
                    {cfg.shortName}
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-bold text-slate-500 mt-0.5">
                    {cfg.observeSeconds} dtk • {cfg.gridRows}×{cfg.gridCols}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* PILIH MODE (1 col on HP, 2 cols on Tablet/Desktop with uniform vector icons) */}
      <section className="space-y-2.5">
        <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 text-center">
          Pilih Mode
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
          {GAME_MODES.map((m) => {
            const isOpen = openHowToId === m.id;
            const earnedStars = stats.modeStars?.[m.id] || 0;

            return (
              <div
                key={m.id}
                className="bg-white rounded-3xl shadow-[0_6px_18px_rgba(30,58,138,0.1)] border-2 border-white overflow-hidden transition-all"
              >
                {/* Clickable Main Card Body -> launches game */}
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onStartMode(m.id);
                  }}
                  className="w-full p-3.5 sm:p-4 flex items-center gap-3.5 text-left hover:bg-sky-50/40 active:bg-sky-50 transition-colors cursor-pointer"
                >
                  <ModeIcon modeId={m.id} />

                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 leading-tight">
                      {m.title}
                    </h3>
                    <p className="text-xs font-bold text-slate-500 mt-0.5 leading-snug line-clamp-2">
                      {m.shortDesc}
                    </p>
                    <div className="flex items-center gap-1 mt-1.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= earnedStars
                              ? 'fill-amber-400 text-amber-500'
                              : 'fill-slate-200 text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </button>

                {/* Bottom Full-Width "Cara main ▾" Bar */}
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setOpenHowToId(isOpen ? null : m.id);
                  }}
                  className="w-full py-2 px-4 bg-[#DDF2FF] hover:bg-[#CDEAFF] text-slate-800 font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-t border-sky-100"
                >
                  <span>Cara main</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 pb-3.5 pt-2.5 bg-[#F2FAFF] border-t border-sky-100 animate-pop-in">
                    <ol className="space-y-1 text-xs font-bold text-slate-700 list-decimal list-inside">
                      {m.howToPlay.map((step, i) => (
                        <li key={i} className="leading-snug">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer + Quick History Button */}
      <footer className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
        <div className="px-5 py-2 rounded-full bg-white/85 border border-white shadow-xs">
          <p className="text-xs sm:text-sm font-extrabold text-slate-700">
            Pengembang: <span className="text-slate-900">Muhammad Safe'i, S.Pd.</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenHistory?.();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/85 hover:bg-white border border-white shadow-xs text-xs sm:text-sm font-extrabold text-indigo-800 cursor-pointer"
        >
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>Riwayat Bermain</span>
        </button>
      </footer>
    </div>
  );
}
