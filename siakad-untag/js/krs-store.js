/* =========================================================
   KRS STORE - satu sumber data KRS untuk semua halaman
   (Pengisian KRS, Detail Kelas, Status KRS, dan Beranda).
   Disimpan di sessionStorage, jadi hilang saat Keluar.

   Status KRS:
   - "belum"     : belum memilih kelas
   - "draf"      : sudah memilih, belum diajukan
   - "menunggu"  : sudah diajukan, menunggu dosen wali
   - "disetujui" : disetujui dosen wali
   - "ditolak"   : ditolak dosen wali (bisa diperbaiki lalu diajukan lagi)
   ========================================================= */
const KRS_KEY = "siakad_krs";

const Krs = {
  /* ---------- baca & simpan ---------- */
  ambil() {
    const awal = { pilihan: {}, status: "belum", diajukan: null, catatan: "" };
    try { return { ...awal, ...JSON.parse(sessionStorage.getItem(KRS_KEY) || "{}") }; }
    catch { return awal; }
  },
  simpan(data) {
    if (["belum", "draf"].includes(data.status)) data.status = Object.keys(data.pilihan).length ? "draf" : "belum";
    sessionStorage.setItem(KRS_KEY, JSON.stringify(data));
    return data;
  },

  /* ---------- pencarian data ---------- */
  mk(kode) { return MATA_KULIAH.find((m) => m.kode === kode); },
  kelas(id) {
    for (const m of MATA_KULIAH) { const k = m.kelas.find((x) => x.id === id); if (k) return { mk: m, kelas: k }; }
    return null;
  },
  bisaDiubah() { return ["belum", "draf", "ditolak"].includes(this.ambil().status); },

  /* Daftar kelas terpilih: [{ mk, kelas }] */
  terpilih(data = this.ambil()) {
    return Object.values(data.pilihan).map((id) => this.kelas(id)).filter(Boolean);
  },
  totalSks(data = this.ambil()) {
    return this.terpilih(data).reduce((s, x) => s + x.mk.sks, 0);
  },

  /* ---------- aturan ---------- */
  prasyaratKurang(mk) { return mk.prasyarat.filter((k) => !SUDAH_LULUS.includes(k)); },
  terisi(kelas, data = this.ambil()) {
    // kuota bertambah 1 bila kelas ini dipilih mahasiswa
    return kelas.terisi + (Object.values(data.pilihan).includes(kelas.id) ? 1 : 0);
  },
  penuh(kelas, data = this.ambil()) {
    return !Object.values(data.pilihan).includes(kelas.id) && kelas.terisi >= kelas.kuota;
  },
  /* Kelas lain yang jadwalnya bertabrakan (mengabaikan mata kuliah yang sama) */
  bentrokDengan(kelas, kodeMk, data = this.ambil()) {
    const menit = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
    return this.terpilih(data).find((x) =>
      x.mk.kode !== kodeMk && x.kelas.hari === kelas.hari &&
      menit(kelas.mulai) < menit(x.kelas.selesai) && menit(x.kelas.mulai) < menit(kelas.selesai)
    );
  },

  /* Mengecek apakah kelas boleh diambil. Mengembalikan pesan galat atau null. */
  cekAmbil(kodeMk, kelasId, data = this.ambil()) {
    const mk = this.mk(kodeMk);
    const { kelas } = this.kelas(kelasId);
    if (!this.bisaDiubah()) return "KRS sudah diajukan. Batalkan pengajuan dulu untuk mengubah.";
    const kurang = this.prasyaratKurang(mk);
    if (kurang.length) return `Prasyarat belum lulus: ${kurang.map((k) => NAMA_MK_LAIN[k] || k).join(", ")}.`;
    if (this.penuh(kelas, data)) return `Kelas ${kelas.nama} sudah penuh. Pilih kelas lain.`;
    const b = this.bentrokDengan(kelas, kodeMk, data);
    if (b) return `Jadwal bentrok dengan ${b.mk.nama} kelas ${b.kelas.nama} (${HARI_PENDEK[b.kelas.hari]} ${b.kelas.mulai}-${b.kelas.selesai}).`;
    const lama = data.pilihan[kodeMk] ? mk.sks : 0;
    const total = this.totalSks(data) - lama + mk.sks;
    if (total > KRS_INFO.batasSks) return `SKS melebihi batas: ${total} dari maksimal ${KRS_INFO.batasSks} SKS.`;
    return null;
  },

  /* ---------- aksi ---------- */
  ambilKelas(kodeMk, kelasId) {
    const data = this.ambil();
    const err = this.cekAmbil(kodeMk, kelasId, data);
    if (err) return { ok: false, pesan: err };
    const sebelumnya = data.pilihan[kodeMk] || null;
    data.pilihan[kodeMk] = kelasId;
    if (data.status === "ditolak") data.status = "draf";
    this.simpan(data);
    return { ok: true, sebelumnya };
  },
  lepasKelas(kodeMk) {
    const data = this.ambil();
    const sebelumnya = data.pilihan[kodeMk];
    delete data.pilihan[kodeMk];
    if (data.status === "ditolak") data.status = "draf";
    this.simpan(data);
    return sebelumnya;
  },
  /* Mengembalikan pilihan (untuk tombol Urungkan) */
  kembalikan(kodeMk, kelasId) {
    const data = this.ambil();
    if (kelasId) data.pilihan[kodeMk] = kelasId; else delete data.pilihan[kodeMk];
    this.simpan(data);
  },
  ajukan() {
    const data = this.ambil();
    data.status = "menunggu";
    data.diajukan = new Date().toISOString();
    data.catatan = "";
    return this.simpan(data);
  },
  batalkanPengajuan() {
    const data = this.ambil();
    data.status = "draf";
    data.diajukan = null;
    return this.simpan(data);
  },
  /* Simulasi keputusan dosen wali (hanya untuk demo) */
  putusan(setuju, catatan = "") {
    const data = this.ambil();
    data.status = setuju ? "disetujui" : "ditolak";
    data.catatan = catatan;
    return this.simpan(data);
  },
};

const HARI_PENDEK = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/* Label dan warna status untuk badge */
const STATUS_KRS = {
  belum:     { label: "Belum diisi", warna: "neutral" },
  draf:      { label: "Draf", warna: "info" },
  menunggu:  { label: "Menunggu persetujuan", warna: "warning" },
  disetujui: { label: "Disetujui", warna: "success" },
  ditolak:   { label: "Perlu diperbaiki", warna: "danger" },
};

function jadwalKelas(k) {
  return `${NAMA_HARI[k.hari]}, ${k.mulai.replace(":", ".")}-${k.selesai.replace(":", ".")}`;
}
