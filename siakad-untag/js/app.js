/* =========================================================
   APP.JS - komponen bersama untuk semua halaman setelah login
   - proteksi login
   - komponen Navigasi (satu markup: bar bawah / rail / sidebar)
   - notifikasi, dialog konfirmasi, logout
   - simulasi pengambilan data + 4 keadaan (terisi, kosong, memuat, galat)
   ========================================================= */

// 1. Wajib login
if (!sessionStorage.getItem("siakad_user")) window.location.replace("index.html");

/* ---------- Helper format ---------- */
const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
const formatIpk = (n) => n.toFixed(2).replace(".", ",");
const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Simulasi API ----------
   Untuk demo keadaan, tambahkan di URL:
   ?keadaan=memuat  -> tetap memuat (skeleton)
   ?keadaan=kosong  -> data kosong
   ?keadaan=galat   -> gagal dimuat */
const KEADAAN = new URLSearchParams(location.search).get("keadaan");

function ambilData(sumber, jeda = 700) {
  if (KEADAAN === "memuat") return new Promise(() => {});
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      if (KEADAAN === "galat") reject(new Error("Server tidak merespons"));
      else resolve(KEADAAN === "kosong" ? (Array.isArray(sumber()) ? [] : null) : sumber());
    }, jeda)
  );
}

/* ---------- Komponen keadaan ---------- */
function tampilMemuat(el, baris = 3) {
  el.setAttribute("aria-busy", "true");
  el.innerHTML = Array.from({ length: baris }, () => '<div class="skeleton skeleton--block"></div>').join("") +
    '<span class="sr-only">Memuat data...</span>';
}
function tampilKosong(el, { ikon = "inbox", judul, teks, aksi }) {
  el.removeAttribute("aria-busy");
  el.innerHTML = `
    <div class="state">
      <div class="state__icon"><i data-icon="${ikon}"></i></div>
      <p class="state__title">${judul}</p>
      <p class="state__text">${teks}</p>
      ${aksi ? `<a class="btn btn--outline btn--sm" href="${aksi.href}">${aksi.label}</a>` : ""}
    </div>`;
  renderIcons(el);
}
function tampilGalat(el, pesan, ulangi) {
  el.removeAttribute("aria-busy");
  el.innerHTML = `
    <div class="state state--error" role="alert">
      <div class="state__icon"><i data-icon="alert"></i></div>
      <p class="state__title">${pesan}</p>
      <p class="state__text">Periksa koneksi internet kamu, lalu coba lagi.</p>
      <button class="btn btn--outline btn--sm" type="button"><i data-icon="refresh"></i>Coba lagi</button>
    </div>`;
  renderIcons(el);
  el.querySelector("button").addEventListener("click", ulangi);
}

/* ---------- Komponen Navigasi ---------- */
function renderNav(aktif, induk) {
  const nav = document.createElement("nav");
  nav.className = "nav";
  nav.setAttribute("aria-label", "Navigasi utama");
  nav.innerHTML = `
    <a class="nav__brand" href="beranda.html" aria-label="SIAKAD UNTAG Surabaya, ke Beranda">
      <img src="assets/img/logo-untag.png" alt="" width="44" height="44" />
      <span class="nav__brand-text"><span class="brand__name">SIAKAD</span><br /><span class="brand__sub">UNTAG Surabaya</span></span>
    </a>
    <p class="nav__section">Menu utama</p>
    <ul class="nav__list">
      ${MENU.map((m) => `
        <li><a class="nav__link" href="${m.href}" ${m.id === aktif ? 'aria-current="page"' : m.id === induk ? 'aria-current="true" data-induk' : ""}>
          <i data-icon="${m.ikon}"></i><span>${m.label}</span></a></li>`).join("")}
    </ul>
    <p class="nav__section nav__extra">Layanan lain</p>
    <ul class="nav__list nav__extra">
      ${MENU_LAIN.map((m) => `
        <li><a class="nav__link" href="${m.href}" ${m.id === aktif ? 'aria-current="page"' : ""}>
          <i data-icon="${m.ikon}"></i><span>${m.label}</span></a></li>`).join("")}
    </ul>
    <button class="nav__logout" type="button" data-logout><i data-icon="logout"></i><span>Keluar</span></button>`;
  document.querySelector(".app").prepend(nav);
  renderIcons(nav);
}

/* ---------- Dialog konfirmasi (pengganti confirm() bawaan) ---------- */
function konfirmasi({ judul, teks, labelYa = "Ya", labelBatal = "Batal" }) {
  return new Promise((resolve) => {
    const d = document.createElement("dialog");
    d.className = "dialog";
    d.setAttribute("aria-labelledby", "dlgTitle");
    d.innerHTML = `
      <div class="dialog__body">
        <h2 class="dialog__title" id="dlgTitle">${judul}</h2>
        <p class="dialog__text">${teks}</p>
        <div class="dialog__actions">
          <button class="btn btn--outline" value="batal" type="button">${labelBatal}</button>
          <button class="btn btn--primary" value="ya" type="button">${labelYa}</button>
        </div>
      </div>`;
    document.body.appendChild(d);
    const selesai = (hasil) => { d.close(); d.remove(); resolve(hasil); };
    d.querySelector('[value="batal"]').addEventListener("click", () => selesai(false));
    d.querySelector('[value="ya"]').addEventListener("click", () => selesai(true));
    d.addEventListener("cancel", (e) => { e.preventDefault(); selesai(false); }); // tombol Esc
    d.showModal();
    d.querySelector('[value="batal"]').focus();
  });
}

/* ---------- Inisialisasi bersama ---------- */
document.addEventListener("DOMContentLoaded", () => {
  renderNav(document.body.dataset.page, document.body.dataset.induk);

  // Pesan dari halaman sebelumnya (misalnya setelah KRS diajukan)
  const flash = sessionStorage.getItem("siakad_flash");
  if (flash) { sessionStorage.removeItem("siakad_flash"); setTimeout(() => showToast(flash, "success"), 300); }

  // Logout (tombol di nav & halaman akun)
  document.addEventListener("click", async (e) => {
    if (!e.target.closest("[data-logout]")) return;
    const ya = await konfirmasi({ judul: "Keluar dari SIAKAD?", teks: "Kamu perlu masuk lagi untuk membuka SIAKAD.", labelYa: "Keluar" });
    if (ya) { sessionStorage.clear(); location.href = "index.html"; }
  });

  // Notifikasi
  const btn = document.getElementById("notifBtn");
  const panel = document.getElementById("notifPanel");
  if (btn && panel) {
    panel.innerHTML = '<p class="notif__title">Notifikasi</p><ul>' +
      NOTIFIKASI.map((n) => `
        <li class="notif__item ${n.baru ? "is-new" : ""}">
          <span class="notif__bullet" aria-hidden="true"></span>
          <span>${n.judul}<span class="notif__time">${n.waktu}</span></span>
        </li>`).join("") + "</ul>";
    const tutup = () => { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const buka = panel.hidden;
      panel.hidden = !buka;
      btn.setAttribute("aria-expanded", String(buka));
      document.getElementById("notifDot")?.remove();
    });
    document.addEventListener("click", (e) => { if (!panel.contains(e.target)) tutup(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") tutup(); });
  }

  // Tautan ke halaman yang belum dibuat
  document.querySelectorAll("[data-soon]").forEach((el) =>
    el.addEventListener("click", (e) => { e.preventDefault(); showToast(`Halaman ${el.dataset.soon} sedang dikembangkan`); })
  );
});
