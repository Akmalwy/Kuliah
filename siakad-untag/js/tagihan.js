/* =========================================================
   TAGIHAN KEUANGAN (S09)
   Tagihan per jenis, status lunas, total belum dibayar.
   Keadaan: memuat, terisi, kosong (tidak ada tagihan), galat.
   ========================================================= */
let filter = new URLSearchParams(location.search).get("filter") || "belum";
let siap = false;

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-filter]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.filter === filter));
    b.addEventListener("click", () => {
      filter = b.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      renderDaftar();
    });
  });
  muat();
});

async function muat() {
  const el = document.getElementById("tgList");
  const tot = document.getElementById("tgTotal");
  el.classList.remove("card");
  tampilMemuat(el, 3);
  tot.innerHTML = '<div class="skeleton skeleton--block"></div>';
  try {
    const data = await ambilData(() => Tagihan.semua(), 800);
    if (!data.length) {
      tot.innerHTML = '<p class="tagihan__total-label">Total belum dibayar</p><p class="tagihan__total">Rp 0</p>';
      el.classList.add("card");
      return tampilKosong(el, { ikon: "wallet", judul: "Tidak ada tagihan", teks: "Belum ada tagihan untuk akun kamu. Tagihan baru akan muncul di sini dan di Beranda." });
    }
    siap = true;
    renderTotal();
    renderDaftar();
  } catch {
    tot.innerHTML = '<p class="card__subtitle">Total tidak tersedia</p>';
    el.classList.add("card");
    tampilGalat(el, "Tagihan gagal dimuat", muat);
  }
}

function renderTotal() {
  const belum = Tagihan.belumLunas();
  const telat = belum.filter((t) => t.status === "terlambat");
  document.getElementById("tgTotal").innerHTML = `
    <p class="tagihan__total-label">Total belum dibayar</p>
    <p class="tagihan__total">${rupiah(Tagihan.totalBelum())}</p>
    <p class="card__subtitle">${belum.length ? `${belum.length} tagihan belum lunas` : "Semua tagihan sudah lunas"}</p>
    ${telat.length ? `<p class="note note--danger"><i data-icon="alert"></i>${telat.length} tagihan sudah lewat jatuh tempo. Segera bayar agar tidak terkena sanksi administrasi (contoh).</p>` : ""}`;
  renderIcons(document.getElementById("tgTotal"));
}

function renderDaftar() {
  if (!siap) return;
  const el = document.getElementById("tgList");
  el.classList.remove("card");
  el.removeAttribute("aria-busy");
  const list = Tagihan.semua().filter((t) => filter === "semua" || (filter === "lunas" ? t.status === "lunas" : t.status !== "lunas"));

  if (!list.length) {
    el.classList.add("card");
    return tampilKosong(el, filter === "belum"
      ? { ikon: "check", judul: "Tidak ada tagihan", teks: "Semua tagihan kamu sudah lunas. Riwayat pembayaran ada di tab Lunas." }
      : { ikon: "inbox", judul: "Belum ada pembayaran", teks: "Tagihan yang sudah dibayar akan tampil di sini." });
  }

  el.innerHTML = `<ul class="tg-list">${list.map((t) => {
    const st = STATUS_TAGIHAN[t.status];
    return `
      <li class="card tg-item tg-item--${t.status}">
        <div class="tg-item__top">
          <div>
            <p class="tg-item__meta">${t.jenis} · ${t.semester}</p>
            <h3 class="tg-item__name">${t.nama}</h3>
          </div>
          <span class="badge badge--${st.warna}">${st.label}</span>
        </div>
        <p class="tg-item__nominal">${rupiah(t.nominal)}</p>
        <p class="tg-item__date">${t.status === "lunas"
          ? `<i data-icon="check"></i>Dibayar ${tglIndo(t.dibayar.tanggal)} · ${t.dibayar.metode}`
          : `<i data-icon="clock"></i>Jatuh tempo ${tglIndo(t.jatuhTempo)}`}</p>
        <div class="tg-item__actions">
          <button class="btn btn--outline btn--sm" type="button" data-detail="${t.id}">Rincian</button>
          ${t.status !== "lunas" ? `<button class="btn btn--primary btn--sm" type="button" data-bayar="${t.id}">Bayar</button>` : ""}
        </div>
      </li>`;
  }).join("")}</ul>`;
  renderIcons(el);
  el.querySelectorAll("[data-detail]").forEach((b) => b.addEventListener("click", () => bukaDialog(b.dataset.detail, false)));
  el.querySelectorAll("[data-bayar]").forEach((b) => b.addEventListener("click", () => bukaDialog(b.dataset.bayar, true)));
}

