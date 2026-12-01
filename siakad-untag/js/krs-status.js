/* =========================================================
   STATUS KRS DAN PERWALIAN (S05)
   Mata kuliah terpilih, status dosen wali, cetak KRS.
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("stSemester").textContent = `Semester ${KRS_INFO.semester}`;
  render();
});

function render() {
  const d = Krs.ambil();
  const el = document.getElementById("statusArea");
  document.getElementById("printInfo").textContent =
    `${MAHASISWA.nama} · NIM ${MAHASISWA.nim} · ${MAHASISWA.prodi} · Semester ${KRS_INFO.semester}`;

  // Keadaan kosong: belum diajukan
  if (["belum", "draf"].includes(d.status)) {
    el.innerHTML = '<section class="card"><div id="kosong"></div></section>';
    const n = Krs.terpilih(d).length;
    return tampilKosong(document.getElementById("kosong"), {
      ikon: "krs",
      judul: "KRS belum diajukan",
      teks: n ? `Kamu sudah memilih ${n} mata kuliah (${Krs.totalSks(d)} SKS). Ajukan ke dosen wali agar bisa diperiksa.`
              : "Pilih mata kuliah dan kelas terlebih dahulu, lalu ajukan ke dosen wali.",
      aksi: { label: n ? "Lanjutkan dan ajukan" : "Mulai isi KRS", href: "krs.html" },
    });
  }

  const st = STATUS_KRS[d.status];
  const terpilih = Krs.terpilih(d).sort((a, b) => a.kelas.hari - b.kelas.hari || a.kelas.mulai.localeCompare(b.kelas.mulai));
  const tgl = new Date(d.diajukan).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

  // Langkah perwalian
  const langkah = [
    { judul: "Diajukan", ket: tgl, selesai: true },
    { judul: "Diperiksa dosen wali", ket: KRS_INFO.dosenWali, selesai: d.status !== "menunggu", aktif: d.status === "menunggu" },
    { judul: d.status === "ditolak" ? "Perlu diperbaiki" : "Disetujui", ket: d.status === "menunggu" ? "Menunggu keputusan" : "Keputusan sudah keluar",
      selesai: d.status === "disetujui", gagal: d.status === "ditolak" },
  ];

  el.innerHTML = `
    <div class="status">
      <section class="card status__card" aria-labelledby="judulStatus">
        <div class="status__head">
          <div>
            <p class="card__subtitle">Status perwalian</p>
            <h2 class="status__title status__title--${st.warna}" id="judulStatus">${st.label}</h2>
          </div>
        </div>
        <ol class="steps">
          ${langkah.map((l) => `
            <li class="step ${l.selesai ? "is-done" : ""} ${l.aktif ? "is-active" : ""} ${l.gagal ? "is-failed" : ""}">
              <span class="step__dot"><i data-icon="${l.gagal ? "x" : l.selesai ? "check" : "clock"}"></i></span>
              <div><p class="step__title">${l.judul}</p><p class="step__desc">${l.ket}</p></div>
            </li>`).join("")}
        </ol>
        ${d.status === "ditolak" ? `
          <div class="banner banner--danger"><i data-icon="message"></i>
            <p><strong>Catatan dosen wali:</strong> ${escapeHtml(d.catatan || "-")}</p></div>` : ""}
        <div class="status__actions">
          ${d.status === "disetujui" ? '<button class="btn btn--primary" type="button" id="cetakBtn"><i data-icon="printer"></i>Cetak KRS</button>' : ""}
          ${d.status === "ditolak" ? '<a class="btn btn--primary" href="krs.html"><i data-icon="edit"></i>Perbaiki KRS</a>' : ""}
          ${d.status === "menunggu" ? '<button class="btn btn--outline" type="button" id="cetakBtn"><i data-icon="printer"></i>Cetak draf KRS</button>' : ""}
          ${d.status === "menunggu" ? '<button class="btn btn--ghost" type="button" id="batalBtn">Batalkan pengajuan</button>' : ""}
        </div>
      </section>

      <section class="card status__table" aria-labelledby="judulMk">
        <div class="card__head">
          <h2 class="card__title" id="judulMk">Mata kuliah terpilih</h2>
          <span class="card__subtitle">${terpilih.length} MK · ${Krs.totalSks(d)} SKS</span>
        </div>
        <table class="table">
          <thead><tr><th scope="col">Kode</th><th scope="col">Mata kuliah</th><th scope="col">Kelas</th><th scope="col">Jadwal</th><th scope="col">Ruang</th><th scope="col" class="num">SKS</th></tr></thead>
          <tbody>
            ${terpilih.map((x) => `
              <tr>
                <td data-label="Kode">${x.mk.kode}</td>
                <td data-label="Mata kuliah" class="table__name">${x.mk.nama}</td>
                <td data-label="Kelas">${x.kelas.nama}</td>
                <td data-label="Jadwal">${jadwalKelas(x.kelas)}</td>
                <td data-label="Ruang">${x.kelas.ruang}</td>
                <td data-label="SKS" class="num">${x.mk.sks}</td>
              </tr>`).join("")}
          </tbody>
          <tfoot><tr><th scope="row" colspan="5">Total SKS</th><td class="num">${Krs.totalSks(d)}</td></tr></tfoot>
        </table>
        <div class="print-sign"><p>Dosen Wali</p><p class="print-sign__name">${KRS_INFO.dosenWali}</p></div>
      </section>

      <section class="demo-panel" aria-labelledby="judulDemo">
        <h2 id="judulDemo">Simulasi dosen wali <span>khusus demo</span></h2>
        <p>Belum ada akun dosen, jadi keputusan dosen wali disimulasikan di sini.</p>
        <div class="demo-panel__actions">
          ${d.status === "menunggu" ? `
            <button class="btn btn--outline btn--sm" type="button" data-putusan="setuju">Setujui</button>
            <button class="btn btn--outline btn--sm" type="button" data-putusan="tolak">Minta perbaikan</button>` : ""}
          ${d.status === "ditolak" ? '<p class="card__subtitle">Perbaiki lalu ajukan ulang KRS untuk melanjutkan simulasi.</p>' : ""}
          <button class="btn btn--ghost btn--sm" type="button" id="resetBtn"><i data-icon="refresh"></i>Ulangi demo dari awal</button>
        </div>
      </section>
    </div>`;
  renderIcons(el);

  document.getElementById("cetakBtn")?.addEventListener("click", () => window.print());
  document.getElementById("batalBtn")?.addEventListener("click", async () => {
    const ya = await konfirmasi({
      judul: "Batalkan pengajuan KRS?",
      teks: "KRS kembali menjadi draf dan bisa diubah. Kamu perlu mengajukannya lagi sebelum periode KRS berakhir.",
      labelYa: "Batalkan pengajuan", labelBatal: "Tidak",
    });
    if (!ya) return;
    Krs.batalkanPengajuan();
    showToast("Pengajuan dibatalkan. KRS kembali menjadi draf.");
    render();
  });
  document.getElementById("resetBtn")?.addEventListener("click", async () => {
    const ya = await konfirmasi({
      judul: "Ulangi demo KRS?",
      teks: "Semua pilihan kelas dan status perwalian dihapus, KRS kembali kosong.",
      labelYa: "Ulangi demo", labelBatal: "Batal",
    });
    if (!ya) return;
    Krs.reset();
    sessionStorage.setItem("siakad_flash", "Data KRS dikosongkan. Silakan isi dari awal.");
    location.href = "krs.html";
  });
  el.querySelectorAll("[data-putusan]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.putusan === "setuju") { Krs.putusan(true); showToast("KRS disetujui dosen wali", "success"); }
    else { Krs.putusan(false, "Tambahkan Kerja Praktik, sudah memenuhi syarat semester ini."); showToast("Dosen wali meminta perbaikan KRS", "error"); }
    render();
  }));
}
