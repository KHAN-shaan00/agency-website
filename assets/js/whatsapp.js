/* whatsapp.js — Footer year, safe links, and WhatsApp helpers */

(function () {
  "use strict";

  // 1. Automatically set the current year in the footer
  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Ensure all WhatsApp links open safely in a new tab
  document.querySelectorAll('a[href*="wa.me"]').forEach((a) => {
    if (!a.target) a.target = "_blank";
    a.rel = a.rel ? a.rel : "noopener noreferrer";
  });

  // 3. Expose a global helper to format and open WhatsApp messages
  // This is used by form.js if Formspree fails or if you want a direct chat
  window.NorthframeWhatsApp = {
    // Replace this with your actual WhatsApp number (include country code, no + or spaces)
    number: "910000000000", 
    
    send: function (data) {
      // Build a nicely formatted message
      const lines = [
        `Hi! New project enquiry from your website.`,
        ``,
        `Name: ${data.name || "-"}`,
        `Email: ${data.email || "-"}`,
        `Phone: ${data.phone || "-"}`,
        data.business ? `Business: ${data.business}` : null,
        `Service: ${data.service || "-"}`,
        data.package ? `Package: ${data.package}` : null,
        data.budget ? `Budget: ${data.budget}` : null,
        ``,
        `Project Details:`,
        data.message || "-"
      ].filter(Boolean); // Removes any null/empty fields

      const text = encodeURIComponent(lines.join("\n"));
      const url = `https://wa.me/${this.number}?text=${text}`;
      
      // Open WhatsApp in a new tab
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };
})();