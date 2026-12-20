/*
  Handles locale detection, translation loading and the language menu.
  Supported languages are English, Spanish, French, Hindi and Chinese; choices are not saved between visits.
*/

const SUPPORTED_LANGUAGES = ["en", "es", "fr", "hi", "zh"];
const FALLBACK_LANGUAGE = "en";
const messagesCache = new Map();

let activeMessages = {};
let applyRequest = 0;

// Return the active translation for a key, or an empty string until it loads.
export function translate(key) {
  return typeof activeMessages[key] === "string" ? activeMessages[key] : "";
}

// Pick the first supported language from the browser preferences, otherwise English.
function detectLanguage() {
  const preferences = Array.isArray(navigator.languages) && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language];

  for (const preference of preferences) {
    const code = String(preference).toLowerCase().split("-")[0];
    if (SUPPORTED_LANGUAGES.includes(code)) return code;
  }

  return FALLBACK_LANGUAGE;
}

// Load one locale file and keep it in memory for the current visit.
async function loadMessages(language) {
  if (messagesCache.has(language)) return messagesCache.get(language);

  const url = new URL(`../locales/${language}.json`, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load locale: ${language}`);

  const messages = await response.json();
  messagesCache.set(language, messages);
  return messages;
}

// Copy translated strings into the page text, title, meta description and labels.
function applyMessages(language, messages) {
  activeMessages = messages;
  document.documentElement.lang = language;

  for (const element of document.querySelectorAll("[data-i18n]")) {
    const key = element.dataset.i18n;
    if (typeof messages[key] === "string") element.textContent = messages[key];
  }

  for (const element of document.querySelectorAll("[data-i18n-aria-label]")) {
    const key = element.dataset.i18nAriaLabel;
    if (typeof messages[key] === "string") element.setAttribute("aria-label", messages[key]);
  }

  if (typeof messages["meta.title"] === "string") {
    document.title = messages["meta.title"];
  }

  const description = document.querySelector('meta[name="description"]');
  if (description && typeof messages["meta.description"] === "string") {
    description.setAttribute("content", messages["meta.description"]);
  }

  document.dispatchEvent(new CustomEvent("localechange"));
}

// Switch the page to a language, falling back to English if its file fails.
async function setLanguage(language) {
  const request = ++applyRequest;
  let appliedLanguage = language;
  let messages;

  try {
    messages = await loadMessages(appliedLanguage);
  } catch {
    appliedLanguage = FALLBACK_LANGUAGE;
    try {
      messages = await loadMessages(appliedLanguage);
    } catch {
      return false;
    }
  }

  if (request !== applyRequest) return false;

  applyMessages(appliedLanguage, messages);
  return true;
}

// Connect the switcher buttons, keyboard support and initial language loading.
export async function initI18n() {
  const root = document.querySelector(".lang");
  const button = document.getElementById("lang-button");
  const menu = document.getElementById("lang-menu");
  const currentLabel = document.getElementById("lang-current");
  if (!root || !button || !menu || !currentLabel) return;

  const options = Array.from(menu.querySelectorAll(".lang__option"));
  const languageNames = new Map(options.map((option) => [option.dataset.lang, option.textContent.trim()]));

  function isOpen() {
    return !menu.hidden;
  }

  function focusOption(index) {
    if (options.length === 0) return;
    const wrapped = ((index % options.length) + options.length) % options.length;
    options[wrapped].focus();
  }

  function openMenu(focusIndex = null) {
    menu.hidden = false;
    button.setAttribute("aria-expanded", "true");
    if (focusIndex !== null) focusOption(focusIndex);
    // Short screens scroll the menu, so make sure the checked language is visible.
    else options.find((option) => option.getAttribute("aria-checked") === "true")?.scrollIntoView({ block: "nearest" });
  }

  function closeMenu(returnFocus = false) {
    if (!isOpen()) return;
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
    if (returnFocus) button.focus();
  }

  function syncSwitcher() {
    const language = document.documentElement.lang;
    const name = languageNames.get(language) || language.toUpperCase();
    const changeLabel = activeMessages["lang.change"] || "Change language";

    currentLabel.textContent = name;
    button.setAttribute("aria-label", `${changeLabel}: ${name}`);
    for (const option of options) {
      option.setAttribute("aria-checked", String(option.dataset.lang === language));
    }
  }

  async function chooseLanguage(language) {
    closeMenu();
    button.focus();
    if (await setLanguage(language)) syncSwitcher();
  }

  button.addEventListener("click", (event) => {
    if (isOpen()) {
      closeMenu();
      return;
    }

    const checkedIndex = Math.max(0, options.findIndex((option) => option.getAttribute("aria-checked") === "true"));
    openMenu(event.detail === 0 ? checkedIndex : null);
  });

  button.addEventListener("keydown", (event) => {
    const checkedIndex = Math.max(0, options.findIndex((option) => option.getAttribute("aria-checked") === "true"));

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (isOpen()) focusOption(checkedIndex);
      else openMenu(0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (isOpen()) focusOption(checkedIndex);
      else openMenu(options.length - 1);
    } else if (event.key === "Escape") {
      closeMenu();
    }
  });

  menu.addEventListener("keydown", (event) => {
    const currentIndex = options.indexOf(document.activeElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusOption(currentIndex + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusOption(currentIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusOption(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusOption(options.length - 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
    } else if (event.key === "Tab") {
      closeMenu();
    }
  });

  for (const option of options) {
    option.addEventListener("click", () => chooseLanguage(option.dataset.lang));
  }

  document.addEventListener("click", (event) => {
    if (isOpen() && !root.contains(event.target)) closeMenu();
  });

  root.addEventListener("focusout", (event) => {
    if (isOpen() && !root.contains(event.relatedTarget)) closeMenu();
  });

  syncSwitcher();
  if (await setLanguage(detectLanguage())) syncSwitcher();
}
