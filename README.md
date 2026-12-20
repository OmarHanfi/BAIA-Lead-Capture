# BAIA Lead Capture

A lightweight, mobile-first lead capture page for an HVAC repair service. Visitors describe their heating or cooling problem, and the form sends the request to a configurable API endpoint as JSON.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Dependencies](https://img.shields.io/badge/dependencies-none-2ea44f?style=flat-square)

Built with semantic HTML5, modern CSS and vanilla JavaScript (ES modules). No frameworks, libraries, build tools or external CDNs.

## Features

- Mobile-first responsive layout tested from 320px to 1920px.
- Five languages: English, Spanish, French, Hindi and Simplified Chinese, with browser language detection and English fallback.
- Accessible form with labels, inline validation messages, keyboard-friendly language menu and focus states.
- Light and dark themes that follow the system setting.
- Smooth error and success states, including reduced-motion support.
- No cookies, local storage or session storage.

## Screenshots

| Desktop | Mobile |
| --- | --- |
| <img width="1280" height="900" alt="desktop-light" src="https://github.com/user-attachments/assets/f86b26b2-f945-4e2d-b4c4-43e7d4db366c"> | <img width="390" height="844" alt="mobile-light" src="https://github.com/user-attachments/assets/f54c4730-0160-433b-9db7-635d71fecf3a"> |

| Desktop dark mode | Mobile dark mode |
| --- | --- |
| <img width="1280" height="900" alt="desktop-dark" src="https://github.com/user-attachments/assets/18f2b71b-4e0a-40e2-a66b-b80f9a274a67"> | <img width="390" height="844" alt="mobile-dark" src="https://github.com/user-attachments/assets/2ab5df4d-df33-441c-97eb-2e6c57e4942d"> |

## Run Locally

Serve the folder with any static server. ES modules and locale files need HTTP, so opening `index.html` directly from the file system will not work.

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## API Configuration

Set `API_URL` in `js/api.js` to the real endpoint. The form sends a `POST` request with `Content-Type: application/json` and this payload:

```json
{
  "full_name": "Jane Doe",
  "email": "jane@example.com",
  "company": "Example LLC",
  "phone": "+1 555 000 0000",
  "message": "My AC is not cooling properly."
}
```

- All values are trimmed strings; `company` is optional.
- Any `2xx` response is treated as success. Non-`2xx` responses show the server error message.
- Network failures and the 15-second request timeout show the network error message.
- The endpoint must allow CORS from the site origin, including the `OPTIONS` preflight request.

## Project Structure

```text
index.html        Page structure
css/              Reset, tokens, layout, components and responsive rules
js/               Entry point, i18n, validation, API and textarea resize
locales/          en, es, fr, hi and zh translation files
assets/           Font, SVG icons and favicon
```

## Before Deployment

- Replace the temporary `webhook.site` URL in `js/api.js` with the real API endpoint.
- Update the sample contact details, working hours and service area in `index.html` and the locale files.
- Allow the production domain in the API CORS settings.
