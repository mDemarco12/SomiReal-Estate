# Somi Real-Estate

Open [index.html](index.html) in your browser. Keep the directory structure intact. No build step is required.

<img width="2711" height="1097" alt="Screenshot 2026-12-23 at 10 30 44" src="https://github.com/user-attachments/assets/993d1f43-15a9-46a3-a301-325cd6ad38d9" />


The December 23, 2026 South Florida snapshot and local South Miami street tiles work offline. Listing photos load from a connected rental feed as users view results. The map shows an illustration when a photo is unavailable. Saved homes and character choices are browser-specific.

On your first visit, enter a city and state or ZIP code and choose a property type, or skip to the map. Area lookup beyond the bundled locations uses [Open-Meteo geocoding](https://open-meteo.com/en/docs/geocoding-api). House sizes and apartment layouts match the listed bedroom and bathroom counts. Your starting search preferences are saved in this browser.

In Explore mode, drag the character with a mouse or touch to move the center of your rental search. Drop it to refresh results within your current radius and filters. You can also pan the map and choose **Search this area**.

## Connect a rental feed

Set the `rental-api` meta tag in [index.html](index.html) to your public HTTPS listings endpoint. Somi sends a GET request with `lat`, `lng`, and `radius` in miles when the user selects a search area or changes the radius. Keep provider credentials on your server. To support opening a downloaded copy directly, the endpoint must accept credential-free CORS requests from `file://` pages. The app falls back to the bundled South Florida snapshot when the endpoint is unset or unavailable.

Return an object with a `listings` array. For each listing, supply a stable string ID, name, public listing address, numeric coordinates, type (`Apartment` or `House`), HTTPS listing URL, and at least one floor plan. Floor plans are arrays of `[bedrooms, monthlyRent, bathrooms, squareFeet]`; use zero bedrooms for a studio and `null` for an unknown bathroom count. Supply optional `photos` as browser-accessible HTTPS image URLs and optional `features` as the amenity keys in [amenities.js](js/amenities.js). Send only listing fields and photo URLs authorized for public display.

A feed such as SimplyRETS can supply listings and photo URLs for the markets covered by your MLS agreements. [SimplyRETS API documentation](https://docs.simplyrets.com/api/) · [Access requirements](https://simplyrets.com/faq)

## Project layout

- `assets/` contains styles, fonts, and icons.
- `js/` contains map and interface code.
- `data/` contains the rental catalog, local map tiles, and rental update snapshot.
- `vendor/` contains bundled third-party libraries. See [licenses.txt](licenses.txt) for notices.
