/*
  Sends lead form data to the API as JSON.
  API_URL is temporary for testing; replace it with the real endpoint when ready.
*/

const API_URL = "https://webhook.site/66bc4353-b87f-4c91-afb0-79d7fe45b67a";
const PAYLOAD_FIELDS = ["full_name", "email", "company", "phone", "message"];
const REQUEST_TIMEOUT_MS = 15000;

// Read the form values as trimmed strings with the exact payload keys.
export function getPayload(form) {
  const data = new FormData(form);
  const payload = {};

  for (const field of PAYLOAD_FIELDS) {
    payload[field] = String(data.get(field) ?? "").trim();
  }

  return payload;
}

// Post the lead as JSON and return a translation key when the request fails.
export async function submitLead(payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response;

  try {
    response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch {
    return "error.network";
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) return "error.server";
  return "";
}
