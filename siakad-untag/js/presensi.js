/* =========================================================
   PRESENSI (S07)
   Persentase hadir per mata kuliah dan riwayat per pertemuan.
   Ponsel : daftar mata kuliah -> ketuk -> riwayat (satu layar per langkah)
   Desktop: daftar di kiri, riwayat di kanan (master-detail)
   ========================================================= */
let kelasList = [];
let terpilih = new URLSearchParams(location.search).get("kode");

const WARNA_STATUS = { Hadir: "success", Izin: "info", Sakit: "info", Alpa: "danger", "Akan datang": "neutral" };

document.addEventListener("DOMContentLoaded", () => {
  const S = SEMESTER_BERJALAN;
  document.getElementById("psSub").textContent = `${S.nama} · syarat UAS hadir minimal ${S.minHadir}% (contoh)`;
  matchMedia("(min-width: 840px)").addEventListener("change", render);
  window.addEventListener("popstate", () => { terpilih = new URLSearchParams(location.search).get("kode"); render(); });
  muat();
});

async function muat() {
  const el = document.getElementById("psList");
  document.getElementById("psOverview").hidden = true;
  document.getElementById("psWrap").classList.add("is-empty");
  tampilMemuat(el, 4);
  try {
    kelasList = await ambilData(() => Akademik.kelasBerjalan());
    if (!kelasList.length) {
      el.classList.add("card");
      return tampilKosong(el, {
        ikon: "presensi",
        judul: "Belum ada data presensi",
        teks: "Data kehadiran muncul setelah KRS disetujui dan perkuliahan dimulai.",
        aksi: { label: "Lihat status KRS", href: "krs-status.html" },
      });
    }
    render();
  } catch {
    el.classList.add("card");
    tampilGalat(el, "Data presensi gagal dimuat", () => { el.classList.remove("card"); muat(); });
  }
}

function render() {
  const wrap = document.getElementById("psWrap");
  wrap.classList.remove("is-empty");
  const desktop = matchMedia("(min-width: 840px)").matches;
  // Di desktop selalu ada yang terpilih; di ponsel detail hanya tampil bila dipilih
  const aktif = Akademik.cari(terpilih) || (desktop ? peringatanPertama() : null);
  wrap.classList.toggle("has-detail", Boolean(terpilih && aktif));
  renderOverview();
  renderList(aktif);
  if (aktif) renderDetail(aktif);
}

function peringatanPertama() {
  return kelasList.find((k) => Akademik.rekap(k).tingkat !== "success") || kelasList[0];
}

/* Ringkasan seluruh mata kuliah */
function renderOverview() {
  const el = document.getElementById("psOverview");
  el.hidden = false;
  const rek = kelasList.map((k) => Akademik.rekap(k));
  const hadir = rek.reduce((s, r) => s + r.hadir, 0);
  const total = rek.reduce((s, r) => s + r.terlaksana, 0);
  const waspada = rek.filter((r) => r.tingkat !== "success").length;
  el.innerHTML = `
    <div class="ps-overview__main">
      <p class="card__subtitle">Kehadiran keseluruhan</p>
      <p class="ps-overview__value">${Math.round((hadir / total) * 100)}%</p>
      <p class="card__subtitle">${hadir} dari ${total} pertemuan</p>
    </div>
    ${waspada
      ? `<p class="note note--warn"><i data-icon="alert"></i>${waspada} mata kuliah mendekati batas tidak hadir</p>`
      : `<p class="note note--ok"><i data-icon="check"></i>Semua mata kuliah aman untuk UAS</p>`}`;
  renderIcons(el);
}

