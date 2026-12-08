import React from 'react';

export const CARD_COLOR_PALETTE = [
  { id: 'red', name: 'Merah', bg: '#FFE4E6', border: '#FB7185', pill: '#E11D48', text: '#9F1239' },
  { id: 'blue', name: 'Biru', bg: '#E0F2FE', border: '#38BDF8', pill: '#0284C7', text: '#075985' },
  { id: 'green', name: 'Hijau', bg: '#DCFCE7', border: '#4ADE80', pill: '#16A34A', text: '#166534' },
  { id: 'yellow', name: 'Kuning', bg: '#FEF3C7', border: '#FBBF24', pill: '#D97706', text: '#92400E' },
  { id: 'purple', name: 'Ungu', bg: '#F3E8FF', border: '#C084FC', pill: '#9333EA', text: '#6B21A8' },
];

export const THEME_META = {
  objects: {
    id: 'objects',
    name: 'Benda Sehari-hari',
    shortName: 'Benda',
    emoji: '🍎',
    description: 'Ilustrasi warna-warni: buah, mainan, kendaraan & makanan',
    accentBg: 'bg-rose-50',
    accentBorder: 'border-rose-300',
    accentText: 'text-rose-700',
  },
  hijaiyah: {
    id: 'hijaiyah',
    name: 'Huruf Hijaiyah',
    shortName: 'Hijaiyah',
    emoji: 'ا ب ت',
    description: '29 huruf hijaiyah tegas & kelompok huruf mirip bertitik',
    accentBg: 'bg-emerald-50',
    accentBorder: 'border-emerald-300',
    accentText: 'text-emerald-700',
  },
  numbers: {
    id: 'numbers',
    name: 'Angka & Berhitung',
    shortName: 'Angka',
    emoji: '123',
    description: 'Angka 1–20, pola titik dadu (subitizing) & hitung cepat',
    accentBg: 'bg-sky-50',
    accentBorder: 'border-sky-300',
    accentText: 'text-sky-700',
  },
};