/* Dialog rincian / pembayaran */
function bukaDialog(id, modeBayar) {
  const t = Tagihan.semua().find((x) => x.id === id);
  const d = document.createElement("dialog");
  d.className = "dialog";
  d.setAttribute("aria-labelledby", "tgDlgTitle");
  d.innerHTML = `
    <div class="dialog__body">
      <div class="dialog__head">
        <h2 class="dialog__title" id="tgDlgTitle">${modeBayar ? "Bayar tagihan" : "Rincian tagihan"}</h2>
        <button class="icon-btn" type="button" data-close aria-label="Tutup"><i data-icon="x"></i></button>
      </div>
      <p class="tg-item__meta">${t.jenis} · ${t.semester}</p>
      <p class="tg-dlg__name">${t.nama}</p>
      <dl class="datalist tg-dlg__rincian">
        ${t.rincian.map(([k, v]) => `<div><dt>${k}</dt><dd>${rupiah(v)}</dd></div>`).join("")}
        <div class="tg-dlg__total"><dt>Total</dt><dd>${rupiah(t.nominal)}</dd></div>
      </dl>
      ${t.status === "lunas" ? `
        <p class="note note--ok"><i data-icon="check"></i>Lunas pada ${tglIndo(t.dibayar.tanggal)} melalui ${t.dibayar.metode}</p>` : `
        <div class="tg-va">
          <p class="stat__label">Nomor virtual account (BNI)</p>
          <div class="tg-va__row">
            <p class="tg-va__no" id="vaNo">${t.va}</p>
            <button class="btn btn--outline btn--sm" type="button" id="salinVa">Salin</button>
          </div>
          <p class="field__hint">${t.status === "terlambat" ? `Sudah lewat jatuh tempo (${tglIndo(t.jatuhTempo)}). Segera bayar; nominal harus sama persis.` : `Bayar sebelum ${tglIndo(t.jatuhTempo)}. Nominal harus sama persis.`}</p>
        </div>
        ${modeBayar ? `
        <div class="demo-panel tg-demo">
          <h3>Simulasi pembayaran <span>khusus demo</span></h3>
          <p>Belum terhubung ke bank, jadi pembayaran berhasil disimulasikan.</p>
          <button class="btn btn--outline btn--sm" type="button" id="simBayar">Tandai sudah dibayar</button>
        </div>` : ""}`}
      <div class="dialog__actions" style="margin-top: var(--space-4)">
        <button class="btn btn--outline" type="button" data-close>Tutup</button>
      </div>
    </div>`;
  document.body.appendChild(d);
  renderIcons(d);
  const tutup = () => { d.close(); d.remove(); };
  d.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", tutup));
  d.addEventListener("cancel", (e) => { e.preventDefault(); tutup(); });

  d.querySelector("#salinVa")?.addEventListener("click", async () => {
    const no = t.va.replace(/\s/g, "");
    try { await navigator.clipboard.writeText(no); showToast("Nomor virtual account disalin", "success"); }
    catch { showToast(`Salin manual: ${no}`); }
  });
  d.querySelector("#simBayar")?.addEventListener("click", () => {
    Tagihan.tandaiLunas(t.id);
    tutup();
    renderTotal();
    renderDaftar();
    showToast(`${t.nama} tercatat lunas`, "info", {
      label: "Urungkan",
      onClick: () => { Tagihan.batalLunas(t.id); renderTotal(); renderDaftar(); },
    });
  });
  d.showModal();
}
