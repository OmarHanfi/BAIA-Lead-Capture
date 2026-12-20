/*
  Validates lead form fields and shows translated inline errors.
  Checks run on submit, on blur for filled fields and on input after an error.
*/

import { translate } from "./i18n.js";

const FIELD_NAMES = ["full_name", "phone", "email", "company", "message"];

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

  for (const name of FIELD_NAMES) {
    const control = form.elements.namedItem(name);
    const field = control?.closest(".field");
    const message = document.getElementById(`${name}-error`);
    if (control && field && message) {
      entries.set(name, { control, field, message, errorKey: "" });
    }
  }

  function renderField(entry, key) {
    entry.errorKey = key;
    entry.field.classList.toggle("is-invalid", Boolean(key));

    if (key) {
      entry.control.setAttribute("aria-invalid", "true");
      entry.message.textContent = translate(key);
    } else {
      entry.control.removeAttribute("aria-invalid");
      entry.message.textContent = "";
    }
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

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const alert = document.getElementById("form-alert");
    if (alert) {
      alert.hidden = true;
      alert.textContent = "";
    }

    const firstInvalid = validateAll();
    if (firstInvalid) firstInvalid.focus();
  });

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
  });
}