// ---------------- 1. OBJECTS THEME (15 SVG ITEMS) ----------------
function ObjectSvg({ id }) {
  switch (id) {
    case 'apel-merah':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M40 18 Q44 8 52 10 Q48 19 40 20 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <path d="M39 20 L39 11" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <path
            d="M40 23 C26 17 15 28 17 44 C19 59 29 68 37 66 C39 65.5 41 65.5 43 66 C51 68 61 59 63 44 C65 28 54 17 40 23 Z"
            fill="#EF4444"
            stroke="#B91C1C"
            strokeWidth="2.5"
          />
          <ellipse cx="29" cy="34" rx="4" ry="8" transform="rotate(-20 29 34)" fill="#FCA5A5" opacity="0.65" />
        </svg>
      );
    case 'topi-merah':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M18 52 C18 30 30 22 42 22 C56 22 62 34 62 52 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M38 22 C44 26 48 38 48 52" fill="none" stroke="#FCA5A5" strokeWidth="2" />
          <circle cx="42" cy="20" r="4" fill="#FBBF24" stroke="#991B1B" strokeWidth="2" />
          <path d="M14 52 L69 52 C74 52 75 58 66 59 L18 59 C11 59 11 52 14 52 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M42 52 L70 54 C72 57 68 59 60 59 L42 58 Z" fill="#B91C1C" />
        </svg>
      );
    case 'nanas-kuning':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M40 10 L33 25 L26 14 L32 28 L48 28 L54 14 L47 25 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="40" cy="48" rx="17" ry="21" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
          <path d="M27 37 L53 59 M25 49 L45 67 M35 29 L55 47" stroke="#D97706" strokeWidth="2" />
          <path d="M53 37 L27 59 M55 49 L35 67 M45 29 L25 47" stroke="#D97706" strokeWidth="2" />
        </svg>
      );
    case 'payung-ungu-polos':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M40 14 L40 60 C40 66 32 66 32 60" fill="none" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M13 43 C13 24 25 16 40 16 C55 16 67 24 67 43 Q58 38 49 43 Q40 38 31 43 Q22 38 13 43 Z" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="40" cy="14" r="3" fill="#5B21B6" />
        </svg>
      );
    case 'payung-ungu-bergaris':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M40 14 L40 60 C40 66 32 66 32 60" fill="none" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M13 43 C13 24 25 16 40 16 C55 16 67 24 67 43 Q58 38 49 43 Q40 38 31 43 Q22 38 13 43 Z" fill="#8B5CF6" stroke="#5B21B6" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M40 16 Q31 28 31 43 L49 43 Q49 28 40 16 Z" fill="#FDE047" stroke="#5B21B6" strokeWidth="2" />
          <path d="M40 16 Q21 26 22 40" fill="none" stroke="#FDE047" strokeWidth="3.5" />
          <path d="M40 16 Q59 26 58 40" fill="none" stroke="#FDE047" strokeWidth="3.5" />
          <circle cx="40" cy="14" r="3" fill="#5B21B6" />
        </svg>
      );
    case 'mobil-biru':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M18 42 L26 27 C28 24 31 23 35 23 L48 23 C52 23 55 25 57 29 L63 42 Z" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M27 40 L31 28 L41 28 L41 40 Z" fill="#E0F2FE" />
          <path d="M45 40 L45 28 L53 28 L58 40 Z" fill="#E0F2FE" />
          <rect x="11" y="41" width="58" height="16" rx="7" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2.5" />
          <circle cx="65" cy="47" r="3" fill="#FEF08A" />
          <circle cx="24" cy="58" r="7.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="24" cy="58" r="3" fill="#CBD5E1" />
          <circle cx="56" cy="58" r="7.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="56" cy="58" r="3" fill="#CBD5E1" />
        </svg>
      );
    case 'mobil-hijau':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M18 42 L26 27 C28 24 31 23 35 23 L48 23 C52 23 55 25 57 29 L63 42 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M27 40 L31 28 L41 28 L41 40 Z" fill="#DCFCE7" />
          <path d="M45 40 L45 28 L53 28 L58 40 Z" fill="#DCFCE7" />
          <rect x="11" y="41" width="58" height="16" rx="7" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <circle cx="65" cy="47" r="3" fill="#FEF08A" />
          <circle cx="24" cy="58" r="7.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="24" cy="58" r="3" fill="#CBD5E1" />
          <circle cx="56" cy="58" r="7.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="56" cy="58" r="3" fill="#CBD5E1" />
        </svg>
      );
    case 'balon-merah-bergaris':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M40 54 Q36 62 42 68 Q38 72 40 76" fill="none" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="36,54 44,54 40,49" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <ellipse cx="40" cy="31" rx="18" ry="21" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M23 26 Q40 22 57 26" fill="none" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M23 36 Q40 32 57 36" fill="none" stroke="#FDE047" strokeWidth="4" />
          <ellipse cx="40" cy="31" rx="18" ry="21" fill="none" stroke="#991B1B" strokeWidth="2.5" />
        </svg>
      );
    case 'balon-biru-polos':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M40 54 Q36 62 42 68 Q38 72 40 76" fill="none" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="36,54 44,54 40,49" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
          <ellipse cx="40" cy="31" rx="18" ry="21" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2.5" />
          <ellipse cx="32" cy="24" rx="4" ry="7" transform="rotate(-20 32 24)" fill="#BAE6FD" opacity="0.7" />
        </svg>
      );
    case 'cangkir-biru-polkadot':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M56 32 C66 32 67 48 56 48" fill="none" stroke="#1D4ED8" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M20 27 L58 27 L54 55 C53 60 47 63 39 63 C31 63 25 60 24 55 Z" fill="#38BDF8" stroke="#1D4ED8" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="39" cy="27" rx="19" ry="4.5" fill="#E0F2FE" stroke="#1D4ED8" strokeWidth="2" />
          <circle cx="30" cy="39" r="3" fill="#FFFFFF" />
          <circle cx="41" cy="44" r="3" fill="#FFFFFF" />
          <circle cx="49" cy="36" r="2.8" fill="#FFFFFF" />
          <circle cx="32" cy="53" r="2.8" fill="#FFFFFF" />
          <circle cx="46" cy="54" r="2.8" fill="#FFFFFF" />
        </svg>
      );
    case 'perahu-layar':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M12 63 Q26 59 40 63 Q54 67 68 63" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="40" y1="15" x2="40" y2="49" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="40,16 62,45 40,45" fill="#FBBF24" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="37,22 20,45 37,45" fill="#F43F5E" stroke="#9F1239" strokeWidth="2" strokeLinejoin="round" />
          <path d="M16 49 L64 49 L56 60 L24 60 Z" fill="#D97706" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'ikan-badut':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <polygon points="56,40 70,27 68,53" fill="#F97316" stroke="#9A3412" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="38" cy="40" rx="22" ry="15" fill="#F97316" stroke="#9A3412" strokeWidth="2.5" />
          <path d="M32 26 Q35 40 32 54" fill="none" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M46 28 Q49 40 46 52" fill="none" stroke="#FFFFFF" strokeWidth="5" />
          <ellipse cx="38" cy="40" rx="22" ry="15" fill="none" stroke="#9A3412" strokeWidth="2.5" />
          <circle cx="24" cy="36" r="3.8" fill="#FFFFFF" />
          <circle cx="23.5" cy="36" r="2" fill="#0F172A" />
          <path d="M18 44 Q22 47 26 44" fill="none" stroke="#9A3412" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'ceri':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M42 18 Q28 30 27 46" fill="none" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M42 18 Q52 30 53 48" fill="none" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M42 18 Q56 12 60 22 Q48 25 42 18 Z" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <circle cx="26" cy="52" r="12" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
          <circle cx="53" cy="54" r="12" fill="#E11D48" stroke="#881337" strokeWidth="2.5" />
          <circle cx="22" cy="48" r="3" fill="#FDA4AF" />
          <circle cx="49" cy="50" r="3" fill="#FDA4AF" />
        </svg>
      );
    case 'cupcake':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M22 45 L58 45 L52 66 L28 66 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="33" y1="45" x2="35" y2="66" stroke="#B45309" strokeWidth="2" />
          <line x1="47" y1="45" x2="45" y2="66" stroke="#B45309" strokeWidth="2" />
          <path
            d="M19 45 C16 34 25 27 32 29 C34 21 46 21 48 29 C55 27 64 34 61 45 Z"
            fill="#F472B6"
            stroke="#BE185D"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="19" r="5" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <circle cx="31" cy="36" r="2" fill="#FEF08A" />
          <circle cx="48" cy="36" r="2" fill="#38BDF8" />
          <circle cx="40" cy="31" r="2" fill="#FFFFFF" />
        </svg>
      );
    case 'burger':
      return (
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <path d="M17 37 C17 21 63 21 63 37 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="30" cy="29" r="1.5" fill="#FEF3C7" />
          <circle cx="41" cy="26" r="1.5" fill="#FEF3C7" />
          <circle cx="50" cy="30" r="1.5" fill="#FEF3C7" />
          <path d="M15 41 Q23 37 31 41 Q40 45 49 41 Q57 37 65 41" fill="none" stroke="#22C55E" strokeWidth="5" strokeLinecap="round" />
          <rect x="16" y="44" width="48" height="8" rx="4" fill="#78350F" stroke="#451A03" strokeWidth="2" />
          <polygon points="26,44 40,51 52,44" fill="#FACC15" />
          <path d="M18 53 L62 53 L60 61 C59 63 56 64 40 64 C24 64 21 63 20 61 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
        </svg>
      );
    default:
      return null;
  }
}