function renderList(aktif) {
  const el = document.getElementById("psList");
  el.classList.remove("card");
  el.removeAttribute("aria-busy");
  el.innerHTML = `<ul class="ps-list">${kelasList.map((k) => {
    const r = Akademik.rekap(k);
    return `
      <li><a class="ps-item ${aktif && aktif.kode === k.kode ? "is-active" : ""}" href="?kode=${k.kode}" data-kode="${k.kode}"
          ${aktif && aktif.kode === k.kode ? 'aria-current="true"' : ""}>
        <div class="ps-item__main">
          <p class="ps-item__name">${k.matkul}</p>
          <p class="ps-item__meta kehadiran--${r.tingkat}">${r.tingkat !== "success" ? '<i data-icon="alert"></i>' : ""}${r.pesan}</p>
          <div class="progress progress--sm progress--${r.tingkat}"><span class="progress__fill" style="width:${r.persen}%"></span></div>
        </div>
        <div class="ps-item__pct"><strong>${r.persen}%</strong><small>${r.hadir}/${r.terlaksana}</small></div>
      </a></li>`;
  }).join("")}</ul>`;
  renderIcons(el);
  el.querySelectorAll("[data-kode]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    terpilih = a.dataset.kode;
    history.pushState(null, "", `?kode=${terpilih}${KEADAAN ? `&keadaan=${KEADAAN}` : ""}`);
    render();
    const det = document.getElementById("psDetail");
    if (!matchMedia("(min-width: 840px)").matches) window.scrollTo(0, 0);
    det.focus({ preventScroll: true });
  }));
}

function renderDetail(k) {
  const r = Akademik.rekap(k);
  const riwayat = Akademik.riwayat(k);
  const el = document.getElementById("psDetail");
  el.innerHTML = `
    <div class="card">
      <button class="btn btn--ghost ps-back" type="button" id="psBack"><i data-icon="arrow-left"></i>Semua mata kuliah</button>
      <div class="ps-detail__head">
        <div>
          <p class="card__subtitle">${k.kode} · ${k.sks} SKS</p>
          <h2 class="card__title">${k.matkul}</h2>
          <p class="card__subtitle">${NAMA_HARI[k.hari]}, ${fmtJam(k.mulai)}-${fmtJam(k.selesai)} · Ruang ${k.ruang} · ${k.dosen}</p>
        </div>
        <p class="ps-detail__pct kehadiran--${r.tingkat}">${r.persen}%</p>
      </div>
      <dl class="ps-stats">
        <div><dt>Hadir</dt><dd>${r.hadir}</dd></div>
        <div><dt>Izin</dt><dd>${r.izin}</dd></div>
        <div><dt>Sakit</dt><dd>${r.sakit}</dd></div>
        <div><dt>Alpa</dt><dd>${r.alpa}</dd></div>
      </dl>
      <div class="banner banner--${r.tingkat}" role="status">
        <i data-icon="${r.tingkat === "success" ? "check" : "alert"}"></i>
        <p><strong>${r.pesan}.</strong> ${r.terlaksana} dari ${SEMESTER_BERJALAN.totalPertemuan} pertemuan sudah berlangsung.
        Batas tidak hadir: ${SEMESTER_BERJALAN.totalPertemuan - Math.ceil(SEMESTER_BERJALAN.minHadir / 100 * SEMESTER_BERJALAN.totalPertemuan)} kali (contoh).</p>
      </div>
      <h3 class="detail__sub">Riwayat per pertemuan</h3>
      <ol class="riwayat">
        ${riwayat.map((x) => `
          <li class="riwayat__item ${x.status === "Akan datang" ? "is-future" : ""}">
            <span class="riwayat__no">${x.ke}</span>
            <span class="riwayat__date">Pertemuan ${x.ke}<small>${tanggalPanjang(x.tanggal)}</small></span>
            <span class="badge badge--${WARNA_STATUS[x.status]}">${x.status}</span>
          </li>`).join("")}
      </ol>
    </div>`;
  renderIcons(el);
  document.getElementById("psBack").addEventListener("click", () => {
    terpilih = null;
    history.pushState(null, "", location.pathname + (KEADAAN ? `?keadaan=${KEADAAN}` : ""));
    render();
  });
}
