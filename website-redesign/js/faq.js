(function () {
  function render() {
    const host = document.getElementById("faq-list");
    if (!host || !window.AH_FAQ) return;
    const q = (document.getElementById("faq-search")?.value || "").toLowerCase();
    const cat = document.querySelector(".faq-cats .chip.active")?.dataset.cat || "all";
    const items = AH_FAQ.filter((f) => {
      if (cat !== "all" && f.cat !== cat) return false;
      if (!q) return true;
      return (f.q + " " + f.a).toLowerCase().includes(q);
    });
    if (!items.length) {
      host.innerHTML = `<p class="lede">No matching questions. Try another keyword.</p>`;
      return;
    }
    host.innerHTML = items
      .map(
        (f) => `
      <details class="faq-item" id="faq-${f.id}">
        <summary>${f.q}</summary>
        <div class="ans">${f.a}</div>
      </details>`
      )
      .join("");
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("faq-search")?.addEventListener("input", render);
    document.querySelectorAll(".faq-cats .chip").forEach((c) => {
      c.addEventListener("click", () => {
        document.querySelectorAll(".faq-cats .chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        render();
      });
    });
    document.getElementById("faq-expand")?.addEventListener("click", () => {
      document.querySelectorAll("#faq-list details").forEach((d) => (d.open = true));
    });
    document.getElementById("faq-collapse")?.addEventListener("click", () => {
      document.querySelectorAll("#faq-list details").forEach((d) => (d.open = false));
    });
    render();
  });
})();