export const OBJECT_ITEMS = [
  { id: 'apel-merah', label: 'Apel Merah', colorTag: 'red', similar: ['ceri', 'topi-merah'] },
  { id: 'topi-merah', label: 'Topi Merah', colorTag: 'red', similar: ['apel-merah', 'balon-merah-bergaris'] },
  { id: 'nanas-kuning', label: 'Nanas Kuning', colorTag: 'yellow', similar: ['burger', 'cupcake'] },
  { id: 'payung-ungu-polos', label: 'Payung Ungu Polos', colorTag: 'purple', similar: ['payung-ungu-bergaris'] },
  { id: 'payung-ungu-bergaris', label: 'Payung Ungu Garis', colorTag: 'purple', similar: ['payung-ungu-polos'] },
  { id: 'mobil-biru', label: 'Mobil Biru', colorTag: 'blue', similar: ['mobil-hijau'] },
  { id: 'mobil-hijau', label: 'Mobil Hijau', colorTag: 'green', similar: ['mobil-biru'] },
  { id: 'balon-merah-bergaris', label: 'Balon Merah Garis', colorTag: 'red', similar: ['balon-biru-polos'] },
  { id: 'balon-biru-polos', label: 'Balon Biru Polos', colorTag: 'blue', similar: ['balon-merah-bergaris', 'cangkir-biru-polkadot'] },
  { id: 'cangkir-biru-polkadot', label: 'Cangkir Polkadot', colorTag: 'blue', similar: ['balon-biru-polos'] },
  { id: 'perahu-layar', label: 'Perahu Layar', colorTag: 'yellow', similar: ['ikan-badut'] },
  { id: 'ikan-badut', label: 'Ikan Badut', colorTag: 'yellow', similar: ['perahu-layar'] },
  { id: 'ceri', label: 'Buah Ceri', colorTag: 'red', similar: ['apel-merah'] },
  { id: 'cupcake', label: 'Cupcake Pink', colorTag: 'purple', similar: ['burger', 'nanas-kuning'] },
  { id: 'burger', label: 'Burger Lezat', colorTag: 'yellow', similar: ['cupcake', 'nanas-kuning'] },
];

