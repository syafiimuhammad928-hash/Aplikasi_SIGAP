import React, { useState, useEffect } from 'react';
import { User, Users, Check } from 'lucide-react';
import {
  TEAM_COLORS,
  getAvatarsByGender,
  switchAvatarGender,
  getAvatarMeta,
} from '../data/avatars';
import { AvatarImage } from './AvatarImage';
import { BrandLogo } from './BrandLogo';
import { sound } from '../utils/sound';
import { voice } from '../utils/voice';

export function OnboardingScreen({ appState, onUpdateState, onComplete }) {
  const { playerMode, roundsPerPlayer, soloProfile, classSettings } = appState;
  const [editingClassAvatarIdx, setEditingClassAvatarIdx] = useState(null);
  const [classAvatarGender, setClassAvatarGender] = useState('boy');

  useEffect(() => {
    voice.play('welcome', 150);
    return () => voice.stop();
  }, []);

  const soloGender = soloProfile.gender === 'girl' ? 'girl' : 'boy';
  const soloAvatarOptions = getAvatarsByGender(soloGender);
  const classAvatarOptions = getAvatarsByGender(classAvatarGender);

  const updateSolo = (patch) => {
    onUpdateState({
      soloProfile: { ...soloProfile, ...patch },
    });
  };

  const handleSoloGenderChange = (nextGender) => {
    sound.playClick();
    updateSolo({
      gender: nextGender,
      avatarId: switchAvatarGender(soloProfile.avatarId, nextGender),
    });
  };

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
    <div className="min-h-[calc(100dvh-1.5rem)] flex flex-col justify-center items-center gap-2 py-1 animate-pop-in">
      <BrandLogo compact />

      <div className="w-full bg-white rounded-3xl p-3.5 sm:p-4 shadow-[0_10px_30px_rgba(30,58,138,0.12)] border-2 border-white space-y-2.5">
        <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 text-center leading-tight">
          Kenalan dulu, yuk!
        </h2>

        {/* Solo vs Class Mode Toggle */}
        <div className="grid grid-cols-2 gap-2 bg-sky-50 p-1 rounded-2xl border border-sky-100">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onUpdateState({ playerMode: 'solo' });
            }}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl font-extrabold text-xs sm:text-sm transition-all cursor-pointer ${
              playerMode === 'solo'
                ? 'bg-white text-slate-900 shadow-sm border-2 border-slate-900'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4 shrink-0" />
            <span>1 Anak (Solo)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onUpdateState({ playerMode: 'class' });
            }}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl font-extrabold text-xs sm:text-sm transition-all cursor-pointer ${
              playerMode === 'class'
                ? 'bg-white text-slate-900 shadow-sm border-2 border-slate-900'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>Kelas / iPad</span>
          </button>
        </div>

        {playerMode === 'solo' ? (
          <div className="space-y-2.5">
            {/* Name & Age ALWAYS side-by-side (mobile + tablet) */}
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-7 sm:col-span-8">
                <label className="block font-display font-bold text-[11px] sm:text-xs text-slate-800 mb-0.5">
                  Siapa namamu?
                </label>
                <input
                  type="text"
                  maxLength={18}
                  value={soloProfile.name}
                  onChange={(e) => updateSolo({ name: e.target.value })}
                  placeholder="Tulis namamu..."
                  className="w-full px-3 py-2 rounded-xl bg-white border-2 border-sky-200 focus:border-slate-900 focus:outline-none font-extrabold text-slate-900 text-sm sm:text-base shadow-xs"
                />
              </div>

              <div className="col-span-5 sm:col-span-4">
                <label className="block font-display font-bold text-[11px] sm:text-xs text-slate-800 mb-0.5">
                  Umurmu?
                </label>
                <div className="flex items-center gap-1 bg-white border-2 border-sky-200 rounded-xl p-1 shadow-xs">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      updateSolo({ age: Math.max(4, (soloProfile.age || 7) - 1) });
                    }}
                    className="w-8 h-8 rounded-lg bg-sky-100 hover:bg-sky-200 text-slate-900 font-black text-base cursor-pointer shrink-0"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-display font-bold text-sm sm:text-base text-slate-900 whitespace-nowrap">
                    {soloProfile.age || 7} th
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      updateSolo({ age: Math.min(12, (soloProfile.age || 7) + 1) });
                    }}
                    className="w-8 h-8 rounded-lg bg-sky-100 hover:bg-sky-200 text-slate-900 font-black text-base cursor-pointer shrink-0"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Gender Selector */}
            <div>
              <label className="block font-display font-bold text-[11px] sm:text-xs text-slate-800 mb-1">
                Laki-laki atau perempuan?
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSoloGenderChange('boy')}
                  className={`py-2 px-2 rounded-xl border-2 border-b-4 font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer active:translate-y-0.5 ${
                    soloGender === 'boy'
                      ? 'bg-sky-100 border-slate-900 text-slate-900 shadow-xs'
                      : 'bg-white border-sky-200 text-slate-600 hover:bg-sky-50'
                  }`}
                >
                  <span className="text-base sm:text-lg">👦</span>
                  <span>Laki-laki</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSoloGenderChange('girl')}
                  className={`py-2 px-2 rounded-xl border-2 border-b-4 font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer active:translate-y-0.5 ${
                    soloGender === 'girl'
                      ? 'bg-pink-100 border-slate-900 text-slate-900 shadow-xs'
                      : 'bg-white border-pink-200 text-slate-600 hover:bg-pink-50'
                  }`}
                >
                  <span className="text-base sm:text-lg">👧</span>
                  <span>Perempuan</span>
                </button>
              </div>
            </div>

            {/* 3x2 Avatar Grid */}
            <div>
              <label className="block font-display font-bold text-[11px] sm:text-xs text-slate-800 mb-1">
                Pilih avatarmu ({soloGender === 'boy' ? 'Laki-laki' : 'Perempuan'})
              </label>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                {soloAvatarOptions.map((av) => {
                  const selected = soloProfile.avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        updateSolo({ avatarId: av.id });
                      }}
                      className={`relative rounded-2xl p-1.5 sm:p-2 bg-sky-50/70 border-2 transition-all cursor-pointer flex flex-col items-center ${
                        selected
                          ? 'border-slate-900 ring-2 ring-sky-300 bg-sky-100 shadow-sm'
                          : 'border-sky-100 hover:border-sky-300'
                      }`}
                    >
                      {selected && (
                        <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center border-2 border-white shadow-sm z-10">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                      <AvatarImage
                        avatarId={av.id}
                        size="md"
                        shape="rounded"
                        className="w-14 h-14 sm:w-16 sm:h-16 text-3xl sm:text-4xl"
                      />
                      <span className="mt-1 text-[10px] sm:text-[11px] font-extrabold text-slate-800 text-center leading-tight line-clamp-1">
                        {av.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-extrabold text-slate-700">Peserta:</span>
                {[2, 3, 4].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      updateClass({ playerCount: cnt });
                    }}
                    className={`w-8 h-8 rounded-xl font-display font-bold text-sm border-2 transition-all cursor-pointer ${
                      classSettings.playerCount === cnt
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-sky-50 border-sky-200 text-slate-800'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                <span className="text-[11px] font-extrabold text-slate-700">Soal:</span>
                {[2, 3, 4].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onUpdateState({ roundsPerPlayer: r });
                    }}
                    className={`px-2 h-8 rounded-xl font-display font-bold text-xs border-2 transition-all cursor-pointer ${
                      roundsPerPlayer === r
                        ? 'bg-amber-400 border-amber-600 text-amber-950'
                        : 'bg-white border-sky-200 text-slate-700'
                    }`}
                  >
                    {r}×
                  </button>
                ))}
                <button
                  type="button"
                  onClick={applyTeamPresets}
                  className="text-[11px] font-extrabold px-2 py-1.5 rounded-xl bg-sky-100 text-sky-900 hover:bg-sky-200 cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[42dvh] overflow-y-auto pr-0.5">
              {classSettings.players
                .slice(0, classSettings.playerCount)
                .map((player, idx) => {
                  const color = TEAM_COLORS[player.colorId] || TEAM_COLORS.red;
                  const isPickingAvatar = editingClassAvatarIdx === idx;
                  return (
                    <div
                      key={player.id}
                      className={`rounded-2xl p-2 border-2 ${color.softBg} ${color.softBorder} space-y-1.5`}
                    >
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            if (isPickingAvatar) {
                              setEditingClassAvatarIdx(null);
                            } else {
                              const meta = getAvatarMeta(player.avatarId);
                              setClassAvatarGender(meta.gender || 'boy');
                              setEditingClassAvatarIdx(idx);
                            }
                          }}
                          className="relative cursor-pointer"
                          title="Ketuk untuk ganti avatar"
                        >
                          <AvatarImage avatarId={player.avatarId} size="sm" />
                          <span className="absolute -bottom-1 -right-1 text-[9px] bg-white rounded-full px-1 border border-slate-300 shadow-xs">
                            ✏️
                          </span>
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px]">{color.dot}</span>
                            <span className={`text-[10px] font-extrabold ${color.text}`}>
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
                            className="w-full px-2 py-1 rounded-lg bg-white border border-slate-200 focus:border-slate-900 focus:outline-none font-extrabold text-xs sm:text-sm text-slate-800"
                          />
                        </div>
                      </div>

                      {isPickingAvatar && (
                        <div className="space-y-1.5 pt-1.5 border-t border-white/70">
                          <div className="grid grid-cols-2 gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                setClassAvatarGender('boy');
                              }}
                              className={`py-1 px-2 rounded-lg text-[11px] font-extrabold cursor-pointer border ${
                                classAvatarGender === 'boy'
                                  ? 'bg-white border-slate-900 text-slate-900'
                                  : 'bg-white/50 border-transparent text-slate-600'
                              }`}
                            >
                              👦 Laki-laki
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                setClassAvatarGender('girl');
                              }}
                              className={`py-1 px-2 rounded-lg text-[11px] font-extrabold cursor-pointer border ${
                                classAvatarGender === 'girl'
                                  ? 'bg-white border-slate-900 text-slate-900'
                                  : 'bg-white/50 border-transparent text-slate-600'
                              }`}
                            >
                              👧 Perempuan
                            </button>
                          </div>
                          <div className="grid grid-cols-6 gap-1">
                            {classAvatarOptions.map((av) => (
                              <button
                                key={av.id}
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  updateClassPlayer(idx, { avatarId: av.id });
                                  setEditingClassAvatarIdx(null);
                                }}
                                className={`p-0.5 rounded-xl flex justify-center cursor-pointer ${
                                  player.avatarId === av.id
                                    ? 'bg-white ring-2 ring-slate-900'
                                    : 'hover:bg-white/70'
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
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            sound.playSuccess();
            onComplete();
          }}
          className="w-full py-3 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold text-base sm:text-lg border-b-4 border-emerald-700 active:translate-y-1 active:border-b-0 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md"
        >
          <Check className="w-5 h-5 stroke-[3]" />
          <span>Mulai Bermain!</span>
        </button>
      </div>

      <footer className="text-center">
        <p className="text-[11px] sm:text-xs font-extrabold text-sky-950/75">
          Pengembang: Muhammad Safe'i, S.Pd.
        </p>
      </footer>
    </div>
  );
}
