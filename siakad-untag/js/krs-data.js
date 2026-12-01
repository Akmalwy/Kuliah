/* =========================================================
   DATA CONTOH KRS - Semester Genap 2026/2027
   Semua angka (batas SKS, kuota, jadwal) adalah CONTOH,
   sesuai arahan ETS: "Angka seperti batas SKS cukup berupa contoh".
   ========================================================= */

const KRS_INFO = {
  semester: "Genap 2026/2027",
  periode: "1 - 19 Desember 2026",
  tutup: "19 Des 2026",
  batasSks: 24,          // contoh: IPK >= 3,00 boleh mengambil maksimal 24 SKS
  dosenWali: "Aggi Ardi Rahmadi, S.Kom., M.A.",
};

// Mata kuliah yang sudah lulus (dipakai untuk cek prasyarat)
const SUDAH_LULUS = ["IF201", "IF302", "IF303", "IF401"];

const NAMA_MK_LAIN = {
  IF201: "Algoritma dan Pemrograman",
  IF302: "Struktur Data",
  IF303: "Sistem Basis Data",
  IF401: "Pemrograman Web",
  IF405: "Statistika",
};

/* Setiap kelas: hari (1 = Senin ... 5 = Jumat), jam mulai-selesai, ruang, dosen, kuota, terisi. */
const MATA_KULIAH = [
  {
    kode: "IF601", nama: "Pemrograman Mobile", sks: 3, sifat: "Wajib", prasyarat: ["IF401"],
    deskripsi: "Membangun aplikasi untuk perangkat bergerak: siklus hidup aplikasi, tata letak responsif, penyimpanan lokal, dan pemanggilan API.",
    kelas: [
      { id: "IF601-A", nama: "A", hari: 1, mulai: "07:30", selesai: "10:00", ruang: "Lab Q502", dosen: "Bagus Hartono, M.T.", kuota: 40, terisi: 32 },
      { id: "IF601-B", nama: "B", hari: 3, mulai: "13:00", selesai: "15:30", ruang: "Lab Q502", dosen: "Bagus Hartono, M.T.", kuota: 40, terisi: 40 },
    ],
  },
  {
    kode: "IF602", nama: "Pengujian Perangkat Lunak", sks: 3, sifat: "Wajib", prasyarat: ["IF302"],
    deskripsi: "Teknik pengujian unit, integrasi, dan antarmuka; penulisan kasus uji; pengujian otomatis.",
    kelas: [
      { id: "IF602-A", nama: "A", hari: 2, mulai: "07:30", selesai: "10:00", ruang: "Q402", dosen: "Dr. Siti Rahma, M.Kom.", kuota: 45, terisi: 30 },
      { id: "IF602-B", nama: "B", hari: 4, mulai: "10:00", selesai: "12:30", ruang: "Q402", dosen: "Dr. Siti Rahma, M.Kom.", kuota: 45, terisi: 21 },
    ],
  },
  {
    kode: "IF603", nama: "Keamanan Informasi", sks: 3, sifat: "Wajib", prasyarat: [],
    deskripsi: "Konsep kerahasiaan, integritas, dan ketersediaan; kriptografi dasar; keamanan aplikasi web.",
    kelas: [
      { id: "IF603-A", nama: "A", hari: 1, mulai: "08:00", selesai: "10:30", ruang: "Q305", dosen: "Ir. Hadi Santoso, M.T.", kuota: 45, terisi: 28 },
      { id: "IF603-B", nama: "B", hari: 5, mulai: "08:00", selesai: "10:30", ruang: "Q305", dosen: "Ir. Hadi Santoso, M.T.", kuota: 45, terisi: 19 },
    ],
  },
  {
    kode: "IF604", nama: "Metodologi Penelitian", sks: 2, sifat: "Wajib", prasyarat: [],
    deskripsi: "Menyusun rumusan masalah, tinjauan pustaka, dan rancangan penelitian untuk persiapan skripsi.",
    kelas: [
      { id: "IF604-A", nama: "A", hari: 2, mulai: "13:00", selesai: "14:40", ruang: "Q201", dosen: "Dewi Lestari, M.Kom.", kuota: 50, terisi: 41 },
    ],
  },
  {
    kode: "IF605", nama: "Kerja Praktik", sks: 2, sifat: "Wajib", prasyarat: ["IF303"],
    deskripsi: "Praktik kerja di instansi atau perusahaan, diakhiri laporan dan seminar.",
    kelas: [
      { id: "IF605-A", nama: "A", hari: 5, mulai: "13:00", selesai: "14:40", ruang: "Q101", dosen: "Tim Dosen", kuota: 60, terisi: 35 },
    ],
  },
  {
    kode: "UN601", nama: "Kewirausahaan", sks: 2, sifat: "Wajib", prasyarat: [],
    deskripsi: "Mata kuliah wajib universitas: menyusun ide usaha, model bisnis, dan rencana pemasaran.",
    kelas: [
      { id: "UN601-A", nama: "A", hari: 3, mulai: "07:30", selesai: "09:10", ruang: "Aula Lt. 2", dosen: "Drs. Agus Salim, M.M.", kuota: 80, terisi: 62 },
      { id: "UN601-B", nama: "B", hari: 4, mulai: "15:30", selesai: "17:10", ruang: "Aula Lt. 2", dosen: "Drs. Agus Salim, M.M.", kuota: 80, terisi: 44 },
    ],
  },
  {
    kode: "IF611", nama: "Komputasi Awan", sks: 3, sifat: "Pilihan", prasyarat: [],
    deskripsi: "Model layanan awan, virtualisasi, kontainer, dan penerapan aplikasi di layanan awan.",
    kelas: [
      { id: "IF611-A", nama: "A", hari: 3, mulai: "10:00", selesai: "12:30", ruang: "Lab Q503", dosen: "Rina Wulandari, M.Kom.", kuota: 35, terisi: 27 },
    ],
  },
  {
    kode: "IF612", nama: "Data Mining", sks: 3, sifat: "Pilihan", prasyarat: ["IF405"],
    deskripsi: "Praproses data, klasifikasi, klasterisasi, dan aturan asosiasi.",
    kelas: [
      { id: "IF612-A", nama: "A", hari: 4, mulai: "13:00", selesai: "15:30", ruang: "Q303", dosen: "Dewi Lestari, M.Kom.", kuota: 40, terisi: 22 },
    ],
  },
  {
    kode: "IF613", nama: "Pemrograman Game", sks: 3, sifat: "Pilihan", prasyarat: ["IF201"],
    deskripsi: "Perulangan permainan, fisika sederhana, dan pembuatan game 2D.",
    kelas: [
      { id: "IF613-A", nama: "A", hari: 1, mulai: "13:00", selesai: "15:30", ruang: "Lab Q501", dosen: "Aggi Ardi Rahmadi, M.A.", kuota: 30, terisi: 30 },
      { id: "IF613-B", nama: "B", hari: 5, mulai: "15:30", selesai: "18:00", ruang: "Lab Q501", dosen: "Aggi Ardi Rahmadi, M.A.", kuota: 30, terisi: 12 },
    ],
  },
];
