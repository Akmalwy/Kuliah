/* =========================================================
   BERANDA (S02)
   Isi wajib dari ETS: IPK, status KRS, jadwal hari ini, tagihan, pintasan.
   Setiap bagian punya keadaan: memuat -> terisi / kosong / galat.
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const now = new Date();
  const m = MAHASISWA;

  // Sapaan sesuai jam
  const jam = now.getHours();
  const waktu = jam < 11 ? "pagi" : jam < 15 ? "siang" : jam < 18 ? "sore" : "malam";
  document.getElementById("sapaan").textContent = `Selamat ${waktu}, ${m.nama.split(" ")[0]}`;
  document.getElementById("tanggal").textContent = now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  // Ringkasan akademik
  document.getElementById("avatar").textContent = m.inisial;
  document.getElementById("nama").textContent = m.nama;
  document.getElementById("meta").textContent = `${m.nim} · ${m.prodi}`;
  document.getElementById("ipk").innerHTML = `<a class="stat__link" href="khs.html" aria-label="IPK ${formatIpk(m.ipk)}, lihat Kartu Hasil Studi">${formatIpk(m.ipk)}</a>`;
  document.getElementById("sks").textContent = m.sksSemester;
  // Status KRS semester depan diambil dari KRS store (terhubung dengan halaman KRS)
  const krs = Krs.ambil();
  const st = STATUS_KRS[krs.status];
  const tujuan = ["belum", "draf"].includes(krs.status) ? "krs.html" : "krs-status.html";
  document.getElementById("labelKrs").textContent = `KRS ${KRS_INFO.semester.split(" ")[0]}`;
  document.getElementById("statusKrs").innerHTML = `<a class="badge badge--${st.warna} badge--link" href="${tujuan}">${st.label}</a>`;

  document.getElementById("hariIni").textContent = NAMA_HARI[now.getDay()];

  muatJadwal();
  muatTagihan();
  renderPengumuman();
});

/* ---------- Jadwal hari ini ---------- */
async function muatJadwal() {
  const el = document.getElementById("jadwalList");
  tampilMemuat(el, 2);
  try {
    const jadwal = await ambilData(() => Akademik.kelasBerjalan().filter((k) => k.hari === new Date().getDay()));
    if (!jadwal.length) {
      return tampilKosong(el, {
        ikon: "calendar",
        judul: "Tidak ada kuliah hari ini",
        teks: "Cek jadwal minggu ini untuk melihat kelas berikutnya.",
        aksi: { label: "Lihat jadwal minggu ini", href: "jadwal.html?tampilan=pekanan" },
      });
    }
    el.removeAttribute("aria-busy");
    el.innerHTML = `<ul>${jadwal.map(itemJadwal).join("")}</ul>`;
    renderIcons(el);
  } catch {
    tampilGalat(el, "Jadwal gagal dimuat", muatJadwal);
  }
}

function itemJadwal(j) {
  const st = Akademik.statusHariIni(j);
  const status = st === "berlangsung" ? '<span class="badge badge--danger">Berlangsung</span>'
    : st === "selesai" ? '<span class="badge badge--neutral">Selesai</span>' : "";
  const kelas = st === "berlangsung" ? "is-now" : st === "selesai" ? "is-done" : "";
  const r = Akademik.rekap(j);
  const persen = r.persen;
  const warna = r.tingkat;

  /* Ponsel hanya menampilkan info inti (jam, mata kuliah, ruang, kehadiran).
     Dosen dan SKS muncul mulai tablet (kelas .only-wide). */
  return `
    <li class="jadwal__item ${kelas}">
      <p class="jadwal__time">${fmtJam(j.mulai)}<small>${fmtJam(j.selesai)}</small></p>
      <div class="jadwal__body">
        <div class="jadwal__top">
          <h3 class="jadwal__matkul">${j.matkul}</h3>
          ${status}
        </div>
        <p class="jadwal__meta">
          <span><i data-icon="pin"></i>${j.ruang}</span>
          <span class="only-wide"><i data-icon="user"></i>${j.dosen}</span>
          <span class="only-wide"><i data-icon="book"></i>${j.sks} SKS</span>
          <a class="kehadiran kehadiran--${warna}" href="presensi.html?kode=${j.kode}" title="${r.hadir} dari ${r.terlaksana} pertemuan"><i data-icon="presensi"></i>Hadir ${persen}%</a>
        </p>
      </div>
    </li>`;
}

/* ---------- Tagihan (dari tagihan-store.js, ikut berubah setelah simulasi bayar) ---------- */
async function muatTagihan() {
  const el = document.getElementById("tagihanBox");
  tampilMemuat(el, 2);
  try {
    const belum = await ambilData(() => Tagihan.belumLunas(), 900);
    if (!belum.length) {
      return tampilKosong(el, { ikon: "check", judul: "Tidak ada tagihan", teks: "Semua tagihan kamu sudah lunas.", aksi: { label: "Riwayat pembayaran", href: "tagihan.html?filter=lunas" } });
    }
    const total = belum.reduce((s, t) => s + t.nominal, 0);
    const terdekat = belum[0];
    const telat = belum.filter((t) => t.status === "terlambat").length;
    el.removeAttribute("aria-busy");
    el.innerHTML = `
      <p class="tagihan__total-label">Total belum dibayar</p>
      <p class="tagihan__total">${rupiah(total)}</p>
      <p class="tagihan__ringkas">${telat ? `${telat} tagihan lewat jatuh tempo` : `${belum.length} tagihan · jatuh tempo ${tanggalPendekTagihan(terdekat.tempo)}`}</p>
      <ul class="tagihan__list only-wide">
        ${belum.map((t) => `
          <li class="tagihan__item">
            <div><strong>${t.nama}</strong><small>Jatuh tempo ${tanggalPendekTagihan(t.tempo)}</small></div>
            <div class="tagihan__right">${rupiah(t.nominal)}<br /><span class="badge badge--${STATUS_TAGIHAN[t.status].warna}">${STATUS_TAGIHAN[t.status].label}</span></div>
          </li>`).join("")}
      </ul>
      <a class="btn btn--outline btn--block" href="tagihan.html">Lihat detail tagihan</a>`;
  } catch {
    tampilGalat(el, "Tagihan gagal dimuat", muatTagihan);
  }
}
const tanggalPendekTagihan = (d) => d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

/* ---------- Pengumuman ---------- */
function renderPengumuman() {
  const el = document.getElementById("infoList");
  el.innerHTML = PENGUMUMAN.map((p) => `
    <li class="info__item">
      <span class="info__icon info__icon--${p.jenis}"><i data-icon="${p.ikon}"></i></span>
      <div><p class="info__title">${p.judul}</p><p class="info__date">${p.tanggal}</p></div>
    </li>`).join("");
  renderIcons(el);
}
