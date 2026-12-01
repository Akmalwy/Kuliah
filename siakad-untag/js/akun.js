/* =========================================================
   BIODATA DAN AKUN (S10)
   Data diri, ubah foto, ganti kata sandi (dengan galat validasi), Keluar.
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const m = MAHASISWA;
  const set = (id, teks) => (document.getElementById(id).textContent = teks);
  set("avatar", m.inisial);
  set("nama", m.nama);
  set("prodi", `${m.prodi} · Angkatan ${m.angkatan}`);
  set("nim", `NIM ${m.nim}`);
  set("status", `Mahasiswa ${m.status}`);

  const isi = (id, data) =>
    (document.getElementById(id).innerHTML = data.map(([k, v]) => `<div><dt>${k}</dt><dd>${escapeHtml(v)}</dd></div>`).join(""));
  isi("infoAkademik", [["Semester", m.semester], ["IPK", formatIpk(m.ipk)], ["SKS lulus", m.sksTotal], ...m.akademik]);
  isi("infoPribadi", m.pribadi);

  /* ---------- Ubah foto (pratinjau di browser) ---------- */
  document.getElementById("fotoInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) return showToast("Format foto harus JPG atau PNG", "error");
    if (file.size > 2 * 1024 * 1024) return showToast("Ukuran foto melebihi 2 MB", "error");
    const img = document.createElement("img");
    img.alt = "";
    img.src = URL.createObjectURL(file);
    const av = document.getElementById("avatar");
    av.textContent = "";
    av.appendChild(img);
    showToast("Foto profil diperbarui", "success");
  });

  /* ---------- Ganti kata sandi ---------- */
  const dialog = document.getElementById("sandiDialog");
  const form = document.getElementById("sandiForm");
  const lama = document.getElementById("sandiLama");
  const baru = document.getElementById("sandiBaru");
  const ulang = document.getElementById("sandiUlang");

  const setError = (input, pesan) => {
    const err = document.getElementById(input.id + "Error");
    input.setAttribute("aria-invalid", pesan ? "true" : "false");
    err.classList.toggle("is-visible", Boolean(pesan));
    err.querySelector("span").textContent = pesan || "";
  };
  [lama, baru, ulang].forEach((i) => i.addEventListener("input", () => setError(i, "")));

  document.getElementById("gantiSandiBtn").addEventListener("click", () => {
    form.reset();
    [lama, baru, ulang].forEach((i) => setError(i, ""));
    dialog.showModal();
  });
  dialog.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => dialog.close()));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const akun = AKUN.find((a) => a.username === sessionStorage.getItem("siakad_user"));
    let ok = true;

    if (!lama.value) { setError(lama, "Kata sandi lama wajib diisi"); ok = false; }
    else if (akun && lama.value !== akun.password) { setError(lama, "Kata sandi lama tidak sesuai"); ok = false; }

    if (baru.value.length < 8) { setError(baru, "Kata sandi baru minimal 8 karakter"); ok = false; }
    else if (!/[a-zA-Z]/.test(baru.value) || !/\d/.test(baru.value)) { setError(baru, "Gunakan kombinasi huruf dan angka"); ok = false; }
    else if (baru.value === lama.value) { setError(baru, "Kata sandi baru harus berbeda dari yang lama"); ok = false; }

    if (ulang.value !== baru.value) { setError(ulang, "Kata sandi tidak sama"); ok = false; }

    if (!ok) { form.querySelector('[aria-invalid="true"]').focus(); return; }

    if (akun) akun.password = baru.value; // simulasi; hilang saat halaman dimuat ulang
    dialog.close();
    showToast("Kata sandi berhasil diganti", "success");
  });
});
