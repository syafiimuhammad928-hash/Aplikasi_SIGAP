// Voice Over (VO) player for SIGAP local recordings in public/audio/
// Safely skips missing files so development/partial recordings never throw errors.

export const VO_CLIPS = {
  // Pembuka, Giliran & Selesai
  welcome: { src: '/audio/vo-welcome.mp3', text: 'Hai! Kenalan dulu, yuk!' },
  'next-turn': {
    src: '/audio/vo-next-turn.mp3',
    text: 'Waktunya bergantian! Jangan mengintip ya!',
  },
  finish: {
    src: '/audio/vo-finish.mp3',
    text: 'Wah, luar biasa! Permainan selesai!',
  },

  // Fase 1: Observasi (8 mode)
  'obs-count': {
    src: '/audio/vo-obs-count.mp3',
    text: 'Perhatikan kartu-kartu ini dan hitung jumlahnya ya!',
  },
  'obs-which-appeared': {
    src: '/audio/vo-obs-which.mp3',
    text: 'Ingat baik-baik kartu apa saja yang muncul!',
  },
  'obs-twin-diff': {
    src: '/audio/vo-obs-twin.mp3',
    text: 'Amati dengan teliti, mana yang kembar dan mana yang beda!',
  },
  'obs-flash-order': {
    src: '/audio/vo-obs-flash.mp3',
    text: 'Perhatikan kotak yang menyala berurutan ya!',
  },
  'obs-yes-no': {
    src: '/audio/vo-obs-yesno.mp3',
    text: 'Rekam semua kartu di matamu sebelum tertutup!',
  },
  'obs-sequence-sort': {
    src: '/audio/vo-obs-sequence.mp3',
    text: 'Ingat urutan kartunya dari awal sampai akhir!',
  },
  'obs-color-card': {
    src: '/audio/vo-obs-color.mp3',
    text: 'Perhatikan warna kartu dan gambarnya ya!',
  },
  'obs-double-pair': {
    src: '/audio/vo-obs-double.mp3',
    text: 'Hafalkan setiap kartu dan nomor pasangannya!',
  },

  // Fase 2: Pertanyaan
  'q-count': {
    src: '/audio/vo-q-count.mp3',
    text: 'Berapakah jumlah kartu ini yang tadi muncul?',
  },
  'q-which-appeared': {
    src: '/audio/vo-q-which.mp3',
    text: 'Ketuk semua kartu yang tadi muncul, lalu tekan Yakin!',
  },
  'q-twin': {
    src: '/audio/vo-q-twin.mp3',
    text: 'Kartu mana yang tadi muncul kembar?',
  },
  'q-unique': {
    src: '/audio/vo-q-unique.mp3',
    text: 'Kartu mana yang sendirian tanpa kembaran?',
  },
  'q-flash-order': {
    src: '/audio/vo-q-flash.mp3',
    text: 'Ketuk kotaknya sesuai urutan nyalanya tadi!',
  },
  'q-yes-no': {
    src: '/audio/vo-q-yesno.mp3',
    text: 'Apakah kartu ini tadi ada di papan?',
  },
  'q-sequence-sort': {
    src: '/audio/vo-q-sequence.mp3',
    text: 'Susun kartunya dari urutan pertama sampai terakhir!',
  },
  'q-color1': {
    src: '/audio/vo-q-color1.mp3',
    text: 'Warna kartu apa yang paling banyak muncul?',
  },
  'q-color2': {
    src: '/audio/vo-q-color2.mp3',
    text: 'Sekarang pilih kartu yang memakai warna itu!',
  },
  'q-double-pair': {
    src: '/audio/vo-q-double.mp3',
    text: 'Kartu ini tadi berpasangan dengan nomor berapa?',
  },

  // Feedback Jawaban
  'correct-1': {
    src: '/audio/vo-correct-1.mp3',
    text: 'Hebat! Jawabanmu benar!',
  },
  'correct-2': {
    src: '/audio/vo-correct-2.mp3',
    text: 'Pintar! Fokusmu tajam sekali!',
  },
  wrong: {
    src: '/audio/vo-wrong.mp3',
    text: 'Hampir tepat! Yuk coba lebih fokus lagi!',
  },
};

class VoiceEngine {
  constructor() {
    this.muted = false;
    this.currentAudio = null;
    this.missingUrls = new Set();
    this.pendingTimer = null;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this.stop();
    }
  }

  stop() {
    if (this.pendingTimer) {
      clearTimeout(this.pendingTimer);
      this.pendingTimer = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // ignore audio stop errors
      }
      this.currentAudio = null;
    }
  }

  play(key, delayMs = 0) {
    if (this.muted || typeof window === 'undefined' || typeof Audio === 'undefined') {
      return;
    }
    const clip = VO_CLIPS[key];
    if (!clip || this.missingUrls.has(clip.src)) return;

    this.stop();

    const startPlayback = () => {
      if (this.muted) return;
      try {
        const audio = new Audio(clip.src);
        audio.volume = 0.95;
        audio.addEventListener(
          'error',
          () => {
            this.missingUrls.add(clip.src);
            if (this.currentAudio === audio) {
              this.currentAudio = null;
            }
          },
          { once: true }
        );
        audio.addEventListener(
          'ended',
          () => {
            if (this.currentAudio === audio) {
              this.currentAudio = null;
            }
          },
          { once: true }
        );
        this.currentAudio = audio;
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Silently ignore autoplay restriction or missing file
            if (this.currentAudio === audio) {
              this.currentAudio = null;
            }
          });
        }
      } catch {
        // ignore browser audio errors
      }
    };

    if (delayMs > 0) {
      this.pendingTimer = setTimeout(() => {
        this.pendingTimer = null;
        startPlayback();
      }, delayMs);
    } else {
      startPlayback();
    }
  }
}

export const voice = new VoiceEngine();
