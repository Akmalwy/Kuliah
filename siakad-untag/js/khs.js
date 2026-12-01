/* =========================================================
   KARTU HASIL STUDI (S08)
   Pilih semester, nilai huruf dan angka, IPS dan IPK.
   Keadaan: memuat, terisi, kosong (nilai belum keluar), galat.
   ========================================================= */
const fmt2 = (n) => n.toFixed(2).replace(".", ",");
let semesterAktif = new URLSearchParams(location.search).get("semester") || Nilai.terakhirAdaNilai().id;

document.addEventListener("DOMContentLoaded", () => {
  const k = Nilai.kumulatif();
  document.getElementById("khsSub").textContent = `IPK ${fmt2(k.ipk)} · ${k.sks} SKS lulus`;

  const sel = document.getElementById("semesterSelect");
  sel.innerHTML = [...KHS].reverse().map((s) =>
    `<option value="${s.id}">Semester ${s.ke} · ${s.nama}${s.mk.length ? "" : " (nilai belum keluar)"}</option>`).join("");
  sel.value = semesterAktif;
  sel.addEventListener("change", () => {
    semesterAktif = sel.value;
    history.replaceState(null, "", `?semester=${semesterAktif}${KEADAAN ? `&keadaan=${KEADAAN}` : ""}`);
    muat();
  });

  document.getElementById("skalaBody").innerHTML = SKALA_NILAI.map((s, i) =>
    `<tr><td><span class="badge badge--${WARNA_HURUF[s.huruf]}">${s.huruf}</span></td>
      <td>${i === 0 ? `&ge; ${s.min}` : `${s.min} - ${SKALA_NILAI[i - 1].min - 1}`}</td><td>${fmt2(s.mutu)}</td></tr>`).join("");

  document.getElementById("cetakBtn").addEventListener("click", () => window.print());
  muat();
});

async function muat() {
  const el = document.getElementById("nilaiList");
  const sum = document.getElementById("khsSum");
  const sem = Nilai.semester(semesterAktif);
  document.getElementById("printInfo").textContent =
    `${MAHASISWA.nama} · NIM ${MAHASISWA.nim} · ${MAHASISWA.prodi} · Semester ${sem.ke} (${sem.nama})`;
  renderTren();
  tampilMemuat(el, 4);
  sum.innerHTML = '<div class="skeleton skeleton--block"></div>';
  document.getElementById("jumlahMk").textContent = "";

  try {
    const data = await ambilData(() => sem.mk);
    const k = Nilai.kumulatif(sem.ke);
    if (!data.length) {
      document.getElementById("cetakBtn").hidden = true;
      sum.innerHTML = `
        <div class="khs-sum__grid">
          <div><p class="stat__label">IPS semester ini</p><p class="khs-sum__big">-</p></div>
          <div><p class="stat__label">IPK sementara</p><p class="khs-sum__val">${fmt2(k.ipk)}</p></div>
          <div><p class="stat__label">SKS lulus</p><p class="khs-sum__val">${k.sks}</p></div>
        </div>`;
      return tampilKosong(el, {
        ikon: "award",
        judul: "Nilai semester ini belum keluar",
        teks: "Nilai diumumkan setelah UAS dan input nilai dosen selesai (contoh: pertengahan Januari 2027).",
        aksi: { label: "Lihat semester sebelumnya", href: `khs.html?semester=${Nilai.terakhirAdaNilai().id}` },
      });
    }
    document.getElementById("cetakBtn").hidden = false;
    const r = Nilai.rekapSemester(sem);
    renderRingkasan(r, k, sem);
    renderNilai(r);
  } catch {
    sum.innerHTML = '<p class="card__subtitle">Ringkasan tidak tersedia</p>';
    tampilGalat(el, "Nilai gagal dimuat", muat);
  }
}

function renderRingkasan(r, k, sem) {
  // Bandingkan IPS dengan semester sebelumnya
  const prev = KHS.find((s) => s.ke === sem.ke - 1 && s.mk.length);
  const selisih = prev ? r.ips - Nilai.rekapSemester(prev).ips : null;
  const tren = selisih === null ? ""
    : `<p class="khs-sum__delta ${selisih >= 0 ? "is-up" : "is-down"}">${selisih >= 0 ? "▲" : "▼"} ${fmt2(Math.abs(selisih))} dari semester ${sem.ke - 1}</p>`;
  document.getElementById("khsSum").innerHTML = `
    <h2 class="sr-only">Ringkasan semester</h2>
    <div class="khs-sum__grid">
      <div class="khs-sum__ips"><p class="stat__label">IPS semester ${sem.ke}</p><p class="khs-sum__big">${fmt2(r.ips)}</p>${tren}</div>
      <div><p class="stat__label">SKS semester</p><p class="khs-sum__val">${r.sks}</p></div>
      <div><p class="stat__label">IPK s.d. semester ${sem.ke}</p><p class="khs-sum__val">${fmt2(k.ipk)}</p></div>
      <div><p class="stat__label">SKS kumulatif</p><p class="khs-sum__val">${k.sks}</p></div>
    </div>`;
}

function renderNilai(r) {
  const el = document.getElementById("nilaiList");
  el.removeAttribute("aria-busy");
  document.getElementById("jumlahMk").textContent = `${r.mk.length} MK · ${r.sks} SKS`;
  el.innerHTML = `
    <table class="table table--nilai">
      <thead><tr><th scope="col">Kode</th><th scope="col">Mata kuliah</th><th scope="col" class="num">SKS</th>
        <th scope="col" class="num">Angka</th><th scope="col" class="num">Huruf</th><th scope="col" class="num">Bobot</th></tr></thead>
      <tbody>
        ${r.mk.map((m) => `
          <tr>
            <td data-label="Kode">${m.kode}</td>
            <td data-label="Mata kuliah" class="table__name">${m.nama}</td>
            <td data-label="SKS" class="num">${m.sks}</td>
            <td data-label="Angka" class="num">${m.angka}</td>
            <td data-label="Huruf" class="num"><span class="nilai-huruf nilai-huruf--${WARNA_HURUF[m.huruf]}">${m.huruf}</span></td>
            <td data-label="Bobot" class="num">${fmt2(m.bobot)}</td>
          </tr>`).join("")}
      </tbody>
      <tfoot><tr><th scope="row" colspan="2">Jumlah</th><td class="num">${r.sks}</td><td></td><td class="num">IPS ${fmt2(r.ips)}</td><td class="num">${fmt2(r.bobot)}</td></tr></tfoot>
    </table>`;
}

/* Grafik batang IPS per semester (CSS, tanpa pustaka) */
function renderTren() {
  const ada = KHS.filter((s) => s.mk.length);
  const el = document.getElementById("trend");
  el.innerHTML = `
    <ol class="trend" aria-label="IPS per semester">
      ${ada.map((s) => {
        const ips = Nilai.rekapSemester(s).ips;
        const tinggi = Math.max(8, (ips - 3) * 100); // sumbu mulai dari 3,00
        return `<li class="trend__item ${s.id === semesterAktif ? "is-active" : ""}">
          <span class="trend__track"><span class="trend__val">${fmt2(ips)}</span><span class="trend__bar" style="height:${tinggi}%"></span></span>
          <span class="trend__label">Smt ${s.ke}</span>
        </li>`;
      }).join("")}
    </ol>
    <p class="trend__note">Sumbu dimulai dari 3,00 agar perbedaan terlihat.</p>`;
}
