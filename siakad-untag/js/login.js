/* =========================================================
   MASUK (S01)
   - validasi input kosong / format
   - cek akun ke data contoh
   - keadaan memuat dan galat
   - tampilkan / sembunyikan password
   - dialog lupa password
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  if (sessionStorage.getItem("siakad_user")) { location.href = "beranda.html"; return; }

  const form = document.getElementById("loginForm");
  const username = document.getElementById("username");
  const password = document.getElementById("password");
  const alertBox = document.getElementById("loginAlert");
  const submitBtn = document.getElementById("submitBtn");

  function setError(input, pesan) {
    const err = document.getElementById(input.id + "Error");
    input.setAttribute("aria-invalid", pesan ? "true" : "false");
    err.classList.toggle("is-visible", Boolean(pesan));
    err.querySelector("span").textContent = pesan || "";
  }

  [username, password].forEach((input) =>
    input.addEventListener("input", () => { setError(input, ""); alertBox.hidden = true; })
  );

  // Tampilkan / sembunyikan password
  const toggle = document.getElementById("togglePass");
  toggle.addEventListener("click", () => {
    const tampil = password.type === "password";
    password.type = tampil ? "text" : "password";
    toggle.setAttribute("aria-pressed", String(tampil));
    toggle.setAttribute("aria-label", tampil ? "Sembunyikan password" : "Tampilkan password");
    toggle.innerHTML = `<i data-icon="${tampil ? "eye-off" : "eye"}"></i>`;
    renderIcons(toggle);
  });

  function setLoading(aktif) {
    submitBtn.disabled = aktif;
    submitBtn.classList.toggle("is-loading", aktif);
    submitBtn.innerHTML = aktif
      ? '<span class="spinner" aria-hidden="true"></span><span>Memproses...</span>'
      : '<span>Masuk</span><i data-icon="arrow-right"></i>';
    renderIcons(submitBtn);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    alertBox.hidden = true;
    const u = username.value.trim();
    const p = password.value;
    let valid = true;

    if (!u) { setError(username, "Username wajib diisi"); valid = false; }
    else if (!/^\d+$/.test(u)) { setError(username, "Username hanya berisi angka (NIM / NIDN / NIP)"); valid = false; }
    if (!p) { setError(password, "Password wajib diisi"); valid = false; }
    if (!valid) { form.querySelector('[aria-invalid="true"]').focus(); return; }

    setLoading(true);
    setTimeout(() => {
      const cocok = AKUN.find((a) => a.username === u && a.password === p);
      if (cocok) {
        sessionStorage.setItem("siakad_user", u);
        location.href = "beranda.html";
        return;
      }
      setLoading(false);
      alertBox.hidden = false;
      alertBox.classList.remove("is-shaking"); void alertBox.offsetWidth; alertBox.classList.add("is-shaking");
      username.setAttribute("aria-invalid", "true");
      password.setAttribute("aria-invalid", "true");
      password.value = "";
      password.focus();
    }, 800);
  });

  /* ---------- Dialog lupa password ---------- */
  const dialog = document.getElementById("forgotDialog");
  const email = document.getElementById("email");
  document.getElementById("forgotBtn").addEventListener("click", () => { setError(email, ""); dialog.showModal(); });
  dialog.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => dialog.close()));
  email.addEventListener("input", () => setError(email, ""));

  document.getElementById("forgotForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = email.value.trim();
    if (!v) return setError(email, "Email wajib diisi"), email.focus();
    if (!/^\S+@\S+\.\S+$/.test(v)) return setError(email, "Format email belum benar, contoh: nama@untag-sby.ac.id"), email.focus();
    dialog.close();
    showToast("Tautan reset password dikirim ke " + v, "success");
  });
});
