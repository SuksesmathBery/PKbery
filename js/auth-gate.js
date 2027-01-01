(() => {
  const loginUrl = "login.html";
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  if (!window.APP_CONFIG?.SUPABASE_URL ||
      !window.APP_CONFIG?.SUPABASE_ANON_KEY ||
      !window.supabase) {
    window.location.replace(loginUrl);
    return;
  }

  const client = window.supabase.createClient(
    APP_CONFIG.SUPABASE_URL,
    APP_CONFIG.SUPABASE_ANON_KEY
  );

  client.auth.getSession()
    .then(({ data, error }) => {
      if (error || !data?.session) {
        const next = encodeURIComponent(currentPage);
        window.location.replace(loginUrl + "?next=" + next);
        return;
      }

      // Reveal the page only after the existing session is confirmed.
      document.body.classList.add("auth-ready");
      document.body.style.visibility = "visible";

      // Subscribe only after getSession resolves, avoiding a race with
      // Supabase's initial session event.
      client.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT" || !session) {
          window.location.replace(loginUrl);
        }
      });
    })
    .catch(() => {
      window.location.replace(loginUrl);
    });
})();