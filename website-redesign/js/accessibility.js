(function () {
  document.addEventListener("DOMContentLoaded", () => {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".hub-panel.open, .floating-search.open, .ctx-menu.open, .mobile-nav.open, .sheet.open").forEach((el) => {
          el.classList.remove("open");
        });
        document.querySelector(".sheet-backdrop")?.classList.remove("open");
        document.querySelector(".nav-toggle")?.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
        if (window.AHDemo?.state) {
          window.AHDemo.state.panel = null;
          window.AHDemo.renderAll();
        }
      }
    });

    const io = "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((en) => {
              if (en.isIntersecting) en.target.classList.add("in");
            });
          },
          { threshold: 0.12 }
        )
      : null;
    document.querySelectorAll(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
  });
})();
