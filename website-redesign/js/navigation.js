(function () {
  const header = () => document.querySelector(".site-header");
  const toggle = () => document.querySelector(".nav-toggle");
  const mobile = () => document.querySelector(".mobile-nav");

  const sections = [
    ["demo", "Product"],
    ["features", "Features"],
    ["apps", "Apps"],
    ["ai", "Aspera AI"],
    ["mission", "Open Source"],
    ["faq", "FAQ"],
  ];

  function onScroll() {
    const h = header();
    if (!h) return;
    h.classList.toggle("scrolled", window.scrollY > 24);
    const spy = [...document.querySelectorAll("main section[id]")];
    let current = "";
    const y = window.scrollY + 120;
    spy.forEach((s) => {
      if (s.offsetTop <= y) current = s.id;
    });
    document.querySelectorAll(".nav-center a, .mobile-nav a[data-spy]").forEach((a) => {
      const href = a.getAttribute("href") || "";
      a.classList.toggle("active", href === "#" + current);
    });
  }

  function closeMobile() {
    mobile()?.classList.remove("open");
    toggle()?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  document.addEventListener("DOMContentLoaded", () => {
    toggle()?.addEventListener("click", () => {
      const open = mobile()?.classList.toggle("open");
      toggle()?.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    mobile()?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMobile));
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href")?.slice(1);
        const el = id && document.getElementById(id);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: "smooth" });
          history.pushState(null, "", "#" + id);
        }
      });
    });
  });

  window.AHNav = { sections, closeMobile };
})();