// ---------------- 2. HIJAIYAH THEME (29 LETTERS) ----------------
export const HIJAIYAH_SIMILAR_GROUPS = [
  ['ب', 'ت', 'ث'],
  ['ج', 'ح', 'خ'],
  ['د', 'ذ'],
  ['ر', 'ز'],
  ['س', 'ش'],
  ['ص', 'ض'],
  ['ط', 'ظ'],
  ['ع', 'غ'],
  ['ف', 'ق'],
];

const HIJAIYAH_RAW = [
  { char: 'ا', latin: 'Alif' },
  { char: 'ب', latin: 'Ba' },
  { char: 'ت', latin: 'Ta' },
  { char: 'ث', latin: 'Tsa' },
  { char: 'ج', latin: 'Jim' },
  { char: 'ح', latin: 'Ha' },
  { char: 'خ', latin: 'Kho' },
  { char: 'د', latin: 'Dal' },
  { char: 'ذ', latin: 'Dzal' },
  { char: 'ر', latin: 'Ro' },
  { char: 'ز', latin: 'Zai' },
  { char: 'س', latin: 'Sin' },
  { char: 'ش', latin: 'Syin' },
  { char: 'ص', latin: 'Shod' },
  { char: 'ض', latin: 'Dhod' },
  { char: 'ط', latin: 'Tho' },
  { char: 'ظ', latin: 'Zho' },
  { char: 'ع', latin: '‘Ain' },
  { char: 'غ', latin: 'Ghoin' },
  { char: 'ف', latin: 'Fa' },
  { char: 'ق', latin: 'Qof' },
  { char: 'ك', latin: 'Kaf' },
  { char: 'ل', latin: 'Lam' },
  { char: 'م', latin: 'Mim' },
  { char: 'ن', latin: 'Nun' },
  { char: 'و', latin: 'Wawu' },
  { char: 'ه', latin: 'Ha’' },
  { char: 'ء', latin: 'Hamzah' },
  { char: 'ي', latin: 'Ya' },
];

