# Campus Life Super App

A multi-page web app that brings everyday college tools into one place: campus weather, upcoming events, dining hall hours, and an interactive campus map.

> **Status:** MVP (rough draft). Core pages, navigation, styling, and the first API integrations are working. Sample data stands in for live campus feeds.

**Live site:** https://jhooper97.github.io/CampusLife/

## Purpose

Students juggle a lot of separate websites to answer simple questions: *What's going on tonight? Is the dining hall still open? Where is that building?* This app answers all of them from one consistent interface that works on a phone, tablet, or laptop.

## Features

| Page | What it does | How to use it |
|------|--------------|---------------|
| **Home** (`index.html`) | Dashboard with live weather, the next few events, and cards linking to every feature | Open the site, then tap any card to go deeper |
| **Events** (`events.html`) | Searchable, filterable event list with a details pop-up | Type in the search box, pick a category or date, then click **Details**. **View on map** jumps to the building |
| **Dining** (`dining.html`) | Dining locations with hours, live open/closed status, and dietary filters | Check diet boxes (vegan, halal, etc.) or switch on **Show open now only** |
| **Map** (`map.html`) | Interactive campus map with building search and category filters | Search for a building or click a category; click a building in the list to zoom to it |

Pages link to each other: an event or dining hall's **View on map** button opens `map.html?loc=<building>` and zooms straight to that spot.

## Technologies Used

- **HTML5** with semantic elements (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`)
- **CSS3** custom styles with CSS variables and media queries (`css/style.css`)
- **Bootstrap 5.3** for the responsive grid, navbar, cards, and modal
- **Bootstrap Icons**
- **JavaScript (ES6)** with event listeners, event delegation, `fetch`, and `async/await` (`js/script.js`)
- **APIs**
  - [Open-Meteo](https://open-meteo.com/) for current weather (free, no key needed)
  - [Leaflet](https://leafletjs.com/) + [OpenStreetMap](https://www.openstreetmap.org/) tiles for the interactive map
- **GitHub Pages** for deployment

## Accessibility

- Skip-to-content link on every page
- Semantic landmarks and one `<h1>` per page
- Every form field has a `<label>`; checkbox groups use `<fieldset>`/`<legend>`
- `aria-live` regions announce result counts and weather updates
- Open/closed status uses text as well as color
- Visible keyboard focus outlines; respects `prefers-reduced-motion`
- Color pairs chosen to meet WCAG AA contrast

## Project Structure

```
|-css
  |-style.css
|-js
  |-script.js
|-images
|-index.html
|-events.html
|-dining.html
|-map.html
|-README.md
```

## Setup and Deployment

**Run locally**

1. Clone the repo: `git clone YOUR_REPO_URL_HERE`
2. Open the folder in VS Code: `cd CampusLife && code .`
3. Open `index.html` in a browser (or use the VS Code **Live Server** extension).

**Use your own campus:** open `js/script.js` and change the `CAMPUS` latitude/longitude at the top. Weather and the map both use these coordinates.

**Deploy to GitHub Pages**

1. Push to the `main` branch.
2. On GitHub, go to **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. The site will be live at `https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/` within a few minutes. It redeploys every time you push to `main`.

## Future Improvements

- Replace sample events with a live events feed or API
- Pull real daily menus into the Dining page
- Add a month calendar view to the Events page
- Use real building coordinates for my campus
- Let students save favorite events (localStorage)
- Dark mode toggle
