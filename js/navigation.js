(() => {
  const toggle = document.getElementById("menu-toggle");
  const close = document.getElementById("menu-close");
  const overlay = document.getElementById("menu-overlay");
  const menu = document.getElementById("side-menu");

  if (!toggle || !close || !overlay || !menu) return;

  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    menu.setAttribute("aria-hidden", String(!open));
  }

  toggle.addEventListener("click", () => {
    setMenu(!document.body.classList.contains("menu-open"));
  });

  close.addEventListener("click", () => setMenu(false));
  overlay.addEventListener("click", () => setMenu(false));

  menu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setMenu(false);
  });
})();