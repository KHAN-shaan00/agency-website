/* services.js — service card → contact form pre-selection */

(function () {
  "use strict";

  document.querySelectorAll(".service-card").forEach((card) => {
    const cta = card.querySelector(".service-card__cta");
    if (!cta) return;
    
    // Use the data-service attribute we added to the HTML
    const serviceType = cta.getAttribute("data-service");
    if (!serviceType) return;

    cta.addEventListener("click", () => {
      try {
        sessionStorage.setItem("nf_selected_service", serviceType);
        // Clear out any previously selected package so it doesn't mismatch
        sessionStorage.removeItem("nf_selected_package");
      } catch (_) { /* storage blocked */ }
    });
  });
})();