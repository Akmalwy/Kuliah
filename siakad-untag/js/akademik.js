/* =========================================================
   AKADEMIK - fungsi bersama untuk Beranda, Jadwal (S06), dan Presensi (S07)
   Satu sumber perhitungan supaya angka kehadiran sama di semua halaman.
   ========================================================= */
const Akademik = {
  /* Semua kelas semester berjalan dalam satu daftar, lengkap dengan hari */
  kelasBerjalan() {
    return Object.entries(JADWAL)
      .flatMap(([hari, list]) => list.map((k) => ({ ...k, hari: Number(hari) })))
      .sort((a, b) => a.hari - b.hari || a.mulai.localeCompare(b.mulai));
  },
  cari(kode) { return this.kelasBerjalan().find((k) => k.kode === kode); },

  /* Jadwal semester Genap berasal dari KRS (hanya bila sudah disetujui dosen wali) */
  kelasGenap() {
    return Krs.terpilih().map(({ mk, kelas }) => ({
      kode: mk.kode, matkul: mk.nama, sks: mk.sks, hari: kelas.hari, mulai: kelas.mulai,
      selesai: kelas.selesai, ruang: kelas.ruang, dosen: kelas.dosen, kelas: kelas.nama, absen: null,
    })).sort((a, b) => a.hari - b.hari || a.mulai.localeCompare(b.mulai));
  },

  /* Tanggal pertemuan ke-n. Pekan UTS dilewati. */
  tanggalPertemuan(kelas, n) {
    const S = SEMESTER_BERJALAN;
    const pekan = n < S.pekanUts ? n : n + 1;
    const d = new Date(S.mulai + "T00:00:00");
    d.setDate(d.getDate() + (pekan - 1) * 7 + (kelas.hari - 1));
    const [h, m] = kelas.selesai.split(":").map(Number);
    d.setHours(h, m);
    return d;
  },

  /* Riwayat per pertemuan: Hadir, Izin, Sakit, Alpa, atau Akan datang */
  riwayat(kelas, sekarang = new Date()) {
    return Array.from({ length: SEMESTER_BERJALAN.totalPertemuan }, (_, i) => {
      const ke = i + 1;
      const tanggal = this.tanggalPertemuan(kelas, ke);
      const lewat = tanggal <= sekarang;
      return { ke, tanggal, status: !lewat ? "Akan datang" : kelas.absen[ke] || "Hadir" };
    });
  },

  /* Rekap kehadiran dan sisa jatah tidak hadir untuk syarat UAS */
  rekap(kelas) {
    const S = SEMESTER_BERJALAN;
    const r = this.riwayat(kelas).filter((x) => x.status !== "Akan datang");
    const hitung = (st) => r.filter((x) => x.status === st).length;
    const hadir = hitung("Hadir");
    const tidakHadir = r.length - hadir;
    const maksAbsen = S.totalPertemuan - Math.ceil((S.minHadir / 100) * S.totalPertemuan);
    const sisa = maksAbsen - tidakHadir;
    return {
      terlaksana: r.length, hadir, izin: hitung("Izin"), sakit: hitung("Sakit"), alpa: hitung("Alpa"),
      persen: r.length ? Math.round((hadir / r.length) * 100) : 100,
      sisa,
      tingkat: sisa < 0 ? "danger" : sisa <= 1 ? "warning" : "success",
      pesan: sisa < 0 ? "Belum memenuhi syarat UAS"
        : sisa === 0 ? "Wajib hadir di semua pertemuan tersisa"
        : `Boleh tidak hadir ${sisa} kali lagi`,
    };
  },

  /* Status kelas hari ini berdasarkan jam */
  statusHariIni(kelas, sekarang = new Date()) {
    if (kelas.hari !== sekarang.getDay()) return null;
    const menit = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
    const now = sekarang.getHours() * 60 + sekarang.getMinutes();
    if (now >= menit(kelas.mulai) && now <= menit(kelas.selesai)) return "berlangsung";
    return now > menit(kelas.selesai) ? "selesai" : "akan datang";
  },
};

const fmtJam = (t) => t.replace(":", ".");
const tanggalPendek = (d) => d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
const tanggalPanjang = (d) => d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
