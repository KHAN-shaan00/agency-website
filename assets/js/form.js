/* form.js — Formspree Integration & Validation */

(function () {
  "use strict";

  const form = document.getElementById("contact-form");
  if (!form) return;

  const FORMSPREE_ENDPOINT = "https://formspree.io/f/meagwvry"; 
  const WA_NUMBER = "918953240719";

  /* ---------- Pre-fill Logic ---------- */
  try {
    const savedService = sessionStorage.getItem("nf_selected_service");
    const savedPackage = sessionStorage.getItem("nf_selected_package");
    
    if (savedService) form.elements.service.value = savedService;
    
    if (savedPackage) {
      const opt = Array.from(form.elements.package.options)
        .find((o) => o.value === savedPackage);
      if (opt) form.elements.package.value = savedPackage;
    }
  } catch (_) { /* storage blocked */ }

  /* ---------- Validation Rules ---------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  // NAYA: Sirf exact 10 digit number allow karega
  const PHONE_RE = /^[0-9]{10}$/; 

  const rules = {
    name: { test: (v) => v.trim().length >= 2, msg: "Please enter your full name." },
    email: { test: (v) => EMAIL_RE.test(v.trim()), msg: "Please enter a valid email address." },
    phone: { 
      test: (v) => {
        // Spaces ya hyphen hata kar sirf digits check karega
        const cleanNumber = v.trim().replace(/\D/g, '');
        return PHONE_RE.test(cleanNumber);
      },
      msg: "Please enter a valid 10-digit mobile number."
    },
    service: { test: (v) => v.trim() !== "", msg: "Please choose a service." },
    message: { test: (v) => v.trim().length >= 20, msg: "Please describe your project in at least 20 characters." },
    consent: { test: (_, el) => el.checked, msg: "Please agree to be contacted." },
  };

  const REQUIRED = ["name", "email", "phone", "service", "message", "consent"];

  /* ---------- Helpers ---------- */
  function setError(name, msg) {
    const field = form.elements[name];
    const errEl = document.getElementById("err-" + name);
    if (!field) return;
    if (msg) {
      field.setAttribute("aria-invalid", "true");
      if (errEl) errEl.textContent = msg;
    } else {
      field.removeAttribute("aria-invalid");
      if (errEl) errEl.textContent = "";
    }
  }

  function validateField(name) {
    const rule = rules[name];
    if (!rule) return true;
    const field = form.elements[name];
    const value = field.type === "checkbox" ? "" : field.value;
    const ok = rule.test(value, field);
    setError(name, ok ? "" : rule.msg);
    return ok;
  }

  function validateAll() {
    let ok = true;
    REQUIRED.forEach((name) => { if (!validateField(name)) ok = false; });
    return ok;
  }

  Object.keys(rules).forEach((name) => {
    const field = form.elements[name];
    if (!field) return;
    field.addEventListener("blur", () => validateField(name));
    field.addEventListener("input", () => {
      // Sirf numbers type karne de phone field mein
      if (name === 'phone') {
        field.value = field.value.replace(/[^0-9]/g, '').slice(0, 10);
      }
      if (field.getAttribute("aria-invalid") === "true") validateField(name);
    });
  });

  function setBusy(busy) {
    const btn = form.querySelector(".contact-form__submit");
    const label = btn.querySelector(".contact-form__label");
    if (busy) {
      btn.setAttribute("aria-busy", "true");
      btn.setAttribute("disabled", "disabled");
      label.textContent = "Sending…";
    } else {
      btn.removeAttribute("aria-busy");
      btn.removeAttribute("disabled");
      label.textContent = "Send Enquiry";
    }
  }

  function showSuccess() {
    const panel = document.getElementById("form-success");
    const failure = document.getElementById("form-failure");
    if (failure) failure.hidden = true;
    if (panel) {
      panel.hidden = false;
      panel.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function showFailure(isFallback = false) {
    const panel = document.getElementById("form-failure");
    const success = document.getElementById("form-success");
    if (success) success.hidden = true;
    
    if (panel) {
      if (!isFallback) {
        panel.innerHTML = `<strong>Network error.</strong><p>We couldn't send your email. Please try again.</p>`;
      }
      panel.hidden = false;
      panel.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function clearMessages() {
    const s = document.getElementById("form-success");
    const f = document.getElementById("form-failure");
    if (s) s.hidden = true;
    if (f) f.hidden = true;
  }

  function collectData() {
    const fd = new FormData(form);
    return {
      name: (fd.get("name") || "").toString().trim(),
      email: (fd.get("email") || "").toString().trim(),
      phone: (fd.get("phone") || "").toString().trim(),
      business: (fd.get("business") || "").toString().trim(),
      service: (fd.get("service") || "").toString().trim(),
      package: (fd.get("package") || "").toString().trim(),
      budget: (fd.get("budget") || "").toString().trim(),
      message: (fd.get("message") || "").toString().trim(),
    };
  }

  function buildWhatsAppText(data) {
    const lines = [
      `Hi! New project enquiry.`,
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone}`,
      data.business ? `Business: ${data.business}` : null,
      `Service: ${data.service}`,
      data.package ? `Package: ${data.package}` : null,
      data.budget ? `Budget: ${data.budget}` : null,
      `Project: ${data.message}`
    ].filter(Boolean);
    return lines.join("\n");
  }

  /* ---------- Submit ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearMessages();

    if (!validateAll()) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) {
        firstInvalid.focus({ preventScroll: false });
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    const data = collectData();
    setBusy(true);

    if (!FORMSPREE_ENDPOINT || FORMSPREE_ENDPOINT.includes("your-form-id")) {
      const text = encodeURIComponent(buildWhatsAppText(data));
      window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, "_blank", "noopener");
      showFailure(true);
      const failure = document.getElementById("form-failure");
      if (failure) {
        failure.innerHTML = `<strong>Formspree Endpoint is not configured.</strong><p>Your enquiry has been opened in WhatsApp instead.</p>`;
      }
      setBusy(false);
      return;
    }

    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Formspree failed");

      form.reset();
      showSuccess();
      
      sessionStorage.removeItem("nf_selected_service");
      sessionStorage.removeItem("nf_selected_package");

    } catch (err) {
      showFailure();
      const text = encodeURIComponent(buildWhatsAppText(data));
      window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, "_blank", "noopener");
    } finally {
      setBusy(false);
    }
  });
})();