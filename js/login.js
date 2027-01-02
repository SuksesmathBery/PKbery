(() => {
  const form = document.getElementById("login-form");
  const emailInput = document.getElementById("login-email");
  const passwordInput = document.getElementById("login-password");
  const message = document.getElementById("login-message");
  const submit = document.getElementById("login-submit");
  const signupDialog = document.getElementById("signup-dialog");
  const signupOpen = document.getElementById("signup-open");
  const signupForm = document.getElementById("signup-form");
  const signupEmail = document.getElementById("signup-email");
  const signupPassword = document.getElementById("signup-password");
  const signupMessage = document.getElementById("signup-message");
  const signupSubmit = document.getElementById("signup-submit");
  const signupClose = document.getElementById("signup-close");


  document.querySelectorAll(".password-toggle").forEach(toggle => {
    toggle.addEventListener("click", () => {
      const target = document.getElementById(toggle.dataset.passwordTarget);
      if (!target) return;
      const showPassword = target.type === "password";
      target.type = showPassword ? "text" : "password";
      toggle.classList.toggle("is-visible", showPassword);
      toggle.setAttribute("aria-pressed", String(showPassword));
      toggle.setAttribute("aria-label", showPassword ? "Sembunyikan password" : "Tampilkan password");
    });
  });

  if (!window.APP_CONFIG?.SUPABASE_URL ||
      !window.APP_CONFIG?.SUPABASE_ANON_KEY ||
      !window.supabase) {
    message.textContent = "Konfigurasi layanan login belum tersedia.";
    submit.disabled = true;
    signupOpen.disabled = true;
    return;
  }

  const client = window.supabase.createClient(
    APP_CONFIG.SUPABASE_URL,
    APP_CONFIG.SUPABASE_ANON_KEY
  );

  const params = new URLSearchParams(window.location.search);
  const requestedNext = params.get("next") || "index.html";
  const allowedPages = ["index.html", "latihan.html", "simulasi.html",
    "dashboard.html", "riwayat.html", "premium.html"];
  const nextPage = allowedPages.includes(requestedNext) ? requestedNext : "index.html";

  client.auth.getSession().then(({ data }) => {
    if (data.session) window.location.replace(nextPage);
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    message.textContent = "Sedang memeriksa akun...";
    submit.disabled = true;
    const { error } = await client.auth.signInWithPassword({
      email: emailInput.value.trim(),
      password: passwordInput.value
    });
    if (error) {
      message.textContent = error.message;
      submit.disabled = false;
      return;
    }
    window.location.replace(nextPage);
  });

  signupOpen.addEventListener("click", () => {
    signupMessage.textContent = "";
    signupForm.reset();
    signupDialog.showModal();
    signupEmail.focus();
  });

  signupClose.addEventListener("click", () => signupDialog.close());

  signupDialog.addEventListener("click", event => {
    if (event.target === signupDialog) signupDialog.close();
  });

  signupForm.addEventListener("submit", async event => {
    event.preventDefault();
    signupMessage.textContent = "Sedang membuat akun...";
    signupSubmit.disabled = true;
    const { error } = await client.auth.signUp({
      email: signupEmail.value.trim(),
      password: signupPassword.value
    });
    signupMessage.textContent = error
      ? error.message
      : "Akun berhasil didaftarkan. Periksa email untuk konfirmasi, lalu masuk.";
    signupSubmit.disabled = false;
    if (!error) signupForm.reset();
  });
})();