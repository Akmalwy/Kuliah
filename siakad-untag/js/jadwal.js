/* =========================================================
   JADWAL KULIAH (S06)
   Tampilan harian atau pekanan: jam, ruang, dosen.
   - Ganjil 2026/2027 : semester berjalan (data JADWAL)
   - Genap 2026/2027  : diambil dari KRS, tampil setelah disetujui dosen wali
   Keadaan: memuat, terisi, kosong (KRS belum disetujui), galat.
   ========================================================= */
const HARI_KULIAH = [1, 2, 3, 4, 5];
const params = new URLSearchParams(location.search);
const hariIni = new Date().getDay();

const state = {
  semester: params.get("semester") === "genap" ? "genap" : "ganjil",
  // Desktop default pekanan (ruang cukup), ponsel default harian
  tampilan: params.get("tampilan") || (matchMedia("(min-width: 840px)").matches ? "pekanan" : "harian"),
  hari: Number(params.get("hari")) || (HARI_KULIAH.includes(hariIni) ? hariIni : 1),
  data: [],
};

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-semester]").forEach((b) => b.addEventListener("click", () => { state.semester = b.dataset.semester; muat(); }));
  document.querySelectorAll("[data-tampilan]").forEach((b) => b.addEventListener("click", () => { state.tampilan = b.dataset.tampilan; render(); }));
  muat();
});

function simpanUrl() {
  const p = new URLSearchParams({ semester: state.semester, tampilan: state.tampilan, hari: state.hari });
  history.replaceState(null, "", `?${p}${KEADAAN ? `&keadaan=${KEADAAN}` : ""}`);
}

function setPressed(attr, nilai) {
  document.querySelectorAll(`[data-${attr}]`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[attr] === nilai)));
}

async function muat() {
  setPressed("semester", state.semester);
  const el = document.getElementById("jdIsi");
  const krs = Krs.ambil();

  // Semester Genap: hanya ada jadwal bila KRS sudah disetujui
  if (state.semester === "genap" && krs.status !== "disetujui") {
    state.data = [];
    perbaruiSub();
    document.getElementById("dayTabs").hidden = true;
    el.className = "card";
    const menunggu = krs.status === "menunggu";
    return tampilKosong(el, {
      ikon: "calendar",
      judul: menunggu ? "KRS Genap menunggu persetujuan" : "Belum ada kelas karena KRS belum disetujui",
      teks: menunggu ? `Jadwal muncul setelah ${KRS_INFO.dosenWali} menyetujui KRS kamu.`
                     : "Isi dan ajukan KRS Genap 2026/2027. Jadwal tampil di sini setelah disetujui dosen wali.",
      aksi: menunggu ? { label: "Lihat status KRS", href: "krs-status.html" } : { label: "Isi KRS", href: "krs.html" },
    });
  }

  el.className = "card";
  tampilMemuat(el, 3);
  try {
    state.data = await ambilData(() => (state.semester === "genap" ? Akademik.kelasGenap() : Akademik.kelasBerjalan()));
    if (!state.data.length) {
      perbaruiSub();
      document.getElementById("dayTabs").hidden = true;
      return tampilKosong(el, {
        ikon: "calendar",
        judul: "Belum ada kelas karena KRS belum disetujui",
        teks: "Jadwal kuliah tampil setelah KRS disetujui dosen wali.",
        aksi: { label: "Lihat status KRS", href: "krs-status.html" },
      });
    }
    render();
  } catch {
    tampilGalat(el, "Jadwal gagal dimuat", muat);
  }
}

function perbaruiSub() {
  const sks = state.data.reduce((s, k) => s + k.sks, 0);
  const nama = state.semester === "genap" ? KRS_INFO.semester : SEMESTER_BERJALAN.nama;
  document.getElementById("jdSub").textContent = state.data.length
    ? `${nama} · ${state.data.length} MK · ${sks} SKS` : nama;
}