export const HIJAIYAH_ITEMS = HIJAIYAH_RAW.map((item, idx) => {
  const group = HIJAIYAH_SIMILAR_GROUPS.find((g) => g.includes(item.char)) || [];
  const similar = group.filter((c) => c !== item.char).map((c) => `hij-${c}`);
  return {
    id: `hij-${item.char}`,
    char: item.char,
    label: item.latin,
    order: idx,
    colorTag: CARD_COLOR_PALETTE[idx % CARD_COLOR_PALETTE.length].id,
    similar,
  };
});

// ---------------- 3. NUMBERS & COUNTING THEME ----------------
const DICE_DOTS_MAP = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
  7: [[26, 22], [74, 22], [26, 50], [50, 50], [74, 50], [26, 78], [74, 78]],
  8: [[26, 20], [74, 20], [26, 40], [74, 40], [26, 60], [74, 60], [26, 80], [74, 80]],
  9: [
    [24, 22], [50, 22], [76, 22],
    [24, 50], [50, 50], [76, 50],
    [24, 78], [50, 78], [76, 78],
  ],
};

function DiceDotsSvg({ value }) {
  const dots = DICE_DOTS_MAP[value] || DICE_DOTS_MAP[1];
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <rect
        x="8"
        y="8"
        width="84"
        height="84"
        rx="18"
        fill="#FFFFFF"
        stroke="#0284C7"
        strokeWidth="5"
      />
      {dots.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={value >= 7 ? 7.5 : 9} fill="#0F172A" />
      ))}
    </svg>
  );
}

const NUMBER_DIGITS = Array.from({ length: 20 }, (_, i) => {
  const n = i + 1;
  const similar = [];
  if (n === 6) similar.push('num-9');
  if (n === 9) similar.push('num-6');
  if (n === 12) similar.push('num-20');
  if (n === 2) similar.push('num-5');
  if (n === 5) similar.push('num-2');
  return {
    id: `num-${n}`,
    kind: 'digit',
    value: n,
    display: String(n),
    label: `Angka ${n}`,
    maxLevel: n <= 10 ? 1 : 2,
    order: n,
    colorTag: CARD_COLOR_PALETTE[i % CARD_COLOR_PALETTE.length].id,
    similar,
  };
});

const SUBITIZING_CARDS = Array.from({ length: 9 }, (_, i) => {
  const n = i + 1;
  return {
    id: `dice-${n}`,
    kind: 'dice',
    value: n,
    display: `${n} Titik`,
    label: `Dadu ${n}`,
    maxLevel: n <= 6 ? 1 : 2,
    order: n,
    colorTag: CARD_COLOR_PALETTE[(i + 1) % CARD_COLOR_PALETTE.length].id,
    similar: n < 9 ? [`dice-${n + 1}`] : ['dice-8'],
  };
});

const ARITHMETIC_RAW = [
  { expr: '1+1', ans: 2 },
  { expr: '2+1', ans: 3 },
  { expr: '2+2', ans: 4 },
  { expr: '3+1', ans: 4 },
  { expr: '5-2', ans: 3 },
  { expr: '3+2', ans: 5 },
  { expr: '4+2', ans: 6 },
  { expr: '7-1', ans: 6 },
  { expr: '5+2', ans: 7 },
  { expr: '8-3', ans: 5 },
  { expr: '4+4', ans: 8 },
  { expr: '9-2', ans: 7 },
  { expr: '6+3', ans: 9 },
  { expr: '10-4', ans: 6 },
];

const ARITHMETIC_CARDS = ARITHMETIC_RAW.map((op, i) => ({
  id: `op-${op.expr}`,
  kind: 'op',
  value: op.ans,
  display: op.expr,
  label: `${op.expr}`,
  maxLevel: i < 6 ? 2 : 3,
  order: 100 + i,
  colorTag: CARD_COLOR_PALETTE[(i + 2) % CARD_COLOR_PALETTE.length].id,
  similar: ARITHMETIC_RAW.filter((o) => o.expr !== op.expr && Math.abs(o.ans - op.ans) <= 1)
    .slice(0, 2)
    .map((o) => `op-${o.expr}`),
}));

