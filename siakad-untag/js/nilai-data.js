/* =========================================================
   NILAI (KHS) - data contoh dan perhitungan IPS / IPK
   IPK dan SKS lulus di Beranda dan Akun dihitung dari sini,
   jadi angkanya selalu sama di semua halaman.
   Skala nilai adalah CONTOH (sesuaikan dengan pedoman akademik).
   ========================================================= */
const SKALA_NILAI = [
  { huruf: "A",  min: 85, mutu: 4.0 },
  { huruf: "AB", min: 80, mutu: 3.5 },
  { huruf: "B",  min: 70, mutu: 3.0 },
  { huruf: "BC", min: 65, mutu: 2.5 },
  { huruf: "C",  min: 55, mutu: 2.0 },
  { huruf: "D",  min: 40, mutu: 1.0 },
  { huruf: "E",  min: 0,  mutu: 0.0 },
];

/* Nilai per semester: [kode, nama, sks, nilai angka] */
const KHS = [
  {
    id: "2024-1", nama: "Ganjil 2024/2025", ke: 1,
    mk: [
      ["UN101", "Pendidikan Pancasila", 2, 88], ["UN102", "Bahasa Indonesia", 2, 90],
      ["IF101", "Pengantar Teknologi Informasi", 3, 86], ["IF102", "Matematika Diskrit", 3, 78],
      ["IF103", "Kalkulus", 3, 81], ["IF104", "Logika Informatika", 3, 87], ["IF105", "Fisika Dasar", 3, 84],
    ],
  },
  {
    id: "2024-2", nama: "Genap 2024/2025", ke: 2,
    mk: [
      ["UN201", "Pendidikan Kewarganegaraan", 2, 89], ["IF201", "Algoritma dan Pemrograman", 4, 92],
      ["IF202", "Aljabar Linear", 3, 76], ["IF203", "Sistem Digital", 3, 85],
      ["IF204", "Organisasi Komputer", 3, 88], ["IF205", "Bahasa Inggris", 2, 91], ["IF206", "Statistika Dasar", 3, 83],
    ],
  },
  {
    id: "2025-1", nama: "Ganjil 2025/2026", ke: 3,
    mk: [
      ["IF301", "Pemrograman Berorientasi Objek", 4, 90], ["IF302", "Struktur Data", 4, 86],
      ["IF303", "Sistem Basis Data", 3, 89], ["IF304", "Sistem Operasi", 3, 79],
      ["IF305", "Interaksi Manusia dan Komputer", 3, 93], ["UN301", "Agama", 2, 88],
    ],
  },
  {
    id: "2025-2", nama: "Genap 2025/2026", ke: 4,
    mk: [
      ["IF401", "Pemrograman Web", 4, 94], ["IF402", "Analisis dan Desain Sistem", 3, 87],
      ["IF403", "Teori Bahasa dan Automata", 3, 72], ["IF404", "Desain Antarmuka Pengguna", 3, 91],
      ["IF406", "Manajemen Proyek TI", 3, 85], ["UN401", "Kewarganegaraan Digital", 2, 86], ["IF407", "Komputer dan Masyarakat", 2, 74],
    ],
  },
  // Semester berjalan: nilai belum keluar (keadaan kosong di halaman KHS)
  { id: "2026-1", nama: "Ganjil 2026/2027", ke: 5, mk: [] },
];

const Nilai = {
  huruf(angka) { return SKALA_NILAI.find((s) => angka >= s.min); },
  semester(id) { return KHS.find((s) => s.id === id); },
  terakhirAdaNilai() { return [...KHS].reverse().find((s) => s.mk.length); },

  /* Rekap satu semester: daftar mata kuliah + IPS */
  rekapSemester(sem) {
    const mk = sem.mk.map(([kode, nama, sks, angka]) => {
      const n = this.huruf(angka);
      return { kode, nama, sks, angka, huruf: n.huruf, mutu: n.mutu, bobot: n.mutu * sks };
    });
    const sks = mk.reduce((s, x) => s + x.sks, 0);
    const bobot = mk.reduce((s, x) => s + x.bobot, 0);
    return { mk, sks, bobot, ips: sks ? bobot / sks : 0 };
  },

  /* IPK sampai dengan semester tertentu (bawaan: semua semester) */
  kumulatif(sampaiKe = 99) {
    const list = KHS.filter((s) => s.ke <= sampaiKe && s.mk.length).map((s) => this.rekapSemester(s));
    const sks = list.reduce((s, r) => s + r.sks, 0);
    const bobot = list.reduce((s, r) => s + r.bobot, 0);
    return { sks, ipk: sks ? bobot / sks : 0 };
  },
};

// Satu sumber angka IPK dan SKS lulus untuk Beranda dan Akun
(() => {
  const k = Nilai.kumulatif();
  MAHASISWA.ipk = Math.round(k.ipk * 100) / 100;
  MAHASISWA.sksTotal = k.sks;
})();

const WARNA_HURUF = { A: "success", AB: "success", B: "info", BC: "warning", C: "warning", D: "danger", E: "danger" };
