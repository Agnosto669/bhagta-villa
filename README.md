# BHAGAT Villa

A mobile-first static website prototype for booking three BHAGAT Villa locations:

- Ambernath — The Garden Villa
- Karjat — The Lake Villa
- Bhandardara — The Mountain Villa

## Run locally

Open `index.html` directly in a browser, or serve this folder with any static file server. There are no build dependencies.

## Current booking behavior

The booking form validates the requested dates and creates an `Add to Google Calendar` event link. This is intentionally a client-side placeholder: a production booking flow should connect the form to a backend or booking provider, then use Google OAuth/API if bookings need to be created automatically in the owner's calendar.

## Before launch

1. Replace the temporary remote Unsplash images in `reference-images/` and `script.js` with final approved villa photography.
2. Replace the placeholder email and phone number in `index.html`.
3. Connect the form submission to an availability and notification backend.
4. Confirm exact distances, route times, addresses, pricing, policies and local SEO details.
