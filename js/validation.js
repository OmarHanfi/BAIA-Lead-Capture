/*
  Validates the lead form, shows translated inline errors and sends valid data.
  Checks run on submit, on blur for filled fields and on input after an error.
*/

import { translate } from "./i18n.js";
import { getPayload, submitLead } from "./api.js";

const FIELD_NAMES = ["full_name", "phone", "email", "company", "message"];
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION).matches;
}

const validators = {
  full_name(value) {
    const text = value.trim();
    if (!text) return "error.full_name.required";
    if (text.length < 2) return "error.full_name.min";
    if (text.length > 100) return "error.full_name.max";
    return "";
  },

  phone(value) {
    const text = value.trim();
    if (!text) return "error.phone.required";
    const compact = text.replace(/[\s().-]/g, "");
    if (!/^\+?\d{7,15}$/.test(compact)) return "error.phone.invalid";
    return "";
  },

  email(value) {
    const text = value.trim();
    if (!text) return "error.email.required";
    const valid = text.length <= 254 && !text.includes("..") && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text);
    if (!valid) return "error.email.invalid";
    return "";
  },

  company(value) {
    if (value.trim().length > 100) return "error.company.max";
    return "";
  },

  message(value) {
    const text = value.trim();
    if (!text) return "error.message.required";
    if (text.length < 10) return "error.message.min";
    if (text.length > 1000) return "error.message.max";
    return "";
  },
};

// Connect field validation to the form and keep errors in sync with the language.
export function initValidation(form) {
  if (!form) return;

  const entries = new Map();
  const alert = document.getElementById("form-alert");
  const submitButton = document.getElementById("submit-button");
  const intro = document.getElementById("form-intro");
  const successPanel = document.getElementById("success-panel");
  const successTitle = document.getElementById("success-title");
  const sendAnother = document.getElementById("send-another");

  let alertKey = "";
  let isSending = false;

  for (const name of FIELD_NAMES) {
    const control = form.elements.namedItem(name);
    const field = control?.closest(".field");
    const message = document.getElementById(`${name}-error`);
    if (control && field && message) {
      entries.set(name, { control, field, message, errorKey: "" });
    }
  }

  function renderField(entry, key) {
    const hadError = entry.field.classList.contains("is-invalid");
    entry.errorKey = key;
    entry.field.classList.toggle("is-invalid", Boolean(key));
    clearTimeout(entry.clearTimer);

    if (key) {
      entry.control.setAttribute("aria-invalid", "true");
      entry.message.textContent = translate(key);
      return;
    }

    entry.control.removeAttribute("aria-invalid");
    if (!hadError || prefersReducedMotion()) {
      entry.message.textContent = "";
      return;
    }

    // Keep the text visible while the row collapses, then clear it.
    entry.clearTimer = setTimeout(() => {
      if (!entry.errorKey) entry.message.textContent = "";
    }, 220);
  }

  function validateField(name) {
    const entry = entries.get(name);
    if (!entry) return "";
    const key = validators[name](entry.control.value);
    renderField(entry, key);
    return key;
  }

  function validateAll() {
    let firstInvalid = null;

    for (const name of entries.keys()) {
      if (validateField(name) && !firstInvalid) {
        firstInvalid = entries.get(name).control;
      }
    }

    return firstInvalid;
  }

  // Show or clear the general form alert, expanding it smoothly when it opens.
  function showAlert(key) {
    alertKey = key;
    if (!alert) return;

    const wasHidden = alert.hidden;
    alert.hidden = !key;
    alert.textContent = key ? translate(key) : "";

    if (!key || !wasHidden) return;
    alert.scrollIntoView({ block: "nearest" });

    if (prefersReducedMotion() || typeof alert.animate !== "function") return;
    const gap = parseFloat(getComputedStyle(alert.parentElement).rowGap) || 0;
    const height = alert.offsetHeight;
    alert.animate(
      [
        { maxHeight: "0px", marginTop: `${-gap}px`, paddingTop: "0px", paddingBottom: "0px", opacity: 0, transform: "translateY(-4px)" },
        { maxHeight: `${height}px`, marginTop: "0px", paddingTop: "12px", paddingBottom: "12px", opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }

  // Lock the submit button while the request runs and show the sending label.
  function setSending(sending) {
    isSending = sending;
    if (!submitButton) return;
    submitButton.disabled = sending;
    submitButton.textContent = translate(sending ? "form.sending" : "form.submit");
  }

  // Hide the form and show the success panel after a successful request.
  function showSuccess() {
    if (intro) intro.hidden = true;
    form.hidden = true;
    if (successPanel) successPanel.hidden = false;
    if (successTitle) successTitle.focus();
  }

  // Bring back a clean form when the user asks to send another request.
  function resetForm() {
    form.reset();
    for (const entry of entries.values()) renderField(entry, "");
    if (entries.has("message")) entries.get("message").control.style.height = "";
    showAlert("");
    setSending(false);
    if (successPanel) successPanel.hidden = true;
    if (intro) intro.hidden = false;
    form.hidden = false;
    entries.get("full_name")?.control.focus();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSending) return;

    const firstInvalid = validateAll();
    if (firstInvalid) {
      showAlert("");
      firstInvalid.focus();
      return;
    }

    setSending(true);
    const errorKey = await submitLead(getPayload(form));

    if (errorKey) {
      setSending(false);
      showAlert(errorKey);
      return;
    }

    showAlert("");
    setSending(false);
    showSuccess();
  });

  if (sendAnother) sendAnother.addEventListener("click", resetForm);

  for (const [name, entry] of entries) {
    entry.control.addEventListener("input", () => {
      if (entry.errorKey) validateField(name);
    });

    entry.control.addEventListener("blur", () => {
      if (entry.control.value.trim() || entry.errorKey) validateField(name);
    });
  }

  document.addEventListener("localechange", () => {
    for (const entry of entries.values()) {
      if (entry.errorKey) entry.message.textContent = translate(entry.errorKey);
    }
    if (alertKey) showAlert(alertKey);
    if (isSending) setSending(true);
  });
}
