/*
  Entry point for the page scripts.
  Starts the language switcher, form behavior and validation.
*/

import { initI18n } from "./i18n.js";
import { initForm } from "./form.js";
import { initValidation } from "./validation.js";

initI18n();
initForm();
initValidation(document.getElementById("lead-form"));
