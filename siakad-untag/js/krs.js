/* =========================================================
   PENGISIAN KRS (S03)
   Daftar mata kuliah, SKS terpilih, penanda bentrok, Ajukan.
   Keadaan: memuat, terisi, kosong (periode belum dibuka), galat.
   ========================================================= */
let filterAktif = "semua";
let dataSiap = false;

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("krsSemester").textContent = `${KRS_INFO.semester} · ditutup ${KRS_INFO.tutup}`;
  document.getElementById("sksBatas").textContent = KRS_INFO.batasSks;

  document.getElementById("cari").addEventListener("input", renderDaftar);
  document.querySelectorAll(".chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", "false"));
      chip.setAttribute("aria-pressed", "true");
      filterAktif = chip.dataset.filter;
      renderDaftar();
    })
  );
  document.getElementById("ajukanBtn").addEventListener("click", ajukan);

  muat();
});

async function muat() {
  const el = document.getElementById("mkList");
  tampilMemuat(el, 4);
  document.querySelector(".krs__tools").hidden = false;
  try {
    const daftar = await ambilData(() => MATA_KULIAH);
    if (!daftar.length) {
      document.querySelector(".krs__tools").hidden = true;
      document.querySelector(".krs__summary").hidden = true;
      el.classList.add("card");
      return tampilKosong(el, {
        ikon: "calendar",
        judul: "Periode KRS belum dibuka",
        teks: `Pengisian KRS semester ${KRS_INFO.semester} dibuka pada ${KRS_INFO.periode}. Kamu akan mendapat notifikasi saat periode dimulai.`,
        aksi: { label: "Kembali ke Beranda", href: "beranda.html" },
      });
    }
    dataSiap = true;
    renderSemua();
  } catch {
    tampilGalat(el, "Daftar mata kuliah gagal dimuat", muat);
  }
}

function renderSemua() {
  renderBanner();
  renderDaftar();
  renderRingkasan();
}

/* ---------- Banner status (sudah diajukan / ditolak) ---------- */
function renderBanner() {
  const d = Krs.ambil();
  const el = document.getElementById("krsBanner");
  const pesan = {
    menunggu: ["warning", "KRS sudah diajukan dan menunggu persetujuan dosen wali. Daftar tidak bisa diubah.", "Lihat status"],
    disetujui: ["success", "KRS sudah disetujui dosen wali.", "Lihat dan cetak KRS"],
    ditolak: ["danger", `Dosen wali meminta perbaikan: "${d.catatan || "-"}". Ubah pilihan lalu ajukan lagi.`, "Lihat status"],
  }[d.status];
  el.innerHTML = pesan
    ? `<div class="banner banner--${pesan[0]}" role="status"><i data-icon="${pesan[0] === "success" ? "check" : "alert"}"></i>
        <p>${escapeHtml(pesan[1])} <a href="krs-status.html">${pesan[2]}</a></p></div>`
    : "";
  renderIcons(el);
}

/* ---------- Daftar mata kuliah ---------- */
function statusMk(mk, d) {
  const id = d.pilihan[mk.kode];
  if (id) {
    const k = mk.kelas.find((x) => x.id === id);
    return { kelas: "is-selected", html: `<span class="mk-card__state mk-card__state--ok"><i data-icon="check"></i>Kelas ${k.nama} · ${HARI_PENDEK[k.hari]} ${k.mulai.replace(":", ".")}-${k.selesai.replace(":", ".")}</span>` };
  }
  const kurang = Krs.prasyaratKurang(mk);
  if (kurang.length) {
    return { kelas: "is-locked", html: `<span class="mk-card__state mk-card__state--lock"><i data-icon="lock"></i>Prasyarat belum lulus: ${kurang.map((k) => NAMA_MK_LAIN[k] || k).join(", ")}</span>` };
  }
  const tersedia = mk.kelas.filter((k) => !Krs.penuh(k, d) && !Krs.bentrokDengan(k, mk.kode, d));
  if (!tersedia.length) {
    const adaBentrok = mk.kelas.find((k) => Krs.bentrokDengan(k, mk.kode, d));
    const b = adaBentrok && Krs.bentrokDengan(adaBentrok, mk.kode, d);
    return { kelas: "is-warning", html: `<span class="mk-card__state mk-card__state--warn"><i data-icon="alert"></i>${b ? `Bentrok dengan ${b.mk.nama}` : "Semua kelas penuh"}</span>` };
  }
  return { kelas: "", html: `<span class="mk-card__state">${tersedia.length} dari ${mk.kelas.length} kelas tersedia</span>` };
}

