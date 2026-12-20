/*
  Sends lead form data to the API as JSON.
  API_URL is temporary for testing; replace it with the real endpoint when ready.
*/

const API_URL = "https://httpbin.org/post";
const PAYLOAD_FIELDS = ["full_name", "email", "company", "phone", "message"];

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
  let response;

  try {
    response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return "error.network";
  }

  if (!response.ok) return "error.server";
  return "";
}
