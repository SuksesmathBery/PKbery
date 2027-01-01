(() => {
  document.body.style.visibility = "hidden";

  if (!window.APP_CONFIG?.SUPABASE_URL ||
      !window.APP_CONFIG?.SUPABASE_ANON_KEY ||
      !window.supabase) {
    window.location.replace("login.html");
    return;
  }

  const client = window.supabase.createClient(
    APP_CONFIG.SUPABASE_URL,
    APP_CONFIG.SUPABASE_ANON_KEY
  );

  client.auth.getSession().then(({ data, error }) => {
    if (error || !data.session) {
      const next = encodeURIComponent(
        window.location.pathname.split("/").pop() || "index.html"
      );
      window.location.replace("login.html?next=" + next);
      return;
    }
    document.body.classList.add("auth-ready");
    document.body.style.visibility = "visible";
  });

  client.auth.onAuthStateChange((_event, session) => {
    if (!session) window.location.replace("login.html");
  });
})();