(() => {
  const form = document.getElementById("login-form");
  const emailInput = document.getElementById("login-email");
  const passwordInput = document.getElementById("login-password");
  const message = document.getElementById("login-message");
  const submit = document.getElementById("login-submit");
  const signup = document.getElementById("signup-submit");

  if (!window.APP_CONFIG?.SUPABASE_URL ||
      !window.APP_CONFIG?.SUPABASE_ANON_KEY ||
      !window.supabase) {
    message.textContent = "Konfigurasi layanan login belum tersedia.";
    submit.disabled = true;
    signup.disabled = true;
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

  signup.addEventListener("click", async () => {
    message.textContent = "Sedang membuat akun...";
    signup.disabled = true;
    const { error } = await client.auth.signUp({
      email: emailInput.value.trim(),
      password: passwordInput.value
    });
    message.textContent = error
      ? error.message
      : "Akun berhasil didaftarkan. Periksa email untuk konfirmasi, lalu masuk.";
    signup.disabled = false;
  });
})();