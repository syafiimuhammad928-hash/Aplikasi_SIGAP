export const REFLECTION_CARDS = {
  objects: [
    'Lihat ruangan atau kelas selama 10 detik, tutup mata, lalu sebutkan 5 benda di sekitarmu!',
    'Coba cari 3 benda di sekitar yang berwarna sama dengan kartu favoritmu tadi!',
    'Benda apa yang tadi paling sulit diingat? Ceritakan ciri-cirinya (warna, bentuk, motif)!',
    'Ajak teman atau Ayah/Bunda bermain "Tebak Benda Hilang": taruh 4 benda di meja, tutup 1, lalu tebak yang hilang!',
    'Bayangkan buah atau makanan dari permainan tadi — mana yang rasanya manis dan mana yang bentuknya bulat?',
  ],
  hijaiyah: [
    'Coba sebutkan 3 huruf hijaiyah yang punya titik di bawah atau di atas!',
    'Apa bedanya huruf ب (Ba), ت (Ta), dan ث (Tsa)? Coba gambar titiknya di udara dengan jari!',
    'Huruf hijaiyah mana yang bentuknya paling mirip kembar, misalnya ج ح خ atau س ش? Yuk sebutkan bunyinya!',
    'Cari huruf hijaiyah pertama dalam namamu atau kata "Bismillah", lalu sebutkan bunyinya dengan lantang!',
    'Ayo bermain tebak huruf: tutup mata, lalu minta Ayah/Bunda atau Guru menulis 1 huruf di telapak tanganmu!',
  ],
  numbers: [
    'Coba cari angka 1 sampai 5 di benda sekitar ruangan (jam dinding, buku, atau kalender)!',
    'Tanpa menghitung satu-satu, coba tebak cepat berapa banyak jari yang ditunjukkan Ayah/Bunda atau Guru!',
    'Angka mana yang hampir tertukar bentuknya seperti 6 dan 9? Yuk ceritakan bedanya!',
    'Buat 1 soal penjumlahan seru pakai benda nyata di kelas (misalnya 3 pensil + 2 penghapus)!',
    'Sebutkan urutan mundur dari angka 10 ke 1 dengan suara lantang dan kompak!',
  ],
};

export function getRandomReflection(theme, excludeText = '') {
  const list = REFLECTION_CARDS[theme] || REFLECTION_CARDS.objects;
  const filtered = list.filter((item) => item !== excludeText);
  const pool = filtered.length > 0 ? filtered : list;
  return pool[Math.floor(Math.random() * pool.length)];
}
