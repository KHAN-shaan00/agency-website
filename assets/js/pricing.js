/* pricing.js — CTA → contact form service + package pre-selection */

(function () {
  "use strict";

  // Map the pricing card's data-service to the form's Service Type dropdown values
  const SERVICE_MAP = {
    "Starter Website":            "Website",
    "Business Website":           "Website",
    "E-commerce Website":         "E-commerce",
    "Custom Web Application":     "Custom Web Application",
    "Mobile App Development":     "Mobile App",
  };

  document.querySelectorAll(".price-card__cta[data-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const service = btn.getAttribute("data-service");
      if (!service) return;

      try {
        // Save the exact package name for the Package dropdown
        sessionStorage.setItem("nf_selected_package", service);
        
        // Save the mapped service type for the Service dropdown
        sessionStorage.setItem(
          "nf_selected_service",
          SERVICE_MAP[service] || service
        );
      } catch (_) { /* storage blocked */ }
    });
  });
})();