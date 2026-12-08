import { normalizeAvatarId, DEFAULT_AVATAR_ID } from '../data/avatars';

const STORAGE_KEY = 'sigap_edugame_v1';

export const DEFAULT_STATE = {
  hasOnboarded: false,
  muted: false,
  playerMode: 'solo', // 'solo' | 'class'
  theme: 'objects', // 'objects' | 'hijaiyah' | 'numbers'
  level: 1, // 1 | 2 | 3
  roundsPerPlayer: 3,
  soloProfile: {
    name: 'Dzaki',
    age: 7,
    gender: 'boy', // 'boy' | 'girl'
    avatarId: DEFAULT_AVATAR_ID,
  },
  classSettings: {
    playerCount: 2,
    players: [
      { id: 'p1', name: 'Tim Merah', colorId: 'red', avatarId: 'boy-harimau' },
      { id: 'p2', name: 'Tim Biru', colorId: 'blue', avatarId: 'girl-pesut' },
      { id: 'p3', name: 'Tim Hijau', colorId: 'green', avatarId: 'boy-komodo' },
      { id: 'p4', name: 'Tim Kuning', colorId: 'yellow', avatarId: 'girl-beruang' },
    ],
  },
  stats: {
    totalPlayed: 0,
    totalCorrect: 0,
    totalStars: 0,
    bestScore: 0,
    modeStars: {},
    history: [],
  },
};

export function loadAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);

    const rawSolo = parsed.soloProfile || {};
    const inferredGender =
      rawSolo.gender === 'girl' || String(rawSolo.avatarId || '').startsWith('girl-')
        ? 'girl'
        : 'boy';

    const rawPlayers =
      Array.isArray(parsed.classSettings?.players) &&
      parsed.classSettings.players.length === 4
        ? parsed.classSettings.players
        : DEFAULT_STATE.classSettings.players;

    return {
      ...DEFAULT_STATE,
      ...parsed,
      soloProfile: {
        ...DEFAULT_STATE.soloProfile,
        ...rawSolo,
        gender: inferredGender,
        avatarId: normalizeAvatarId(rawSolo.avatarId, inferredGender),
      },
      classSettings: {
        ...DEFAULT_STATE.classSettings,
        ...(parsed.classSettings || {}),
        players: rawPlayers.map((p, idx) => ({
          ...DEFAULT_STATE.classSettings.players[idx],
          ...p,
          avatarId: normalizeAvatarId(p.avatarId),
        })),
      },
      stats: {
        ...DEFAULT_STATE.stats,
        ...(parsed.stats || {}),
        modeStars: {
          ...(parsed.stats?.modeStars || {}),
        },
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveAppState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}
