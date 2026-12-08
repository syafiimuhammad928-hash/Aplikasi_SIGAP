const SATWA_LIST = [
  {
    slug: 'pesut',
    name: 'Pesut Etam',
    bgColor: '#E0F2FE',
    fallbackEmoji: '🐬',
  },
  {
    slug: 'beruang',
    name: 'Bobi Beruang Madu',
    bgColor: '#FEF3C7',
    fallbackEmoji: '🐻',
  },
  {
    slug: 'enggang',
    name: 'Riko Enggang',
    bgColor: '#FFEDD5',
    fallbackEmoji: '🦜',
  },
  {
    slug: 'harimau',
    name: 'Tora Harimau',
    bgColor: '#FCE7F3',
    fallbackEmoji: '🐯',
  },
  {
    slug: 'komodo',
    name: 'Kiko Komodo',
    bgColor: '#DCFCE7',
    fallbackEmoji: '🦎',
  },
  {
    slug: 'cenderawasih',
    name: 'Caca Cenderawasih',
    bgColor: '#F3E8FF',
    fallbackEmoji: '🦚',
  },
];

export const AVATARS = [
  ...SATWA_LIST.map((s) => ({
    id: `boy-${s.slug}`,
    slug: s.slug,
    gender: 'boy',
    name: s.name,
    image: `/avatars/boy-${s.slug}.png`,
    bgColor: s.bgColor,
    fallbackEmoji: s.fallbackEmoji,
  })),
  ...SATWA_LIST.map((s) => ({
    id: `girl-${s.slug}`,
    slug: s.slug,
    gender: 'girl',
    name: s.name,
    image: `/avatars/girl-${s.slug}.png`,
    bgColor: s.bgColor,
    fallbackEmoji: s.fallbackEmoji,
  })),
];

export const DEFAULT_AVATAR_ID = 'boy-pesut';

export function getAvatarsByGender(gender = 'boy') {
  const target = gender === 'girl' ? 'girl' : 'boy';
  return AVATARS.filter((a) => a.gender === target);
}

export function switchAvatarGender(avatarId, nextGender) {
  const targetGender = nextGender === 'girl' ? 'girl' : 'boy';
  const current = AVATARS.find((a) => a.id === avatarId);
  const slug = current ? current.slug : 'pesut';
  return `${targetGender}-${slug}`;
}

export function normalizeAvatarId(id, preferredGender = 'boy') {
  if (AVATARS.some((a) => a.id === id)) return id;
  const g = preferredGender === 'girl' ? 'girl' : 'boy';
  const matchedSatwa = SATWA_LIST.find((s) => s.slug === id);
  if (matchedSatwa) return `${g}-${matchedSatwa.slug}`;
  return `${g}-pesut`;
}

export function getAvatarMeta(id) {
  return AVATARS.find((a) => a.id === id) || AVATARS[0];
}

export const TEAM_COLORS = {
  red: {
    id: 'red',
    label: 'Tim Merah',
    dot: '🔴',
    bannerBg: 'bg-rose-500',
    bannerBorder: 'border-rose-700',
    softBg: 'bg-rose-50',
    softBorder: 'border-rose-300',
    text: 'text-rose-700',
  },
  blue: {
    id: 'blue',
    label: 'Tim Biru',
    dot: '🔵',
    bannerBg: 'bg-sky-500',
    bannerBorder: 'border-sky-700',
    softBg: 'bg-sky-50',
    softBorder: 'border-sky-300',
    text: 'text-sky-700',
  },
  green: {
    id: 'green',
    label: 'Tim Hijau',
    dot: '🟢',
    bannerBg: 'bg-emerald-500',
    bannerBorder: 'border-emerald-700',
    softBg: 'bg-emerald-50',
    softBorder: 'border-emerald-300',
    text: 'text-emerald-700',
  },
  yellow: {
    id: 'yellow',
    label: 'Tim Kuning',
    dot: '🟡',
    bannerBg: 'bg-amber-400',
    bannerBorder: 'border-amber-600',
    softBg: 'bg-amber-50',
    softBorder: 'border-amber-300',
    text: 'text-amber-800',
  },
};
