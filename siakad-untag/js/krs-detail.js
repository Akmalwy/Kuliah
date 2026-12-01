/* =========================================================
   DETAIL MATA KULIAH DAN KELAS (S04)
   Prasyarat, kelas dan kuota, tombol Ambil atau Lepas kelas.
   Kelas yang tidak bisa diambil TIDAK memakai tombol disabled,
   tetapi diganti alasan yang jelas (pertemuan 6, alternatif 2 dan 3).
   ========================================================= */
const kode = new URLSearchParams(location.search).get("kode");
const mk = Krs.mk(kode);

document.addEventListener("DOMContentLoaded", () => {
  if (!mk) { location.replace("krs.html"); return; }
  document.title = `${mk.nama} | SIAKAD UNTAG Surabaya`;
  document.getElementById("mkNama").textContent = mk.nama;
  document.getElementById("mkMeta").textContent = `${mk.kode} · ${mk.sks} SKS · ${mk.sifat} · Semester ${KRS_INFO.semester}`;
  document.getElementById("mkDesc").textContent = mk.deskripsi;

  const pr = document.getElementById("mkPrasyarat");
  pr.innerHTML = mk.prasyarat.length
    ? mk.prasyarat.map((k) => {
        const lulus = SUDAH_LULUS.includes(k);
        return `<li class="${lulus ? "is-ok" : "is-lock"}"><i data-icon="${lulus ? "check" : "lock"}"></i>
          ${NAMA_MK_LAIN[k] || k} (${k}) <span class="badge badge--${lulus ? "success" : "danger"}">${lulus ? "Lulus" : "Belum lulus"}</span></li>`;
      }).join("")
    : '<li class="is-ok"><i data-icon="check"></i>Tidak ada prasyarat</li>';
  renderIcons(pr);

  renderKelas();
});

function renderKelas() {
  const d = Krs.ambil();
  const dipilih = d.pilihan[mk.kode];
  document.getElementById("sksInfo").innerHTML =
    `SKS terpilih saat ini: <strong>${Krs.totalSks(d)} / ${KRS_INFO.batasSks}</strong>`;

  const el = document.getElementById("kelasList");
  el.innerHTML = mk.kelas.map((k) => {
    const terisi = Krs.terisi(k, d);
    const persen = Math.round((terisi / k.kuota) * 100);
    const iniDipilih = dipilih === k.id;

    let aksi;
    if (iniDipilih) {
      aksi = Krs.bisaDiubah()
        ? `<button class="btn btn--outline btn--sm" type="button" data-lepas>Lepas kelas</button>`
        : `<p class="note note--info"><i data-icon="lock"></i>KRS sudah diajukan</p>`;
    } else {
      const err = Krs.cekAmbil(mk.kode, k.id, d);
      aksi = err
        ? `<p class="note note--warn"><i data-icon="${err.startsWith("Prasyarat") || err.startsWith("KRS") ? "lock" : "alert"}"></i>${escapeHtml(err)}</p>`
        : `<button class="btn btn--primary btn--sm" type="button" data-ambil="${k.id}">${dipilih ? "Pindah ke kelas ini" : "Ambil kelas"}</button>`;
    }

    return `
      <li class="card kelas ${iniDipilih ? "is-selected" : ""}">
        <div class="kelas__head">
          <h3 class="kelas__name">Kelas ${k.nama}</h3>
          ${iniDipilih ? '<span class="badge badge--success"><i data-icon="check"></i>Dipilih</span>' : ""}
        </div>
        <p class="kelas__row"><i data-icon="clock"></i>${jadwalKelas(k)}</p>
        <p class="kelas__row"><i data-icon="pin"></i>Ruang ${k.ruang}</p>
        <p class="kelas__row"><i data-icon="user"></i>${k.dosen}</p>
        <div class="kuota">
          <div class="kuota__label"><span>Kuota</span><span>${terisi} / ${k.kuota}</span></div>
          <div class="progress progress--sm ${persen >= 100 ? "is-full" : persen >= 85 ? "is-high" : ""}"><span class="progress__fill" style="width:${persen}%"></span></div>
        </div>
        <div class="kelas__action">${aksi}</div>
      </li>`;
  }).join("");
  renderIcons(el);

  el.querySelectorAll("[data-ambil]").forEach((b) => b.addEventListener("click", () => ambil(b.dataset.ambil)));
  el.querySelector("[data-lepas]")?.addEventListener("click", lepas);
}

function ambil(kelasId) {
  const hasil = Krs.ambilKelas(mk.kode, kelasId);
  if (!hasil.ok) return showToast(hasil.pesan, "error");
  const nama = Krs.kelas(kelasId).kelas.nama;
  renderKelas();
  showToast(`${mk.nama} kelas ${nama} ditambahkan ke KRS`, "info", {
    label: "Urungkan",
    onClick: () => { Krs.kembalikan(mk.kode, hasil.sebelumnya); renderKelas(); },
  });
}

function lepas() {
  const sebelumnya = Krs.lepasKelas(mk.kode);
  renderKelas();
  showToast(`${mk.nama} dilepas dari KRS`, "info", {
    label: "Urungkan",
    onClick: () => { Krs.kembalikan(mk.kode, sebelumnya); renderKelas(); },
  });
}
