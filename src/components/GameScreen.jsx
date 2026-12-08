import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Check,
  X,
  Heart,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { TEAM_COLORS } from '../data/avatars';
import { AvatarImage } from './AvatarImage';
import { CardVisual, getColorMeta } from '../data/themes';
import { GAME_MODES, LEVEL_CONFIG } from '../data/modes';
import { generateRoundData } from '../utils/questionGenerator';
import { CountdownRing } from './CountdownRing';
import { FlipCard } from './FlipCard';
import { sound } from '../utils/sound';
import { voice } from '../utils/voice';

function randomSoalId() {
  return Math.floor(10000 + Math.random() * 89999);
}

export function GameScreen({
  appState,
  modeId,
  onFinishSession,
  onBack,
  onToggleMute,
}) {
  const {
    muted,
    playerMode,
    theme,
    level,
    roundsPerPlayer,
    soloProfile,
    classSettings,
  } = appState;

  const modeMeta = GAME_MODES.find((m) => m.id === modeId) || GAME_MODES[0];
  const levelCfg = LEVEL_CONFIG[level] || LEVEL_CONFIG[1];

  const participantsRef = useRef(
    playerMode === 'solo'
      ? [
          {
            id: 'solo',
            name: soloProfile.name?.trim() || 'Juara Cilik',
            avatarId: soloProfile.avatarId,
            colorId: 'blue',
            score: 0,
            correctCount: 0,
            turnsPlayed: 0,
          },
        ]
      : classSettings.players.slice(0, classSettings.playerCount).map((p, idx) => ({
          id: p.id,
          name: p.name?.trim() || TEAM_COLORS[p.colorId]?.label || `Tim ${idx + 1}`,
          avatarId: p.avatarId,
          colorId: p.colorId,
          score: 0,
          correctCount: 0,
          turnsPlayed: 0,
        }))
  );

  const [players, setPlayers] = useState(participantsRef.current);
  const totalRounds =
    playerMode === 'solo' ? 5 : participantsRef.current.length * roundsPerPlayer;

  const [roundIndex, setRoundIndex] = useState(0);
  const [soalNumber, setSoalNumber] = useState(() => randomSoalId());
  const [lives, setLives] = useState(3);
  const [phase, setPhase] = useState(playerMode === 'class' ? 'handoff' : 'observe');
  const [handoffCountdown, setHandoffCountdown] = useState(2);

  const recentTargetsRef = useRef([]);
  const [roundData, setRoundData] = useState(() => {
    const initial = generateRoundData({
      mode: modeId,
      theme,
      level,
      excludeTargets: [],
    });
    if (initial?.targetKeys?.length) {
      recentTargetsRef.current = [...initial.targetKeys];
    }
    return initial;
  });
  const [secondsLeft, setSecondsLeft] = useState(levelCfg.observeSeconds);

  // Mode-specific interactive state
  const [selectedIds, setSelectedIds] = useState([]); // which-appeared
  const [twinPickedId, setTwinPickedId] = useState(null); // twin-diff Kolom Jawaban
  const [flashStep, setFlashStep] = useState(-1); // flash-order phase 1
  const [flashUserIndex, setFlashUserIndex] = useState(0); // flash-order phase 2
  const [flashMatchedIndices, setFlashMatchedIndices] = useState([]);
  const [seqObserveIndex, setSeqObserveIndex] = useState(0); // sequence-sort phase 1
  const [seqPickedIds, setSeqPickedIds] = useState([]); // sequence-sort phase 2
  const [colorStep, setColorStep] = useState(1); // color-card: 1 = color, 2 = card
  const [feedbackState, setFeedbackState] = useState(null);

  const activePlayerIndex =
    playerMode === 'solo' ? 0 : roundIndex % players.length;
  const activePlayer = players[activePlayerIndex];
  const activeTeamColor = TEAM_COLORS[activePlayer.colorId] || TEAM_COLORS.blue;

  const resetRoundInputs = useCallback(() => {
    setSelectedIds([]);
    setTwinPickedId(null);
    setFlashStep(-1);
    setFlashUserIndex(0);
    setFlashMatchedIndices([]);
    setSeqObserveIndex(0);
    setSeqPickedIds([]);
    setColorStep(1);
    setFeedbackState(null);
    setSecondsLeft(levelCfg.observeSeconds);
    setSoalNumber(randomSoalId());
  }, [levelCfg.observeSeconds]);

  // Stop any playing voice over when leaving GameScreen
  useEffect(() => {
    return () => voice.stop();
  }, []);

  // Voice Over triggers for handoff, observe, and answer phases
  useEffect(() => {
    if (phase === 'handoff') {
      voice.play('next-turn', 350);
      return;
    }
    if (phase === 'observe') {
      voice.play(`obs-${modeId}`, 150);
      return;
    }
    if (phase === 'answer') {
      if (modeId === 'twin-diff') {
        voice.play(roundData?.variant === 'unique' ? 'q-unique' : 'q-twin', 250);
      } else if (modeId === 'color-card') {
        voice.play('q-color1', 250);
      } else {
        voice.play(`q-${modeId}`, 250);
      }
    }
  }, [phase, roundIndex, modeId, roundData]);

  // Handoff 2-second visual ready timer
  useEffect(() => {
    if (phase !== 'handoff') return;
    sound.playTurnTransition();
    setHandoffCountdown(2);
    const interval = setInterval(() => {
      setHandoffCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, roundIndex]);

  // Phase 1 Timer for grid modes
  useEffect(() => {
    if (phase !== 'observe') return;
    if (modeId === 'flash-order' || modeId === 'sequence-sort') return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          sound.playFlip();
          setPhase('answer');
          return 0;
        }
        const next = prev - 1;
        if (next <= 3 && next > 0) {
          sound.playTick(next === 1);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, modeId]);

  // Phase 1 Sequential Playback for 'flash-order'
  useEffect(() => {
    if (phase !== 'observe' || modeId !== 'flash-order' || !roundData) return;

    let cancelled = false;
    const seq = roundData.sequenceIndices;
    const stepMs = level === 1 ? 850 : level === 2 ? 700 : 560;

    setFlashStep(-1);
    const timeouts = [];

    seq.forEach((_, idx) => {
      const t = setTimeout(() => {
        if (cancelled) return;
        setFlashStep(idx);
        sound.playFlash(idx);
      }, 500 + idx * stepMs);
      timeouts.push(t);
    });

    const endT = setTimeout(() => {
      if (cancelled) return;
      setFlashStep(-1);
      sound.playFlip();
      setPhase('answer');
    }, 500 + seq.length * stepMs + 350);
    timeouts.push(endT);

    return () => {
      cancelled = true;
      timeouts.forEach(clearTimeout);
    };
  }, [phase, modeId, roundData, level]);

  // Phase 1 Sequential Playback for 'sequence-sort'
  useEffect(() => {
    if (phase !== 'observe' || modeId !== 'sequence-sort' || !roundData) return;

    const seq = roundData.sequenceItems;
    const perCardMs = level === 1 ? 2100 : level === 2 ? 1700 : 1350;

    const timer = setInterval(() => {
      setSeqObserveIndex((prev) => {
        if (prev + 1 >= seq.length) {
          clearInterval(timer);
          sound.playFlip();
          setPhase('answer');
          return prev;
        }
        sound.playFlash(prev + 1);
        return prev + 1;
      });
    }, perCardMs);

    sound.playFlash(0);
    return () => clearInterval(timer);
  }, [phase, modeId, roundData, level]);

  const submitResult = useCallback(
    (isCorrect, detail = '') => {
      if (phase === 'feedback') return;

      if (isCorrect) {
        sound.playSuccess();
        voice.play(Math.random() < 0.5 ? 'correct-1' : 'correct-2', 320);
        confetti({
          particleCount: 38,
          spread: 60,
          origin: { y: 0.62 },
        });
      } else {
        sound.playError();
        voice.play('wrong', 260);
      }

      const pointsEarned = isCorrect ? 10 + (level - 1) * 5 : 0;

      setPlayers((prev) =>
        prev.map((p, idx) =>
          idx === activePlayerIndex
            ? {
                ...p,
                score: p.score + pointsEarned,
                correctCount: p.correctCount + (isCorrect ? 1 : 0),
                turnsPlayed: p.turnsPlayed + 1,
              }
            : p
        )
      );

      let nextLives = lives;
      if (!isCorrect && playerMode === 'solo') {
        nextLives = Math.max(0, lives - 1);
        setLives(nextLives);
      }

      setFeedbackState({
        isCorrect,
        message: isCorrect
          ? 'Hebat! Jawaban Benar! 🎉'
          : 'Hampir Tepat! Tetap Semangat! 💪',
        detail,
        nextLives,
      });
      setPhase('feedback');
    },
    [phase, level, activePlayerIndex, lives, playerMode]
  );

  const handleNextStep = useCallback(() => {
    sound.playClick();
    const outOfLives =
      playerMode === 'solo' && (feedbackState?.nextLives ?? lives) <= 0;
    const finishedAll = roundIndex + 1 >= totalRounds;

    if (outOfLives || finishedAll) {
      onFinishSession({
        modeId,
        theme,
        level,
        playerMode,
        players,
        totalRoundsPlayed: roundIndex + 1,
      });
      return;
    }

    const nextIdx = roundIndex + 1;
    const nextRound = generateRoundData({
      mode: modeId,
      theme,
      level,
      excludeTargets: recentTargetsRef.current,
    });
    if (nextRound?.targetKeys?.length) {
      recentTargetsRef.current = [
        ...recentTargetsRef.current,
        ...nextRound.targetKeys,
      ].slice(-8);
    }
    setRoundIndex(nextIdx);
    setRoundData(nextRound);
    resetRoundInputs();
    setPhase(playerMode === 'class' ? 'handoff' : 'observe');
  }, [
    playerMode,
    feedbackState,
    lives,
    roundIndex,
    totalRounds,
    onFinishSession,
    modeId,
    theme,
    level,
    players,
    resetRoundInputs,
  ]);

  const handleReadyNow = () => {
    sound.playFlip();
    setPhase('answer');
  };

  // ---------------- COMPACT TOP GAME HEADER (Matches Images 1 & 2) ----------------
  const renderTopBar = () => (
    <header className="w-full flex items-center justify-between gap-2 py-1">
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

      <div className="flex-1 min-w-0 text-center">
        <div className="font-display font-bold text-base sm:text-lg text-slate-900 leading-tight truncate">
          {modeMeta.title}
        </div>
        <div className="text-[11px] sm:text-xs font-extrabold text-slate-600 flex items-center justify-center gap-1.5">
          <span>Level {level}</span>
          <span>•</span>
          <span>
            Soal {roundIndex + 1}/{totalRounds}
          </span>
          <span>•</span>
          <span>⭐ {activePlayer.score}</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {playerMode === 'solo' && (
          <div className="flex items-center gap-0.5 mr-0.5">
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                className={`w-5 h-5 sm:w-6 sm:h-6 transition-all ${
                  i < lives
                    ? 'fill-rose-500 text-rose-600'
                    : 'fill-slate-300/60 text-slate-400/60'
                }`}
              />
            ))}
          </div>
        )}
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

  // ---------------- CLASS MODE ACTIVE BANNER + MINI SCOREBOARD ----------------
  const renderClassBanner = () => {
    if (playerMode !== 'class') return null;
    return (
      <div className="space-y-2">
        <div
          className={`rounded-2xl px-4 py-2.5 border-b-4 text-white shadow-sm flex items-center justify-between gap-3 ${activeTeamColor.bannerBg} ${activeTeamColor.bannerBorder}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <AvatarImage avatarId={activePlayer.avatarId} size="sm" className="bg-white" />
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-wider opacity-90">
                Giliran Aktif
              </div>
              <div className="font-display font-bold text-base sm:text-lg truncate">
                {activePlayer.name}
              </div>
            </div>
          </div>
          <div className="px-3 py-1 rounded-xl bg-black/20 font-display font-bold text-sm sm:text-base shrink-0">
            {activePlayer.score} Poin
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {players.map((p, idx) => {
            const c = TEAM_COLORS[p.colorId] || TEAM_COLORS.blue;
            const isActive = idx === activePlayerIndex;
            return (
              <div
                key={p.id}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-2xl border-2 transition-all ${
                  isActive
                    ? `bg-white ${c.softBorder} ring-2 ring-slate-900/15 shadow-xs`
                    : 'bg-white/70 border-white/80 opacity-85'
                }`}
              >
                <AvatarImage avatarId={p.avatarId} size="xs" />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-extrabold text-slate-800 truncate">
                    {p.name}
                  </div>
                  <div className={`text-xs font-display font-bold ${c.text}`}>
                    {p.score} pts
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ---------------- HANDOFF SCREEN (PASS-AND-PLAY) ----------------
  if (phase === 'handoff') {
    return (
      <div className="space-y-4 pb-6">
        {renderTopBar()}
        <div className="py-3 animate-pop-in">
          <div
            className={`rounded-3xl border-4 ${activeTeamColor.bannerBorder} bg-white p-6 sm:p-8 text-center shadow-xl space-y-5`}
          >
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-extrabold text-white ${activeTeamColor.bannerBg}`}
            >
              <span>
                Giliran {roundIndex + 1} dari {totalRounds}
              </span>
            </div>

            <div className="flex flex-col items-center gap-3">
              <AvatarImage avatarId={activePlayer.avatarId} size="xl" />
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
                Giliran {activePlayer.name}!
              </h2>
              <p className="text-sm sm:text-base font-bold text-slate-600 max-w-md">
                Berikan perangkat ke{' '}
                <span className="text-slate-900">{activePlayer.name}</span>.
                Pastikan pemain lain tidak mengintip ya! 👀
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setPhase('observe');
              }}
              className={`w-full sm:w-auto min-w-[260px] py-4 px-8 rounded-2xl border-b-4 font-display font-bold text-xl text-white shadow-md transition-all cursor-pointer active:translate-y-1 active:border-b-0 ${activeTeamColor.bannerBg} ${activeTeamColor.bannerBorder}`}
            >
              {handoffCountdown > 0
                ? `Siap dalam ${handoffCountdown}... (Ketuk Mulai)`
                : `Mulai Giliran ${activePlayer.name}!`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const gridColsClass =
    roundData?.cols === 2
      ? 'grid-cols-2'
      : roundData?.cols === 3
      ? 'grid-cols-3'
      : 'grid-cols-4';

  const isCompactGrid = roundData?.cols === 4;

  // Height-aware grid maxWidth so 2x3, 3x3, 3x4, and 4x4 grids ALWAYS fit inside 100dvh
  const colsCount = roundData?.cols || 3;
  const cardsCount = roundData?.gridCards?.length || 6;
  const rowsCount = Math.max(1, Math.ceil(cardsCount / colsCount));
  const availVh = playerMode === 'class' ? 45 : 56;
  const gridMaxWidthStyle = {
    maxWidth: `min(100%, ${(availVh * (colsCount / rowsCount)).toFixed(1)}dvh)`,
  };

  // ---------------- RENDER MODE BOARD & QUESTION ----------------
  const renderBoardAndQuestion = () => {
    // --- MODE 4: FLASH ORDER (URUTAN KILAT — Image 1 Left) ---
    if (modeId === 'flash-order') {
      const seq = roundData.sequenceIndices;
      const activeFlashCell = flashStep >= 0 ? seq[flashStep] : -1;

      const handleTapFlashCell = (cellIdx) => {
        if (phase !== 'answer') return;
        const expectedIdx = seq[flashUserIndex];
        if (cellIdx === expectedIdx) {
          sound.playFlash(flashUserIndex);
          const nextMatched = [...flashMatchedIndices, cellIdx];
          setFlashMatchedIndices(nextMatched);
          if (flashUserIndex + 1 >= seq.length) {
            submitResult(true, `Semua ${seq.length} urutan tepat!`);
          } else {
            setFlashUserIndex(flashUserIndex + 1);
          }
        } else {
          submitResult(false, 'Urutan ketukannya belum pas, yuk coba fokus lagi!');
        }
      };

      return (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl px-4 py-3 shadow-sm text-center">
            <p className="font-display font-bold text-sm sm:text-base text-slate-900">
              {phase === 'observe'
                ? `👀 Perhatikan kotak yang menyala! (${Math.max(0, flashStep + 1)} / ${seq.length})`
                : 'Ketuk kotaknya sesuai urutan tadi!'}
            </p>
          </div>

          <div className="flex items-center justify-between px-1">
            <div className="w-14 h-14 rounded-full bg-[#1E295B] border-4 border-white shadow-md flex items-center justify-center font-display font-bold text-2xl text-white">
              {phase === 'observe' ? flashStep + 1 : flashUserIndex}
            </div>
            <div className="flex gap-1.5 bg-white/80 px-3 py-2 rounded-full shadow-xs">
              {seq.map((_, i) => (
                <span
                  key={i}
                  className={`w-4 h-4 rounded-full border-2 transition-all ${
                    phase === 'observe'
                      ? i <= flashStep
                        ? 'bg-amber-400 border-amber-600 scale-110'
                        : 'bg-slate-100 border-slate-300'
                      : i < flashUserIndex
                      ? 'bg-emerald-500 border-emerald-700'
                      : 'bg-slate-100 border-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <div
            className={`grid ${gridColsClass} gap-2 sm:gap-2.5 mx-auto w-full`}
            style={gridMaxWidthStyle}
          >
            {roundData.gridCards.map((card) => {
              const isFlashing = phase === 'observe' && activeFlashCell === card.index;
              const matchedStep = flashMatchedIndices.indexOf(card.index);
              const isMatched = matchedStep !== -1;

              return (
                <button
                  key={card.uid}
                  type="button"
                  disabled={phase !== 'answer'}
                  onClick={() => handleTapFlashCell(card.index)}
                  className={`relative aspect-square rounded-2xl sm:rounded-3xl p-2 flex items-center justify-center transition-all cursor-pointer ${
                    isFlashing
                      ? 'bg-amber-300 border-4 border-amber-500 ring-4 ring-amber-300 scale-105 shadow-lg'
                      : isMatched
                      ? 'bg-emerald-400 border-4 border-emerald-600 shadow-md'
                      : phase === 'answer'
                      ? 'bg-[#1D3575] border-2 border-[#2A4998] shadow-[0_5px_0_#132454] active:translate-y-1'
                      : 'bg-white border-2 border-white shadow-sm'
                  }`}
                >
                  {isFlashing || isMatched || phase === 'feedback' ? (
                    <CardVisual
                      theme={theme}
                      item={card.item}
                      level={level}
                      compact
                      hideObjectLabel
                    />
                  ) : phase === 'answer' ? (
                    <span className="font-display font-bold text-4xl sm:text-5xl text-[#7088C9]">
                      ?
                    </span>
                  ) : (
                    <CardVisual
                      theme={theme}
                      item={card.item}
                      level={level}
                      compact
                      hideObjectLabel
                    />
                  )}

                  {isFlashing && (
                    <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-amber-500 text-white font-display font-bold text-lg flex items-center justify-center border-2 border-white shadow">
                      {flashStep + 1}
                    </span>
                  )}
                  {isMatched && (
                    <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-emerald-600 text-white font-display font-bold text-lg flex items-center justify-center border-2 border-white shadow">
                      {matchedStep + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // --- MODE 6: SEQUENCE SORT (SUSUN URUTAN — Dashed Kolom Jawaban) ---
    if (modeId === 'sequence-sort') {
      const seq = roundData.sequenceItems;

      if (phase === 'observe') {
        const currentItem = seq[seqObserveIndex];
        return (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl px-4 py-3 shadow-sm flex items-center justify-between gap-3">
              <p className="font-display font-bold text-sm sm:text-base text-slate-900">
                👀 Ingat urutan kartu ke-{seqObserveIndex + 1} dari {seq.length}!
              </p>
              <button
                type="button"
                onClick={handleReadyNow}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold text-sm border-b-4 border-emerald-700 active:translate-y-0.5 cursor-pointer shrink-0"
              >
                Aku siap! ✓
              </button>
            </div>

            <div className="flex justify-center gap-2">
              {seq.map((_, i) => (
                <div
                  key={i}
                  className={`w-9 h-9 rounded-full font-display font-bold flex items-center justify-center border-2 transition-all ${
                    i === seqObserveIndex
                      ? 'bg-[#1E295B] border-white text-white scale-110 shadow'
                      : i < seqObserveIndex
                      ? 'bg-emerald-500 border-white text-white'
                      : 'bg-white/80 border-white text-slate-400'
                  }`}
                >
                  {i + 1}
                </div>
              ))}
            </div>

            <div className="flex justify-center py-3">
              <div
                key={seqObserveIndex}
                className="w-44 h-44 sm:w-52 sm:h-52 rounded-3xl bg-white border-4 border-white shadow-xl flex items-center justify-center p-4 animate-pop-in"
              >
                <CardVisual
                  theme={theme}
                  item={currentItem}
                  level={level}
                  hideObjectLabel
                />
              </div>
            </div>
          </div>
        );
      }

      const bank = roundData.bankItems;
      const handlePickSeqItem = (id) => {
        if (phase !== 'answer') return;
        sound.playClick();
        if (seqPickedIds.includes(id)) return;
        if (seqPickedIds.length < seq.length) {
          setSeqPickedIds([...seqPickedIds, id]);
        }
      };

      const handleRemoveSlot = (slotIdx) => {
        if (phase !== 'answer') return;
        sound.playClick();
        setSeqPickedIds(seqPickedIds.filter((_, i) => i !== slotIdx));
      };

      const handleCheckSequence = () => {
        const isCorrect =
          seqPickedIds.length === seq.length &&
          seqPickedIds.every((id, i) => id === seq[i].id);
        const correctNames = seq.map((s) => s.label).join(' → ');
        submitResult(isCorrect, `Urutan benar: ${correctNames}`);
      };

      return (
        <div className="bg-white rounded-3xl p-3 sm:p-4 shadow-xl space-y-2.5 animate-pop-in">
          <div className="text-center space-y-0.5">
            <span className="inline-block px-3 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold">
              Soal #{soalNumber}
            </span>
            <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 leading-tight">
              Susun Urutan dari Awal ke Akhir
            </h3>
            <p className="text-xs font-bold text-slate-500">
              Ketuk kartu di bawah sesuai urutan ke-1 sampai ke-{seq.length}
            </p>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-extrabold text-slate-700">Kolom Jawaban</div>
            <div className="border-2 border-dashed border-amber-300 rounded-2xl p-2 min-h-[68px] grid grid-cols-5 gap-1.5">
              {seq.map((_, slotIdx) => {
                const pickedId = seqPickedIds[slotIdx];
                const pickedItem = bank.find((b) => b.id === pickedId);
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    onClick={() => pickedItem && handleRemoveSlot(slotIdx)}
                    className={`h-14 sm:h-16 rounded-xl border-2 flex items-center justify-center p-1 relative transition-all ${
                      pickedItem
                        ? 'bg-amber-50 border-amber-400 shadow-xs cursor-pointer'
                        : 'bg-slate-50 border-dashed border-slate-300'
                    }`}
                  >
                    <span className="absolute -top-1.5 left-1 px-1.5 rounded-full bg-[#1E295B] text-white text-[10px] font-display font-bold">
                      {slotIdx + 1}
                    </span>
                    {pickedItem ? (
                      <CardVisual
                        theme={theme}
                        item={pickedItem}
                        level={level}
                        compact
                        hideObjectLabel
                      />
                    ) : (
                      <span className="text-slate-300 font-display font-bold text-lg">?</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-700">Pilihan</span>
              {seqPickedIds.length > 0 && phase === 'answer' && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSeqPickedIds([]);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>
            <div className="bg-amber-50/70 rounded-2xl p-2.5 grid grid-cols-3 sm:grid-cols-6 gap-2">
              {bank.map((item) => {
                const used = seqPickedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={used || phase !== 'answer'}
                    onClick={() => handlePickSeqItem(item.id)}
                    className={`h-16 sm:h-18 rounded-2xl bg-white border-2 border-slate-200 border-b-4 p-1.5 flex items-center justify-center transition-all ${
                      used
                        ? 'opacity-30 scale-95 cursor-not-allowed'
                        : 'cursor-pointer hover:scale-[1.03] active:translate-y-1 shadow-xs'
                    }`}
                  >
                    <CardVisual
                      theme={theme}
                      item={item}
                      level={level}
                      compact
                      hideObjectLabel
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {phase === 'answer' && (
            <button
              type="button"
              disabled={seqPickedIds.length < seq.length}
              onClick={handleCheckSequence}
              className={`w-full py-3 rounded-2xl font-display font-bold text-base sm:text-lg border-b-4 transition-all ${
                seqPickedIds.length === seq.length
                  ? 'bg-emerald-500 hover:bg-emerald-600 border-emerald-700 text-white cursor-pointer active:translate-y-1'
                  : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
              }`}
            >
              Yakin!
            </button>
          )}
        </div>
      );
    }

    // --- PHASE 2 DEDICATED "KOLOM JAWABAN" CARD FOR WHICH-APPEARED & TWIN-DIFF (Image 1 Right) ---
    if (
      phase === 'answer' &&
      (modeId === 'which-appeared' || modeId === 'twin-diff')
    ) {
      if (modeId === 'which-appeared') {
        const selectedItems = roundData.candidateItems.filter((it) =>
          selectedIds.includes(it.id)
        );
        return (
          <div className="bg-white rounded-3xl p-3 sm:p-4 shadow-xl space-y-2.5 animate-pop-in">
            <div className="text-center space-y-0.5">
              <span className="inline-block px-3 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-extrabold">
                Soal #{soalNumber}
              </span>
              <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 leading-tight">
                Apa saja yang tadi muncul?
              </h3>
              <p className="text-xs font-bold text-slate-500">
                Pilih {roundData.correctIds.length} kartu yang tampil di papan tadi
              </p>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-extrabold text-slate-700">Kolom Jawaban</div>
              <div className="border-2 border-dashed border-sky-300 rounded-2xl min-h-[60px] p-2 flex flex-wrap gap-1.5 items-center justify-center">
                {selectedItems.length === 0 ? (
                  <span className="text-xs font-bold text-slate-400">
                    Kolom jawaban (ketuk kartu pilihan di bawah)
                  </span>
                ) : (
                  selectedItems.map((it) => (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSelectedIds((prev) => prev.filter((id) => id !== it.id));
                      }}
                      className="w-12 h-12 rounded-xl bg-sky-50 border-2 border-sky-400 p-1 flex items-center justify-center shadow-xs cursor-pointer"
                      title="Ketuk untuk hapus"
                    >
                      <CardVisual
                        theme={theme}
                        item={it}
                        level={level}
                        compact
                        hideObjectLabel
                      />
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-extrabold text-slate-700">Pilihan</div>
              <div className="bg-sky-50/80 rounded-2xl p-2.5 grid grid-cols-3 gap-2">
                {roundData.candidateItems.map((item) => {
                  const selected = selectedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSelectedIds((prev) =>
                          prev.includes(item.id)
                            ? prev.filter((id) => id !== item.id)
                            : [...prev, item.id]
                        );
                      }}
                      className={`relative h-18 sm:h-20 rounded-2xl bg-white border-2 border-b-4 p-1.5 flex flex-col items-center justify-center transition-all cursor-pointer ${
                        selected
                          ? 'border-emerald-500 ring-2 ring-emerald-300 scale-[1.02]'
                          : 'border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      <CardVisual
                        theme={theme}
                        item={item}
                        level={level}
                        compact
                        hideObjectLabel={theme === 'objects'}
                      />
                      {theme === 'objects' && (
                        <span className="text-[10px] font-extrabold text-slate-600 leading-tight mt-0.5 line-clamp-1">
                          {item.label}
                        </span>
                      )}
                      {selected && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center border-2 border-white shadow">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => {
                const correctSet = new Set(roundData.correctIds);
                const isExact =
                  selectedIds.length === correctSet.size &&
                  selectedIds.every((id) => correctSet.has(id));
                submitResult(
                  isExact,
                  `Ada ${roundData.correctIds.length} kartu yang muncul tadi.`
                );
              }}
              className={`w-full py-3 rounded-2xl font-display font-bold text-base sm:text-lg border-b-4 transition-all ${
                selectedIds.length > 0
                  ? 'bg-emerald-500 hover:bg-emerald-600 border-emerald-700 text-white cursor-pointer active:translate-y-1'
                  : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
              }`}
            >
              Yakin!
            </button>
          </div>
        );
      }

      // twin-diff with Kolom Jawaban + Pilihan + Yakin! (Image 1 Right)
      const pickedTwinItem = roundData.candidateItems.find(
        (c) => c.id === twinPickedId
      );
      const hideTwinTextLabel = theme === 'hijaiyah' && level >= 2;
      return (
        <div className="bg-white rounded-3xl p-3.5 sm:p-4 shadow-xl space-y-3 animate-pop-in">
          <div className="text-center space-y-0.5">
            <span className="inline-block px-3 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-extrabold">
              Soal #{soalNumber}
            </span>
            <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900">
              {roundData.questionText}
            </h3>
            <p className="text-xs font-bold text-slate-500">
              {roundData.variant === 'unique'
                ? 'Pilih kartu yang tidak punya kembaran'
                : 'Pilih kartu yang ada kembarannya (sama persis)'}
            </p>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-extrabold text-slate-700">Kolom Jawaban</div>
            <button
              type="button"
              onClick={() => twinPickedId && setTwinPickedId(null)}
              className="w-full border-2 border-dashed border-rose-300 rounded-2xl min-h-[64px] p-2 flex items-center justify-center cursor-pointer"
            >
              {pickedTwinItem ? (
                <div className="flex items-center gap-2.5 bg-rose-50 px-4 py-1.5 rounded-xl border border-rose-300">
                  <div className="w-11 h-11">
                    <CardVisual
                      theme={theme}
                      item={pickedTwinItem}
                      level={level}
                      compact
                      hideObjectLabel
                    />
                  </div>
                  {!hideTwinTextLabel && (
                    <span className="font-display font-bold text-base text-slate-900">
                      {pickedTwinItem.label}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-xs font-bold text-slate-400">
                  Kolom jawaban (ketuk pilihan di bawah)
                </span>
              )}
            </button>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-extrabold text-slate-700">Pilihan</div>
            <div className="bg-rose-50/90 rounded-2xl p-2.5 grid grid-cols-2 gap-2">
              {roundData.candidateItems.map((item) => {
                const selected = twinPickedId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setTwinPickedId(item.id);
                    }}
                    className={`rounded-2xl bg-white border-2 border-b-4 p-2 flex items-center ${
                      hideTwinTextLabel ? 'justify-center' : 'gap-2.5'
                    } transition-all cursor-pointer ${
                      selected
                        ? 'border-rose-500 ring-2 ring-rose-300'
                        : 'border-slate-200 hover:border-rose-300'
                    }`}
                  >
                    <div className="w-11 h-11 shrink-0">
                      <CardVisual
                        theme={theme}
                        item={item}
                        level={level}
                        compact
                        hideObjectLabel
                      />
                    </div>
                    {!hideTwinTextLabel && (
                      <span className="font-display font-bold text-xs sm:text-sm text-slate-800 text-left leading-tight">
                        {item.label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={!twinPickedId}
            onClick={() => {
              const winner = roundData.candidateItems.find(
                (c) => c.id === roundData.correctId
              );
              submitResult(
                twinPickedId === roundData.correctId,
                `Jawaban tepat: ${winner?.label || ''}`
              );
            }}
            className={`w-full py-3 rounded-2xl font-display font-bold text-base sm:text-lg border-b-4 transition-all ${
              twinPickedId
                ? 'bg-emerald-500 hover:bg-emerald-600 border-emerald-700 text-white cursor-pointer active:translate-y-1'
                : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
            }`}
          >
            Yakin!
          </button>
        </div>
      );
    }

    // --- STANDARD 2-PHASE FLIP GRID + FLOATING MODAL (Images 1 & 2) ---
    const isFlipped = phase !== 'observe';
    const observeInstruction =
      modeId === 'count'
        ? '👀 Perhatikan kartu-kartu ini dan hitung jumlahnya. Ingat baik-baik ya!'
        : modeId === 'which-appeared'
        ? '👀 Perhatikan kartu-kartu ini. Ingat apa saja yang muncul!'
        : modeId === 'twin-diff'
        ? '👀 Perhatikan warna, pola, dan bentuknya. Mana yang kembar, mana yang beda?'
        : modeId === 'yes-no'
        ? '👀 Rekam semua kartu di matamu sebelum tertutup!'
        : modeId === 'color-card'
        ? '👀 Perhatikan warna latar kartu dan gambarnya!'
        : '👀 Hafalkan setiap kartu dan nomor 1–6 di pojoknya!';

    const hasFloatingModal =
      phase === 'answer' &&
      (modeId === 'count' ||
        modeId === 'yes-no' ||
        modeId === 'double-pair' ||
        modeId === 'color-card');

    return (
      <div className="space-y-3.5">
        {/* White Rounded Instruction Pill (matches Images 1 & 2) */}
        <div className="bg-white rounded-2xl px-3.5 py-2 shadow-sm text-center">
          <p className="font-display font-bold text-xs sm:text-sm text-slate-900 leading-snug">
            {phase === 'observe'
              ? observeInstruction
              : phase === 'answer'
              ? 'Gambar ditutup... Siap menjawab?'
              : 'Lihat hasil jawabanmu!'}
          </p>
        </div>

        {/* Phase 1: Dark Navy Countdown Ring + Green "Aku siap! ✓" Button */}
        {phase === 'observe' ? (
          <div className="flex items-center justify-center gap-3">
            <CountdownRing
              secondsLeft={secondsLeft}
              totalSeconds={levelCfg.observeSeconds}
            />
            <button
              type="button"
              onClick={handleReadyNow}
              className="flex-1 max-w-xs py-3 px-5 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display font-bold text-base sm:text-lg border-b-4 border-[#15803D] active:translate-y-1 active:border-b-0 transition-all cursor-pointer shadow-md"
            >
              Aku siap! ✓
            </button>
          </div>
        ) : (
          phase === 'answer' && (
            <div className="flex justify-start pl-1">
              <div className="w-10 h-10 rounded-full bg-[#1E295B] border-2 border-white shadow-md flex items-center justify-center font-display font-bold text-lg text-white">
                0
              </div>
            </div>
          )
        )}

        {/* Card Grid with Optional Floating Center Modal (matches Image 1 Center!) */}
        <div className="relative">
          <div
            className={`grid ${gridColsClass} gap-2 sm:gap-2.5 mx-auto w-full transition-all ${
              hasFloatingModal ? 'opacity-65 pointer-events-none' : ''
            }`}
            style={gridMaxWidthStyle}
          >
            {roundData.gridCards.map((card) => (
              <FlipCard
                key={card.uid}
                theme={theme}
                item={card.item}
                level={level}
                flipped={phase === 'answer' && isFlipped}
                colorMeta={card.colorMeta || null}
                pairNumber={card.pairNumber ?? null}
                compact={isCompactGrid}
              />
            ))}
          </div>

          {/* FLOATING CENTER MODAL OVER ? GRID */}
          {hasFloatingModal && (
            <div className="absolute inset-0 flex items-center justify-center p-2 z-20">
              <div className="w-full max-w-md bg-white rounded-3xl border-4 border-amber-200 shadow-2xl p-4 sm:p-5 space-y-4 animate-pop-in">
                {/* 1. COUNT MODAL */}
                {modeId === 'count' && (
                  <>
                    <div className="text-center space-y-2">
                      <span className="inline-block px-3 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
                        Soal #{soalNumber}
                      </span>
                      <div className="flex flex-wrap items-center justify-center gap-2 font-display font-bold text-lg sm:text-xl text-slate-900">
                        <span>Berapakah jumlah</span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200">
                          <span className="w-8 h-8 inline-block">
                            <CardVisual
                              theme={theme}
                              item={roundData.targetItem}
                              level={level}
                              compact
                              hideObjectLabel
                            />
                          </span>
                          {theme === 'objects' && (
                            <span className="text-base">{roundData.targetItem.label}</span>
                          )}
                        </span>
                        <span>?</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {roundData.options.map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() =>
                            submitResult(
                              num === roundData.correctCount,
                              `Jumlah yang benar adalah ${roundData.correctCount}.`
                            )
                          }
                          className="py-4 rounded-2xl bg-[#FFF4D6] hover:bg-amber-200 text-slate-900 font-display font-bold text-3xl border-2 border-[#FCD34D] border-b-4 active:translate-y-1 cursor-pointer shadow-sm"
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {/* 5. YES-NO MODAL */}
                {modeId === 'yes-no' && (
                  <>
                    <div className="flex flex-col items-center gap-2.5 text-center">
                      <span className="inline-block px-3 py-0.5 rounded-full bg-violet-100 text-violet-700 text-xs font-extrabold">
                        Soal #{soalNumber}
                      </span>
                      <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900">
                        Apakah kartu ini tadi ada di papan?
                      </h3>
                      <div className="w-24 h-24 rounded-2xl bg-violet-50 border-2 border-violet-200 flex items-center justify-center p-2 shadow-xs">
                        <CardVisual
                          theme={theme}
                          item={roundData.queryItem}
                          level={level}
                          hideObjectLabel
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          submitResult(
                            roundData.correctAnswer === true,
                            roundData.correctAnswer
                              ? 'Betul, kartu ini tadi ADA!'
                              : 'Ternyata kartu ini TIDAK ADA di papan.'
                          )
                        }
                        className="py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-display font-bold text-lg border-b-4 border-emerald-700 active:translate-y-1 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-5 h-5 stroke-[3]" />
                        <span>Ada ✓</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          submitResult(
                            roundData.correctAnswer === false,
                            roundData.correctAnswer
                              ? 'Kartu ini tadi sebenarnya ADA di papan!'
                              : 'Betul, kartu ini TIDAK ADA!'
                          )
                        }
                        className="py-3.5 px-4 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-display font-bold text-lg border-b-4 border-rose-700 active:translate-y-1 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <X className="w-5 h-5 stroke-[3]" />
                        <span>Tidak Ada ✕</span>
                      </button>
                    </div>
                  </>
                )}

                {/* 7. COLOR-CARD MODAL (2-STEP) */}
                {modeId === 'color-card' && (
                  <>
                    {colorStep === 1 ? (
                      <>
                        <div className="text-center space-y-1">
                          <span className="inline-block px-3 py-0.5 rounded-full bg-cyan-100 text-cyan-800 text-xs font-extrabold">
                            Soal #{soalNumber} • Langkah 1/2
                          </span>
                          <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900">
                            Warna kartu apa yang paling BANYAK?
                          </h3>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          {roundData.colorOptions.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                if (c.id === roundData.winningColor.id) {
                                  sound.playSuccess();
                                  voice.play('q-color2', 280);
                                  setColorStep(2);
                                } else {
                                  submitResult(
                                    false,
                                    `Warna terbanyak tadi adalah ${roundData.winningColor.name}.`
                                  );
                                }
                              }}
                              className="py-3 px-3 rounded-2xl border-2 border-b-4 font-display font-bold text-base active:translate-y-1 cursor-pointer flex items-center justify-center gap-2"
                              style={{
                                backgroundColor: c.bg,
                                borderColor: c.border,
                                color: c.text,
                              }}
                            >
                              <span
                                className="w-5 h-5 rounded-full border-2 border-white shadow-xs"
                                style={{ backgroundColor: c.pill }}
                              />
                              <span>{c.name}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-center space-y-1 animate-pop-in">
                          <span className="inline-block px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                            Benar! Langkah 2/2
                          </span>
                          <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900">
                            Pilih kartu yang tadi berwarna{' '}
                            <span style={{ color: roundData.winningColor.pill }}>
                              {roundData.winningColor.name}
                            </span>
                            !
                          </h3>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          {roundData.cardOptions.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() =>
                                submitResult(
                                  item.id === roundData.correctCardId,
                                  `Kartu berwarna ${roundData.winningColor.name} sudah diperiksa.`
                                )
                              }
                              className="h-24 rounded-2xl bg-slate-50 hover:bg-sky-50 border-2 border-slate-200 border-b-4 p-2 flex items-center justify-center active:translate-y-1 cursor-pointer"
                            >
                              <CardVisual
                                theme={theme}
                                item={item}
                                level={level}
                                compact
                                hideObjectLabel
                              />
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </>
                )}

                {/* 8. DOUBLE-PAIR MODAL */}
                {modeId === 'double-pair' && (
                  <>
                    <div className="flex flex-col items-center gap-2 text-center">
                      <span className="inline-block px-3 py-0.5 rounded-full bg-fuchsia-100 text-fuchsia-800 text-xs font-extrabold">
                        Soal #{soalNumber}
                      </span>
                      <div className="w-20 h-20 rounded-2xl bg-fuchsia-50 border-2 border-fuchsia-200 flex items-center justify-center p-2">
                        <CardVisual
                          theme={theme}
                          item={roundData.targetCard.item}
                          level={level}
                          compact
                          hideObjectLabel
                        />
                      </div>
                      <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900">
                        Berpasangan dengan nomor berapa?
                      </h3>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      {roundData.numberChoices.map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() =>
                            submitResult(
                              num === roundData.correctNumber,
                              `Nomor pasangannya adalah ${roundData.correctNumber}.`
                            )
                          }
                          className="py-3 rounded-2xl bg-[#FFF4D6] hover:bg-amber-200 text-slate-900 font-display font-bold text-2xl border-2 border-amber-300 border-b-4 active:translate-y-1 cursor-pointer"
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-[calc(100dvh-1rem)] flex flex-col justify-between gap-2 pb-2">
      <div className="space-y-2">
        {renderTopBar()}
        {renderClassBanner()}
      </div>
      <div className="flex-1 flex flex-col justify-center">
        {renderBoardAndQuestion()}
      </div>

      {/* FEEDBACK BANNER */}
      {phase === 'feedback' && feedbackState && (
        <div
          className={`rounded-3xl p-3.5 sm:p-4 border-4 shadow-xl text-center space-y-2 animate-pop-in ${
            feedbackState.isCorrect
              ? 'bg-emerald-50 border-emerald-400'
              : 'bg-rose-50 border-rose-400 animate-shake'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <Sparkles
              className={`w-5 h-5 ${
                feedbackState.isCorrect ? 'text-emerald-600' : 'text-rose-500'
              }`}
            />
            <h3
              className={`font-display font-bold text-lg sm:text-xl ${
                feedbackState.isCorrect ? 'text-emerald-900' : 'text-rose-900'
              }`}
            >
              {feedbackState.message}
            </h3>
          </div>
          {feedbackState.detail && (
            <p className="text-xs sm:text-sm font-extrabold text-slate-700">
              {feedbackState.detail}
            </p>
          )}
          <button
            type="button"
            onClick={handleNextStep}
            className="w-full sm:w-auto min-w-[200px] py-3 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-display font-bold text-base sm:text-lg border-b-4 border-indigo-800 active:translate-y-1 cursor-pointer inline-flex items-center justify-center gap-2 shadow-sm"
          >
            <span>
              {roundIndex + 1 >= totalRounds ||
              (playerMode === 'solo' && feedbackState.nextLives <= 0)
                ? 'Lihat Hasil Akhir'
                : 'Lanjut ›'}
            </span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
