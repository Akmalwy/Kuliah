/* =========================================================
   DATA CONTOH (dummy)
   Belum ada backend, jadi data disimpan di sini.
   Sesuai arahan dosen: pakai data contoh, bukan data pribadi asli.
   ========================================================= */

// Akun untuk simulasi login
const AKUN = [{ username: "1462400100", password: "untag123" }];

const MAHASISWA = {
  nama: "Prabowo Subianto",
  inisial: "PS",
  nim: "1462400100",
  prodi: "S1 Teknik Informatika",
  angkatan: 2024,
  status: "Aktif",
  semester: 5,
  ipk: 3.76,
  sksSemester: 23,
  sksTotal: 78,
  akademik: [
    ["Fakultas", "FTEIC"],
    ["Program Studi", "Teknik Informatika"],
    ["Kelas / Jalur", "Reguler Pagi (A)"],
    ["Dosen Wali", "Aggi Ardi Rahmadi, S.Kom., M.A."],
  ],
  pribadi: [
    ["Email", "prabowo.s@contoh.untag-sby.ac.id"],
    ["No. WhatsApp", "0812-0000-0000"],
    ["Tempat, Tgl Lahir", "Surabaya, 17 Oktober 2005"],
    ["Domisili", "Gedangan, Sidoarjo, Jawa Timur"],
  ],
};

/* Jadwal kuliah semester berjalan (hasil KRS Ganjil 2026/2027 yang sudah disetujui).
   Kunci = hari (1 = Senin ... 5 = Jumat, mengikuti Date.getDay()).
   absen = pertemuan ke-berapa mahasiswa tidak hadir beserta alasannya (data contoh). */
const SEMESTER_BERJALAN = {
  nama: "Ganjil 2026/2027",
  mulai: "2026-08-31",      // Senin pekan pertama kuliah
  pekanUts: 8,              // pekan ujian, tidak ada pertemuan kuliah
  pekanUas: 16,
  totalPertemuan: 14,
  minHadir: 75,             // contoh syarat ikut UAS (persen)
};

const JADWAL = {
  1: [
    { kode: "IF505", mulai: "07:30", selesai: "10:00", matkul: "Pengembangan Antarmuka Pengguna", ruang: "Q501", dosen: "Aggi A. Rahmadi, M.A.", sks: 3, absen: { 5: "Izin" } },
    { kode: "IF503", mulai: "13:00", selesai: "15:30", matkul: "Basis Data Lanjut", ruang: "Q304", dosen: "Dr. Siti Rahma, M.Kom.", sks: 3, absen: { 3: "Sakit", 9: "Alpa" } },
  ],
  2: [
    { kode: "IF501", mulai: "09:20", selesai: "11:50", matkul: "Rekayasa Perangkat Lunak", ruang: "Q402", dosen: "Bagus Hartono, M.T.", sks: 3, absen: {} },
    { kode: "IF505P", mulai: "17:45", selesai: "19:25", matkul: "Praktikum Antarmuka Pengguna", ruang: "Lab Q501", dosen: "Aggi A. Rahmadi, M.A.", sks: 1, absen: { 6: "Alpa" } },
  ],
  3: [
    { kode: "IF502", mulai: "07:30", selesai: "10:00", matkul: "Jaringan Komputer", ruang: "Q205", dosen: "Ir. Hadi Santoso, M.T.", sks: 3, absen: { 2: "Alpa", 6: "Izin", 10: "Alpa" } },
  ],
  4: [
    { kode: "IF504", mulai: "10:00", selesai: "12:30", matkul: "Kecerdasan Buatan", ruang: "Q303", dosen: "Dewi Lestari, M.Kom.", sks: 3, absen: {} },
    { kode: "IF405", mulai: "13:00", selesai: "15:30", matkul: "Statistika", ruang: "Q201", dosen: "Rina Wulandari, M.Si.", sks: 3, absen: { 11: "Sakit" } },
  ],
  5: [
    { kode: "UN501", mulai: "08:00", selesai: "09:40", matkul: "Etika Profesi", ruang: "Q101", dosen: "Drs. Agus Salim, M.M.", sks: 2, absen: {} },
    { kode: "UN502", mulai: "13:00", selesai: "14:40", matkul: "Bahasa Inggris Teknik", ruang: "Q102", dosen: "Maria Ulfa, M.Pd.", sks: 2, absen: { 4: "Izin" } },
  ],
};

// Pengumuman & pengingat
const PENGUMUMAN = [
  { judul: "Pengisian KRS Genap 2026/2027 dibuka", tanggal: "1 - 19 Desember 2026", jenis: "info", ikon: "krs" },
  { judul: "Batas pembayaran UKT semester ganjil", tanggal: "15 Desember 2026", jenis: "warning", ikon: "wallet" },
  { judul: "Pengisian kuesioner dosen dibuka", tanggal: "1 - 20 Desember 2026", jenis: "info", ikon: "message" },
];

// Notifikasi (lonceng)
const NOTIFIKASI = [
  { judul: "Pengisian KRS Genap 2026/2027 dibuka sampai 19 Desember", waktu: "Hari ini", baru: true },
  { judul: "Nilai UTS Basis Data Lanjut sudah keluar", waktu: "2 jam lalu", baru: true },
  { judul: "Batas pembayaran UKT: 15 Desember 2026", waktu: "Kemarin", baru: true },
  { judul: "Pengisian kuesioner dosen dibuka sampai 20 Desember", waktu: "Kemarin", baru: false },
  { judul: "KRS kamu disetujui dosen wali", waktu: "28 Agu 2026", baru: false },
];

// Layanan lain (bukan navigasi utama). Ponsel/tablet: jadi pintasan di Beranda. Desktop: bagian kedua di sidebar.
const MENU_LAIN = [
  { id: "presensi", label: "Presensi", ikon: "presensi", href: "presensi.html" },
  { id: "tagihan", label: "Tagihan", ikon: "wallet", href: "tagihan.html" },
  { id: "kuesioner", label: "Kuesioner", ikon: "message", href: "halaman.html?menu=kuesioner" },
];

// Navigasi utama: 5 tujuan sesuai arsitektur informasi SIAKAD (ETS)
const MENU = [
  { id: "beranda", label: "Beranda", ikon: "home", href: "beranda.html" },
  { id: "krs", label: "KRS", ikon: "krs", href: "krs.html" },
  { id: "jadwal", label: "Jadwal", ikon: "calendar", href: "jadwal.html" },
  { id: "nilai", label: "Nilai", ikon: "award", href: "khs.html" },
  { id: "akun", label: "Akun", ikon: "user", href: "akun.html" },
];