export const NUMBER_ITEMS = [...NUMBER_DIGITS, ...SUBITIZING_CARDS, ...ARITHMETIC_CARDS];

// ---------------- POOL BUILDER PER THEME & LEVEL ----------------
export function getThemePool(theme, level = 1) {
  if (theme === 'objects') {
    return OBJECT_ITEMS;
  }
  if (theme === 'hijaiyah') {
    if (level === 1) {
      // Easier distinct subset + core letters first, or all 29 with latin labels
      return HIJAIYAH_ITEMS;
    }
    return HIJAIYAH_ITEMS;
  }
  if (theme === 'numbers') {
    if (level === 1) {
      // Numbers 1-10 + dice 1-6
      return NUMBER_ITEMS.filter(
        (item) => (item.kind === 'digit' && item.value <= 10) || (item.kind === 'dice' && item.value <= 6)
      );
    }
    if (level === 2) {
      // Numbers 1-20 + dice 1-9 + simple ops
      return NUMBER_ITEMS.filter((item) => item.kind !== 'op' || item.maxLevel <= 2);
    }
    return NUMBER_ITEMS;
  }
  return OBJECT_ITEMS;
}

export function getColorMeta(colorId) {
  return CARD_COLOR_PALETTE.find((c) => c.id === colorId) || CARD_COLOR_PALETTE[0];
}

// ---------------- CARD VISUAL RENDERER ----------------
export function CardVisual({
  theme,
  item,
  level = 1,
  compact = false,
  showLabelOverride = null,
  hideObjectLabel = false,
}) {
  if (!item) return null;

  if (theme === 'objects') {
    const showText = !compact && !hideObjectLabel;
    return (
      <div className="flex flex-col items-center justify-center w-full h-full gap-0.5">
        <div
          className={
            hideObjectLabel
              ? 'w-[78%] h-[78%] flex items-center justify-center'
              : compact
              ? 'w-10 h-10 sm:w-12 sm:h-12'
              : 'w-12 h-12 sm:w-16 sm:h-16'
          }
        >
          <ObjectSvg id={item.id} />
        </div>
        {showText && (
          <span className="text-[10px] sm:text-xs font-extrabold text-slate-700 leading-tight text-center line-clamp-1 px-1">
            {item.label}
          </span>
        )}
      </div>
    );
  }

  if (theme === 'hijaiyah') {
    // Level 1 shows latin label; Level 2 & 3 hide latin label for pure shape recognition
    const showLatin =
      showLabelOverride !== null ? showLabelOverride : level === 1;
    return (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <span
          dir="rtl"
          className={`font-arabic font-bold text-slate-900 leading-none select-none ${
            compact
              ? 'text-3xl sm:text-4xl'
              : showLatin
              ? 'text-4xl sm:text-5xl'
              : 'text-5xl sm:text-6xl'
          }`}
        >
          {item.char}
        </span>
        {showLatin && (
          <span className="mt-1 px-2 py-0.5 rounded-full bg-white/80 text-[10px] sm:text-xs font-extrabold text-slate-700 tracking-wide">
            {item.label}
          </span>
        )}
      </div>
    );
  }

  // Numbers theme
  if (item.kind === 'dice') {
    return (
      <div className="flex flex-col items-center justify-center w-full h-full gap-0.5">
        <div className={compact ? 'w-10 h-10 sm:w-12 sm:h-12' : 'w-12 h-12 sm:w-14 sm:h-14'}>
          <DiceDotsSvg value={item.value} />
        </div>
      </div>
    );
  }

  if (item.kind === 'op') {
    return (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <span
          className={`font-display font-bold text-indigo-900 tracking-tight ${
            compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
          }`}
        >
          {item.display}
        </span>
        <span className="text-[10px] font-bold text-indigo-500 mt-0.5">Hitung</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center w-full h-full">
      <span
        className={`font-display font-bold text-slate-900 leading-none ${
          compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl'
        }`}
      >
        {item.display}
      </span>
    </div>
  );
}
