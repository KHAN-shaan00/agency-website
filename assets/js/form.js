/* form.js — Formspree Integration & Validation (Growth Audit + Budget Version) */

(function () {
  "use strict";

  const form = document.getElementById("contact-form");
  if (!form) return;

  const FORMSPREE_ENDPOINT = "https://formspree.io/f/meagwvry"; 
  const WA_NUMBER = "919997230939"; 

  /* ---------- Validation Rules ---------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_RE = /^[0-9]{10}$/; 

  const rules = {
    name: { test: (v) => v.trim().length >= 2, msg: "Please enter your full name." },
    email: { test: (v) => EMAIL_RE.test(v.trim()), msg: "Please enter a valid email address." },
    phone: { 
      test: (v) => {
        const cleanNumber = v.trim().replace(/\D/g, '');
        return PHONE_RE.test(cleanNumber);
      },
      msg: "Please enter a valid 10-digit mobile number."
    },
    budget: { test: (v) => v.trim() !== "", msg: "Please select an estimated budget." },
    message: { test: (v) => v.trim() !== "", msg: "Please select your main challenge." },
    consent: { test: (_, el) => el.checked, msg: "Please agree to be contacted." },
  };

  const REQUIRED = ["name", "email", "phone", "budget", "message", "consent"];

  /* ---------- Submit Button State Logic ---------- */
  const consentCheckbox = form.elements["consent"];
  const submitBtn = document.getElementById("submit-btn");

  if (consentCheckbox && submitBtn) {
    consentCheckbox.addEventListener("change", (e) => {
      // Enable button if checked, disable if unchecked
      submitBtn.disabled = !e.target.checked;
      
      // Remove invalid visual state if they check it
      if (e.target.checked) {
        consentCheckbox.closest('.form-consent').classList.remove('is-invalid');
        setError("consent", ""); 
      }
    });
  }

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

  // Attach live validation to fields
  Object.keys(rules).forEach((name) => {
    const field = form.elements[name];
    if (!field) return;
    field.addEventListener("blur", () => validateField(name));
    field.addEventListener("input", () => {
      if (name === 'phone') {
        field.value = field.value.replace(/[^0-9]/g, '').slice(0, 10);
      }
      if (field.getAttribute("aria-invalid") === "true") validateField(name);
    });
    
    // Validate on change for dropdowns (budget, message)
    if (field.tagName === "SELECT") {
      field.addEventListener("change", () => validateField(name));
    }
  });

  // Catch "Enter" key if button is disabled
  form.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
      if (submitBtn.disabled) {
        e.preventDefault();
        setError("consent", "Please check the box to agree before submitting.");
        consentCheckbox.closest('.form-consent').classList.add('is-invalid');
        consentCheckbox.focus();
        consentCheckbox.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  });

  function setBusy(busy) {
    const btn = form.querySelector(".contact-form__submit");
    const label = btn.querySelector(".contact-form__label");
    if (busy) {
      btn.setAttribute("aria-busy", "true");
      btn.setAttribute("disabled", "disabled");
      label.textContent = "Sending Request…";
    } else {
      btn.removeAttribute("aria-busy");
      // Re-enable based on consent state after processing
      if (consentCheckbox) btn.disabled = !consentCheckbox.checked;
      label.textContent = "Get My Free Audit";
    }
  }

  function showSuccess() {
    const overlay = document.getElementById("success-modal");
    const nameSpan = document.getElementById("success-name");
    const closeBtn = document.getElementById("close-success-btn");
    
    const userName = form.elements["name"].value.trim().split(" ")[0] || "there";
    
    if (nameSpan) nameSpan.textContent = userName;
    if (overlay) {
      overlay.classList.add("is-active");
      overlay.setAttribute("aria-hidden", "false");
    }

    if (closeBtn) {
      const newCloseBtn = closeBtn.cloneNode(true);
      closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);
      
      newCloseBtn.addEventListener("click", () => {
        overlay.classList.remove("is-active");
        overlay.setAttribute("aria-hidden", "true");
      });
    }
  }

  function showFailure(isFallback = false) {
    const panel = document.getElementById("form-failure");
    const success = document.getElementById("form-success");
    if (success) success.hidden = true;
    
    if (panel) {
      if (!isFallback) {
        panel.innerHTML = `<strong>Network error.</strong><p>We couldn't send your request. Please try again.</p>`;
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

  /* ---------- Data Collection ---------- */
  function collectData() {
    const fd = new FormData(form);
    return {
      name: (fd.get("name") || "").toString().trim(),
      email: (fd.get("email") || "").toString().trim(),
      phone: (fd.get("phone") || "").toString().trim(),
      website: (fd.get("website") || "").toString().trim(),
      business_type: (fd.get("business_type") || "").toString().trim(),
      budget: (fd.get("budget") || "").toString().trim(),
      message: (fd.get("message") || "").toString().trim(),
      details: (fd.get("details") || "").toString().trim(),
      selected_package: (fd.get("selected_package") || "").toString().trim()
    };
  }

  function buildWhatsAppText(data) {
    const lines = [
      `Hi! I want to claim my FREE Business Growth Audit.`,
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone}`,
      data.website ? `Current Website: ${data.website}` : `Current Website: None`,
      data.business_type ? `Business Type: ${data.business_type}` : null,
      `Estimated Budget: ${data.budget}`,
      data.selected_package ? `Interested Package: ${data.selected_package}` : null,
      `Main Challenge: ${data.message}`,
      data.details ? `Details: ${data.details}` : null
    ].filter(Boolean);
    return lines.join("\n");
  }

  /* ---------- Submit Handler ---------- */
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
        failure.innerHTML = `<strong>Formspree Endpoint is not configured.</strong><p>Your audit request has been opened in WhatsApp instead.</p>`;
      }
      setBusy(false);
      return;
    }

    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          "Name": data.name,
          "Email": data.email,
          "Phone": data.phone,
          "Website URL": data.website || "Not provided",
          "Business Type": data.business_type || "Not provided",
          "Estimated Budget": data.budget,
          "Interested Package": data.selected_package || "Not sure / Just browsing",
          "Main Challenge": data.message,
          "Extra Details": data.details || "None",
          "_subject": `Audit Request: ${data.name} (${data.budget})`
        }),
      });

      if (!res.ok) throw new Error("Formspree failed");

      form.reset();
      showSuccess();
      
      // Reset button state after form reset
      if (submitBtn) submitBtn.disabled = true;
      if (consentCheckbox) consentCheckbox.closest('.form-consent').classList.remove('is-invalid');

    } catch (err) {
      showFailure();
      const text = encodeURIComponent(buildWhatsAppText(data));
      window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, "_blank", "noopener");
    } finally {
      setBusy(false);
    }
  });
})();