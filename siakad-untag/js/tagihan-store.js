/* =========================================================
   TAGIHAN - data contoh dan status pembayaran
   Status lunas disimpan di sessionStorage supaya simulasi pembayaran
   langsung terlihat di Beranda dan halaman Tagihan.
   ========================================================= */
const DAFTAR_TAGIHAN = [
  { id: "T2611", jenis: "UKT", nama: "UKT Semester Ganjil 2026/2027", semester: "Ganjil 2026/2027", nominal: 4250000, jatuhTempo: "2026-12-15", va: "8808 1462 4001 0011",
    rincian: [["Uang Kuliah Tunggal", 4000000], ["Biaya pengembangan", 250000]] },
  { id: "T2612", jenis: "Praktikum", nama: "Praktikum Antarmuka Pengguna", semester: "Ganjil 2026/2027", nominal: 350000, jatuhTempo: "2026-12-15", va: "8808 1462 4001 0012",
    rincian: [["Biaya praktikum", 300000], ["Modul praktikum", 50000]] },
  { id: "T2613", jenis: "Lainnya", nama: "Asuransi Mahasiswa 2026", semester: "Ganjil 2026/2027", nominal: 75000, jatuhTempo: "2026-11-20", va: "8808 1462 4001 0013",
    rincian: [["Premi asuransi kecelakaan", 75000]] },
  { id: "T2521", jenis: "UKT", nama: "UKT Semester Genap 2025/2026", semester: "Genap 2025/2026", nominal: 4250000, jatuhTempo: "2026-02-15", va: "8808 1462 4001 0008",
    rincian: [["Uang Kuliah Tunggal", 4000000], ["Biaya pengembangan", 250000]], dibayar: { tanggal: "2026-02-10", metode: "Virtual Account BNI" } },
  { id: "T2522", jenis: "Praktikum", nama: "Praktikum Pemrograman Web", semester: "Genap 2025/2026", nominal: 350000, jatuhTempo: "2026-02-15", va: "8808 1462 4001 0009",
    rincian: [["Biaya praktikum", 300000], ["Modul praktikum", 50000]], dibayar: { tanggal: "2026-02-10", metode: "Virtual Account BNI" } },
  { id: "T2511", jenis: "UKT", nama: "UKT Semester Ganjil 2025/2026", semester: "Ganjil 2025/2026", nominal: 4250000, jatuhTempo: "2025-08-25", va: "8808 1462 4001 0005",
    rincian: [["Uang Kuliah Tunggal", 4000000], ["Biaya pengembangan", 250000]], dibayar: { tanggal: "2025-08-20", metode: "Teller Bank Jatim" } },
];

const TAGIHAN_KEY = "siakad_bayar";

const Tagihan = {
  _bayarSimulasi() {
    try { return JSON.parse(sessionStorage.getItem(TAGIHAN_KEY) || "{}"); } catch { return {}; }
  },
  /* Semua tagihan dengan status yang sudah dihitung */
  semua() {
    const sim = this._bayarSimulasi();
    const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
    return DAFTAR_TAGIHAN.map((t) => {
      const dibayar = t.dibayar || sim[t.id] || null;
      const tempo = new Date(t.jatuhTempo + "T00:00:00");
      const status = dibayar ? "lunas" : tempo < hariIni ? "terlambat" : "belum";
      return { ...t, dibayar, tempo, status };
    }).sort((a, b) => (a.status === "lunas") - (b.status === "lunas") || a.tempo - b.tempo);
  },
  belumLunas() { return this.semua().filter((t) => t.status !== "lunas"); },
  totalBelum() { return this.belumLunas().reduce((s, t) => s + t.nominal, 0); },

  /* Simulasi pembayaran (khusus demo) */
  tandaiLunas(id) {
    const sim = this._bayarSimulasi();
    sim[id] = { tanggal: new Date().toISOString().slice(0, 10), metode: "Virtual Account BNI (simulasi)" };
    sessionStorage.setItem(TAGIHAN_KEY, JSON.stringify(sim));
  },
  batalLunas(id) {
    const sim = this._bayarSimulasi();
    delete sim[id];
    sessionStorage.setItem(TAGIHAN_KEY, JSON.stringify(sim));
  },
  reset() { sessionStorage.removeItem(TAGIHAN_KEY); },
};

const STATUS_TAGIHAN = {
  belum: { label: "Belum lunas", warna: "warning" },
  terlambat: { label: "Lewat jatuh tempo", warna: "danger" },
  lunas: { label: "Lunas", warna: "success" },
};
const tglIndo = (d) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