function renderDaftar() {
  if (!dataSiap) return;
  const d = Krs.ambil();
  const q = document.getElementById("cari").value.trim().toLowerCase();
  const el = document.getElementById("mkList");

  const daftar = MATA_KULIAH.filter((mk) => {
    if (filterAktif === "dipilih" && !d.pilihan[mk.kode]) return false;
    if (["Wajib", "Pilihan"].includes(filterAktif) && mk.sifat !== filterAktif) return false;
    return !q || mk.nama.toLowerCase().includes(q) || mk.kode.toLowerCase().includes(q);
  });

  if (!daftar.length) {
    return tampilKosong(el, filterAktif === "dipilih" && !q
      ? { ikon: "inbox", judul: "Belum ada mata kuliah dipilih", teks: "Pilih mata kuliah dari daftar, lalu ambil salah satu kelasnya." }
      : { ikon: "search", judul: "Tidak ada mata kuliah yang cocok", teks: "Coba kata kunci lain atau ubah saringan." });
  }

  el.removeAttribute("aria-busy");
  el.innerHTML = `<ul class="mk-list">${daftar.map((mk) => {
    const s = statusMk(mk, d);
    return `
      <li><a class="mk-card ${s.kelas}" href="krs-detail.html?kode=${mk.kode}">
        <div class="mk-card__main">
          <p class="mk-card__meta">${mk.kode} · ${mk.sks} SKS <span class="badge badge--${mk.sifat === "Wajib" ? "danger" : "neutral"}">${mk.sifat}</span></p>
          <h3 class="mk-card__name">${mk.nama}</h3>
          ${s.html}
        </div>
        <i data-icon="chevron-right"></i>
      </a></li>`;
  }).join("")}</ul>`;
  renderIcons(el);
}

/* ---------- Ringkasan & tombol Ajukan ---------- */
function renderRingkasan() {
  const d = Krs.ambil();
  const terpilih = Krs.terpilih(d);
  const total = Krs.totalSks(d);
  const persen = Math.min(100, (total / KRS_INFO.batasSks) * 100);

  document.getElementById("sksDipilih").textContent = total;
  document.getElementById("mkDipilih").textContent = `${terpilih.length} mata kuliah`;
  document.getElementById("sksFill").style.width = persen + "%";
  const bar = document.getElementById("sksBar");
  bar.setAttribute("aria-valuemax", KRS_INFO.batasSks);
  bar.setAttribute("aria-valuenow", total);
  bar.setAttribute("aria-valuetext", `${total} dari ${KRS_INFO.batasSks} SKS`);

  document.getElementById("summaryList").innerHTML = terpilih.map((x) =>
    `<li><span>${x.mk.nama} <small>Kelas ${x.kelas.nama}</small></span><span>${x.mk.sks}</span></li>`).join("");

  // Pengingat mata kuliah wajib yang belum dipilih (bukan galat, hanya informasi)
  const wajibBelum = MATA_KULIAH.filter((m) => m.sifat === "Wajib" && !d.pilihan[m.kode]);
  const info = document.getElementById("wajibInfo");
  info.hidden = !wajibBelum.length || !Krs.bisaDiubah();
  info.textContent = `${wajibBelum.length} mata kuliah wajib belum dipilih.`;

  const btn = document.getElementById("ajukanBtn");
  const bisa = Krs.bisaDiubah();
  btn.textContent = bisa ? (d.status === "ditolak" ? "Ajukan ulang KRS" : "Ajukan KRS") : "Lihat status KRS";
  btn.classList.toggle("btn--primary", bisa);
  btn.classList.toggle("btn--outline", !bisa);
}

async function ajukan() {
  const d = Krs.ambil();
  if (!Krs.bisaDiubah()) { location.href = "krs-status.html"; return; }

  // Tombol tetap aktif; pemeriksaan dilakukan saat ditekan (pertemuan 6)
  const terpilih = Krs.terpilih(d);
  if (!terpilih.length) return showToast("Pilih minimal satu mata kuliah sebelum mengajukan KRS", "error");

  const wajibBelum = MATA_KULIAH.filter((m) => m.sifat === "Wajib" && !d.pilihan[m.kode]).length;
  const ya = await konfirmasi({
    judul: "Ajukan KRS ke dosen wali?",
    teks: `${terpilih.length} mata kuliah, ${Krs.totalSks(d)} SKS akan dikirim ke dosen wali (${KRS_INFO.dosenWali}).` +
      (wajibBelum ? ` <strong>${wajibBelum} mata kuliah wajib belum dipilih.</strong>` : "") +
      " Setelah diajukan, pilihan tidak bisa diubah kecuali pengajuan dibatalkan.",
    labelYa: "Ajukan",
    labelBatal: "Periksa lagi",
  });
  if (!ya) return;

  const btn = document.getElementById("ajukanBtn");
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>Mengirim...';
  setTimeout(() => {
    Krs.ajukan();
    sessionStorage.setItem("siakad_flash", "KRS berhasil diajukan ke dosen wali");
    location.href = "krs-status.html";
  }, 900);
}
