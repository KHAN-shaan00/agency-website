/* portfolio.js — category filtering for project cards */

(function () {
  "use strict";

  const filters = document.querySelectorAll(".filter-btn");
  const cards   = document.querySelectorAll(".project-card");
  if (!filters.length || !cards.length) return;

  function applyFilter(filter) {
    cards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !match);
    });
  }

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.classList.contains("is-active")) return;

      filters.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");

      applyFilter(btn.dataset.filter);
    });
  });
})();