function render() {
  setPressed("tampilan", state.tampilan);
  perbaruiSub();
  simpanUrl();
  const tabs = document.getElementById("dayTabs");
  tabs.hidden = state.tampilan !== "harian";
  const el = document.getElementById("jdIsi");
  el.removeAttribute("aria-busy");

  if (state.tampilan === "harian") {
    renderTabs();
    el.className = "card";
    const list = state.data.filter((k) => k.hari === state.hari);
    if (!list.length) {
      return tampilKosong(el, { ikon: "calendar", judul: `Tidak ada kuliah hari ${NAMA_HARI[state.hari]}`, teks: "Pilih hari lain atau lihat tampilan pekanan." });
    }
    el.innerHTML = `<ul class="jd-list">${list.map(kartuKelas).join("")}</ul>`;
  } else {
    el.className = "jd-week";
    el.innerHTML = HARI_KULIAH.map((h) => {
      const list = state.data.filter((k) => k.hari === h);
      return `
        <section class="card jd-day ${h === hariIni ? "is-today" : ""}" aria-labelledby="hari${h}">
          <h2 class="jd-day__title" id="hari${h}">${NAMA_HARI[h]} ${h === hariIni ? '<span class="badge badge--danger">Hari ini</span>' : ""}</h2>
          ${list.length ? `<ul class="jd-list">${list.map(kartuKelas).join("")}</ul>` : '<p class="jd-day__empty">Tidak ada kuliah</p>'}
        </section>`;
    }).join("");
  }
  renderIcons(el);
}

/* Tab hari dengan tanggal pekan ini */
function renderTabs() {
  const tabs = document.getElementById("dayTabs");
  const senin = new Date();
  senin.setDate(senin.getDate() - ((senin.getDay() + 6) % 7));
  tabs.innerHTML = HARI_KULIAH.map((h) => {
    const tgl = new Date(senin); tgl.setDate(senin.getDate() + h - 1);
    const jumlah = state.data.filter((k) => k.hari === h).length;
    return `
      <button type="button" role="tab" class="day-tab ${h === hariIni ? "is-today" : ""}" aria-selected="${h === state.hari}" data-hari="${h}"
        aria-label="${NAMA_HARI[h]}, ${jumlah} kelas">
        <span class="day-tab__name">${HARI_PENDEK[h]}</span><span class="day-tab__date">${tgl.getDate()}</span>
        <span class="day-tab__dot" aria-hidden="true">${"•".repeat(Math.min(jumlah, 3))}</span>
      </button>`;
  }).join("");
  tabs.querySelectorAll("[data-hari]").forEach((b) => b.addEventListener("click", () => { state.hari = Number(b.dataset.hari); render(); }));
  // Panah kiri/kanan untuk berpindah tab (pola keyboard tablist)
  tabs.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const i = HARI_KULIAH.indexOf(state.hari) + (e.key === "ArrowRight" ? 1 : -1);
    if (i < 0 || i >= HARI_KULIAH.length) return;
    state.hari = HARI_KULIAH[i]; render();
    document.querySelector(`[data-hari="${state.hari}"]`).focus();
  };
}

function kartuKelas(k) {
  const st = state.semester === "ganjil" ? Akademik.statusHariIni(k) : null;
  const badge = st === "berlangsung" ? '<span class="badge badge--danger">Berlangsung</span>'
    : st === "selesai" ? '<span class="badge badge--neutral">Selesai</span>'
    : st === "akan datang" ? '<span class="badge badge--info">Hari ini</span>' : "";
  const r = k.absen ? Akademik.rekap(k) : null;
  return `
    <li class="jd-item ${st === "berlangsung" ? "is-now" : ""}">
      <p class="jd-item__time">${fmtJam(k.mulai)}<small>${fmtJam(k.selesai)}</small></p>
      <div class="jd-item__body">
        <div class="jadwal__top"><h3 class="jd-item__name">${k.matkul}</h3>${badge}</div>
        <p class="jd-item__meta">${k.kode}${k.kelas ? ` · Kelas ${k.kelas}` : ""} · ${k.sks} SKS</p>
        <p class="jd-item__row"><i data-icon="pin"></i>Ruang ${k.ruang}</p>
        <p class="jd-item__row"><i data-icon="user"></i>${k.dosen}</p>
        ${r ? `<a class="jd-item__hadir kehadiran--${r.tingkat}" href="presensi.html?kode=${k.kode}"><i data-icon="presensi"></i>Hadir ${r.persen}% (${r.hadir}/${r.terlaksana})</a>` : ""}
      </div>
    </li>`;
}
