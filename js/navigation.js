(() => {
  const toggle = document.getElementById("menu-toggle");
  const close = document.getElementById("menu-close");
  const overlay = document.getElementById("menu-overlay");
  const menu = document.getElementById("side-menu");
  const tour = document.getElementById("tour-overlay");
  const explore = document.getElementById("explore-trigger");

  const adminLink = document.getElementById("admin-menu-link");
  if (adminLink && window.APP_CONFIG && window.supabase) {
    const client = window.supabase.createClient(APP_CONFIG.SUPABASE_URL, APP_CONFIG.SUPABASE_ANON_KEY);
    client.auth.getUser().then(({data, error}) => {
      const meta = data?.user?.app_metadata || {};
      if (!error && (meta.role === "admin" || meta.is_admin === true)) adminLink.hidden = false;
    }).catch(() => {});
  }

  if (!toggle || !close || !overlay || !menu) return;

  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    menu.setAttribute("aria-hidden", String(!open));
  }

  function endTour() {
    document.body.classList.remove("tour-active");
    if (tour) tour.setAttribute("aria-hidden", "true");
  }

  function positionSpotlight() {
    if (!toggle || !tour) return;
    const rect = toggle.getBoundingClientRect();
    tour.style.setProperty("--spot-x", `${rect.left + rect.width / 2}px`);
    tour.style.setProperty("--spot-y", `${rect.top + rect.height / 2}px`);
  }

  if (explore) {
    explore.addEventListener("click", () => {
      positionSpotlight();
      document.body.classList.add("tour-active");
      if (tour) tour.setAttribute("aria-hidden", "false");
    });
  }

  window.addEventListener("resize", () => {
    if (document.body.classList.contains("tour-active")) positionSpotlight();
  });

  toggle.addEventListener("click", () => {
    endTour();
    setMenu(!document.body.classList.contains("menu-open"));
  });

  close.addEventListener("click", () => setMenu(false));
  overlay.addEventListener("click", () => setMenu(false));
  menu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      endTour();
      setMenu(false);
    }
  });
})();