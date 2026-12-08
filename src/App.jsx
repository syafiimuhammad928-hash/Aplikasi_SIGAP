import React, { useState, useEffect } from 'react';
import { loadAppState, saveAppState, DEFAULT_STATE } from './utils/storage';
import { sound } from './utils/sound';
import { voice } from './utils/voice';
import { bgm } from './utils/bgm';
import { GAME_MODES } from './data/modes';
import { TopBar } from './components/TopBar';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeScreen } from './components/HomeScreen';
import { GameScreen } from './components/GameScreen';
import { ResultScreen } from './components/ResultScreen';
import { HistoryModal } from './components/HistoryModal';

export default function App() {
  const [appState, setAppState] = useState(() => loadAppState());
  const [screen, setScreen] = useState(() =>
    loadAppState().hasOnboarded ? 'home' : 'onboarding'
  );
  const [activeModeId, setActiveModeId] = useState('count');
  const [sessionKey, setSessionKey] = useState(0);
  const [lastResult, setLastResult] = useState(null);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    sound.setMuted(appState.muted);
    voice.setMuted(appState.muted);
    bgm.setMuted(appState.muted);
    saveAppState(appState);
  }, [appState]);

  useEffect(() => {
    bgm.setActive(screen === 'home');
  }, [screen]);

  const handleUpdateState = (patch) => {
    setAppState((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleMute = () => {
    setAppState((prev) => {
      const nextMuted = !prev.muted;
      sound.setMuted(nextMuted);
      voice.setMuted(nextMuted);
      bgm.setMuted(nextMuted);
      if (!nextMuted) sound.playClick();
      return { ...prev, muted: nextMuted };
    });
  };

  const handleCompleteOnboarding = () => {
    setAppState((prev) => ({ ...prev, hasOnboarded: true }));
    setScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetStats = () => {
    setAppState((prev) => ({
      ...prev,
      stats: { ...DEFAULT_STATE.stats, modeStars: {}, history: [] },
    }));
  };

  const handleStartMode = (modeId) => {
    setActiveModeId(modeId);
    setSessionKey((k) => k + 1);
    setScreen('game');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishSession = (result) => {
    setLastResult(result);

    const topScore = Math.max(...result.players.map((p) => p.score), 0);
    const totalCorrectThisSession = result.players.reduce(
      (sum, p) => sum + p.correctCount,
      0
    );
    const starsEarned = result.players.reduce((sum, p) => {
      const ratio = p.turnsPlayed > 0 ? p.correctCount / p.turnsPlayed : 0;
      return sum + (ratio >= 0.8 ? 3 : ratio >= 0.4 ? 2 : 1);
    }, 0);

    const bestModeStarThisSession = Math.max(
      ...result.players.map((p) => {
        const ratio = p.turnsPlayed > 0 ? p.correctCount / p.turnsPlayed : 0;
        return ratio >= 0.8 ? 3 : ratio >= 0.4 ? 2 : 1;
      }),
      0
    );

    setAppState((prev) => ({
      ...prev,
      stats: {
        totalPlayed: prev.stats.totalPlayed + 1,
        totalCorrect: prev.stats.totalCorrect + totalCorrectThisSession,
        totalStars: prev.stats.totalStars + starsEarned,
        bestScore: Math.max(prev.stats.bestScore, topScore),
        modeStars: {
          ...(prev.stats.modeStars || {}),
          [result.modeId]: Math.max(
            prev.stats.modeStars?.[result.modeId] || 0,
            bestModeStarThisSession
          ),
        },
        history: [
          {
            date: new Date().toISOString(),
            modeId: result.modeId,
            theme: result.theme,
            level: result.level,
            playerMode: result.playerMode,
            topScore,
          },
          ...(prev.stats.history || []).slice(0, 14),
        ],
      },
    }));

    setScreen('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayAgain = () => {
    setSessionKey((k) => k + 1);
    setScreen('game');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackHome = () => {
    setScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeModeMeta = GAME_MODES.find((m) => m.id === activeModeId);
  const isSkyScreen = screen === 'home' || screen === 'onboarding';
  const pageBg = isSkyScreen ? undefined : activeModeMeta?.pageBg || '#FFF3D6';

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isSkyScreen ? 'bg-sky-bubbles' : ''
      }`}
      style={pageBg ? { backgroundColor: pageBg } : undefined}
    >
      <div
        className={`w-full mx-auto px-3.5 sm:px-4 relative z-10 ${
          screen === 'home'
            ? 'max-w-lg md:max-w-3xl py-3 sm:py-4'
            : screen === 'onboarding' || screen === 'game'
            ? 'max-w-lg md:max-w-2xl py-2'
            : 'max-w-lg md:max-w-2xl py-3 sm:py-5'
        }`}
      >
        {screen === 'onboarding' && (
          <>
            <TopBar
              mode="onboarding"
              muted={appState.muted}
              onToggleMute={handleToggleMute}
            />
            <main className="mt-1">
              <OnboardingScreen
                appState={appState}
                onUpdateState={handleUpdateState}
                onComplete={handleCompleteOnboarding}
              />
            </main>
          </>
        )}

        {screen === 'home' && (
          <>
            <TopBar
              mode="home"
              muted={appState.muted}
              onToggleMute={handleToggleMute}
              appState={appState}
              onOpenProfile={() => setScreen('onboarding')}
              onOpenHistory={() => setShowHistory(true)}
            />
            <main className="mt-1">
              <HomeScreen
                appState={appState}
                onUpdateState={handleUpdateState}
                onStartMode={handleStartMode}
                onOpenProfile={() => setScreen('onboarding')}
                onOpenHistory={() => setShowHistory(true)}
              />
            </main>
          </>
        )}

        {screen === 'game' && (
          <main>
            <GameScreen
              key={`${activeModeId}-${sessionKey}`}
              appState={appState}
              modeId={activeModeId}
              onFinishSession={handleFinishSession}
              onBack={handleBackHome}
              onToggleMute={handleToggleMute}
            />
          </main>
        )}

        {screen === 'result' && lastResult && (
          <>
            <TopBar
              mode="result"
              muted={appState.muted}
              onToggleMute={handleToggleMute}
              onBack={handleBackHome}
              centerSlot={
                <span className="font-display font-bold text-lg text-slate-900">
                  Hasil Permainan
                </span>
              }
            />
            <main className="mt-2">
              <ResultScreen
                result={lastResult}
                onPlayAgain={handlePlayAgain}
                onBackHome={handleBackHome}
              />
            </main>
          </>
        )}
      </div>

      {showHistory && (
        <HistoryModal
          stats={appState.stats}
          onClose={() => setShowHistory(false)}
          onResetStats={handleResetStats}
        />
      )}
    </div>
  );
}
