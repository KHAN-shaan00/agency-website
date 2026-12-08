/* main.js */
(function () {
  "use strict";
  const header = document.getElementById("site-header");
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("mobile-menu");
  const closeLinks = document.querySelectorAll("[data-close-menu]");

  // Navbar background on scroll
  window.addEventListener("scroll", () => {
    if (window.scrollY > 20) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  });

  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      
      toggle.setAttribute("aria-expanded", !isOpen);
      menu.classList.toggle("is-open", !isOpen);
      menu.setAttribute("aria-hidden", isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
      
      // Header dark background toggle
      header.classList.toggle("menu-open", !isOpen); 
    });

    closeLinks.forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
        menu.setAttribute("aria-hidden", "true");
        document.body.classList.remove("menu-open");
        header.classList.remove("menu-open");
      });
    });
  }
})();