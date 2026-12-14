/* =========================================================
   Campus Life Super App - script.js
   One shared script for every page. Each page's <body> has a
   data-page attribute ("home", "events", "dining", "map"), and
   the page router at the bottom runs only the setup that page needs.
   ========================================================= */

/* ---------------------------------------------------------
   1. CAMPUS SETTINGS
   The lat/lng is used by the weather API and to center the map.
   --------------------------------------------------------- */
const CAMPUS = {
  name: "Campus",
  lat: 32.32267,
  lng: -90.17995,
};

/* ---------------------------------------------------------
   2. SAMPLE DATA
   Sample events, buildings, and dining halls (stand-ins for live campus feeds).
   --------------------------------------------------------- */

// Helper: returns a YYYY-MM-DD string for "today + offset days",
// so the sample events always look current.
function dateFromToday(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// Campus buildings. The "id" is how events and dining halls link to a building,
// so ids must match exactly (no spaces). Use real coordinates when you have them;
// placeholders use small offsets from CAMPUS so they still land on campus.
const BUILDINGS = [
  { id: "library",       name: "Main Library",                 category: "Academic",   lat: 32.3215738,           lng: -90.1793570 },
  { id: "science",       name: "Science Hall",                 category: "Academic",   lat: CAMPUS.lat + 0.0020,  lng: CAMPUS.lng + 0.0015 },
  { id: "union",         name: "Boyd Campbell College Center", category: "Dining",     lat: 32.2988,              lng: -90.1848 },
  { id: "commons",       name: "North Commons",                category: "Dining",     lat: CAMPUS.lat + 0.0030,  lng: CAMPUS.lng - 0.0025 },
  { id: "sanderson",     name: "Sanderson Residence Hall",     category: "Housing",    lat: CAMPUS.lat - 0.0010,  lng: CAMPUS.lng + 0.0020 },
  { id: "eastHall",      name: "East Residence Hall",          category: "Housing",    lat: CAMPUS.lat - 0.0008,  lng: CAMPUS.lng + 0.0030 },
  { id: "westHall",      name: "West Residence Hall",          category: "Housing",    lat: CAMPUS.lat - 0.0015,  lng: CAMPUS.lng - 0.0030 },
  { id: "rec",           name: "Maurice C. Activity Hall",     category: "Recreation", lat: 32.3236,              lng: -90.1808 },
  { id: "baseballField", name: "Twenty Field",                 category: "Recreation", lat: CAMPUS.lat - 0.0025,  lng: CAMPUS.lng + 0.0010 },
];

// Events. "location" must match a building id above.
const EVENTS = [
  { id: 1, title: "Finals Study Jam",      category: "Academic", date: dateFromToday(0), time: "6:00 PM", location: "library",       description: "Free snacks, quiet floors, and peer tutors for math and writing." },
  { id: 2, title: "Intramural Basketball", category: "Sports",   date: dateFromToday(0), time: "8:00 PM", location: "rec",           description: "Drop-in pickup games. Bring your student ID." },
  { id: 3, title: "Open Mic Night",        category: "Arts",     date: dateFromToday(1), time: "7:30 PM", location: "union",         description: "Music, poetry, and comedy. Sign up at the door." },
  { id: 4, title: "Career Fair Prep",      category: "Academic", date: dateFromToday(2), time: "3:00 PM", location: "science",       description: "Resume reviews and mock interviews with Career Services." },
  { id: 5, title: "Hall Movie Night",      category: "Social",   date: dateFromToday(3), time: "9:00 PM", location: "sanderson",     description: "Popcorn and a movie in the Sanderson lounge." },
  { id: 6, title: "Home Baseball Game",    category: "Sports",   date: dateFromToday(4), time: "2:00 PM", location: "baseballField", description: "Cheer on the team! Students get in free." },
  { id: 7, title: "Art Club Paint Night",  category: "Arts",     date: dateFromToday(5), time: "6:30 PM", location: "union",         description: "All supplies provided. No experience needed." },
];

// Dining halls. Hours use 24-hour numbers (7.5 = 7:30 AM, 21 = 9 PM).
// "location" must match a building id above.
const DINING_HALLS = [
  { name: "Boyd Campbell College Center", location: "union",   open: 7,   close: 22, diets: ["vegetarian", "vegan", "gluten-free", "halal"], menu: "Grill, pizza, salad bar, rice bowls" },
  { name: "North Commons",                location: "commons", open: 7.5, close: 20, diets: ["vegetarian", "gluten-free"],                   menu: "All-you-care-to-eat buffet, soup station" },
  { name: "Library Café",                 location: "library", open: 8,   close: 23, diets: ["vegetarian", "vegan"],                         menu: "Coffee, pastries, grab-and-go sandwiches" },
  { name: "Rec Center Smoothie Bar",      location: "rec",     open: 10,  close: 18, diets: ["vegetarian", "vegan", "gluten-free"],          menu: "Smoothies, protein bowls, wraps" },
];

/* ---------------------------------------------------------
   3. HELPER FUNCTIONS (shared by every page)
   --------------------------------------------------------- */

// Turns "2026-12-05" into "Sat, Dec 5" for display.
function formatDate(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

// Turns 7.5 into "7:30 AM".
function formatHour(hourNumber) {
  const hours = Math.floor(hourNumber);
  const minutes = Math.round((hourNumber - hours) * 60);
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

// Finds a building object by its id.
function getBuilding(id) {
  return BUILDINGS.find((b) => b.id === id);
}

// Adds the "active" class + aria-current to the navbar link for the current page.
function highlightCurrentNav() {
  const currentFile = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".navbar .nav-link").forEach((link) => {
    if (link.getAttribute("href") === currentFile) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
}

/* ---------------------------------------------------------
   4. HOME PAGE
   --------------------------------------------------------- */

// API #1: Open-Meteo (free, no API key). Fetches current weather
// for the campus coordinates and shows it in the weather card.
async function loadWeather() {
  const weatherBox = document.getElementById("weather");
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${CAMPUS.lat}&longitude=${CAMPUS.lng}` +
    "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m" +
    "&temperature_unit=fahrenheit&wind_speed_unit=mph";

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const current = data.current;
    const condition = describeWeatherCode(current.weather_code);

    weatherBox.innerHTML = `
      <p class="weather-temp mb-1">${Math.round(current.temperature_2m)}°F</p>
      <p class="mb-1"><i class="bi ${condition.icon}" aria-hidden="true"></i> ${condition.text}</p>
      <p class="small text-muted mb-0">Feels like ${Math.round(current.apparent_temperature)}°F · Wind ${Math.round(current.wind_speed_10m)} mph</p>
    `;
  } catch (error) {
    // If the API fails, show a friendly message instead of a blank card
    console.error("Weather API error:", error);
    weatherBox.innerHTML = `<p class="text-muted mb-0">Weather is unavailable right now. Try refreshing.</p>`;
  }
}

// Open-Meteo returns a "weather code"; this maps it to words + an icon.
function describeWeatherCode(code) {
  if (code === 0) return { text: "Clear", icon: "bi-sun" };
  if (code <= 3) return { text: "Partly cloudy", icon: "bi-cloud-sun" };
  if (code <= 48) return { text: "Foggy", icon: "bi-cloud-fog" };
  if (code <= 67) return { text: "Rain", icon: "bi-cloud-rain" };
  if (code <= 77) return { text: "Snow", icon: "bi-snow" };
  if (code <= 82) return { text: "Showers", icon: "bi-cloud-drizzle" };
  if (code <= 86) return { text: "Snow showers", icon: "bi-cloud-snow" };
  return { text: "Thunderstorms", icon: "bi-cloud-lightning" };
}

// Shows the next 3 events on the home dashboard.
function renderUpcomingEvents() {
  const list = document.getElementById("today-events");
  const upcoming = [...EVENTS].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);

  list.innerHTML = upcoming
    .map((event) => `
      <li class="list-group-item d-flex justify-content-between align-items-start px-0">
        <div>
          <p class="fw-semibold mb-0">${event.title}</p>
          <p class="small text-muted mb-0">${getBuilding(event.location).name} · ${event.time}</p>
        </div>
        <span class="badge event-date-badge">${event.date === dateFromToday(0) ? "Today" : formatDate(event.date)}</span>
      </li>`)
    .join("");
}

// Personal greeting based on the time of day.
function setGreeting() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  document.getElementById("hero-title").textContent = `${greeting}! Here's your campus today.`;
}

function initHome() {
  setGreeting();
  loadWeather();
  renderUpcomingEvents();
}

/* ---------------------------------------------------------
   5. EVENTS PAGE
   --------------------------------------------------------- */

// Reads the search box + dropdown + date input and re-draws matching cards.
function renderEvents() {
  const searchText = document.getElementById("event-search").value.trim().toLowerCase();
  const category = document.getElementById("event-category").value;
  const date = document.getElementById("event-date").value;

  const matches = EVENTS.filter((event) => {
    const matchesText =
      event.title.toLowerCase().includes(searchText) ||
      event.description.toLowerCase().includes(searchText);
    const matchesCategory = category === "all" || event.category === category;
    const matchesDate = !date || event.date === date;
    return matchesText && matchesCategory && matchesDate;
  });

  document.getElementById("event-count").textContent =
    `Showing ${matches.length} of ${EVENTS.length} events`;

  const container = document.getElementById("event-list");
  if (matches.length === 0) {
    container.innerHTML = `<p class="col-12">No events match your filters. Try clearing the search.</p>`;
    return;
  }

  container.innerHTML = matches
    .map((event) => `
      <div class="col-12 col-md-6 col-lg-4">
        <article class="card h-100 shadow-sm">
          <div class="card-body d-flex flex-column">
            <div class="d-flex justify-content-between mb-2">
              <span class="badge event-date-badge">${formatDate(event.date)}</span>
              <span class="badge text-bg-secondary">${event.category}</span>
            </div>
            <h2 class="h5 card-title">${event.title}</h2>
            <p class="card-text small text-muted">${event.time} · ${getBuilding(event.location).name}</p>
            <button type="button" class="btn btn-outline-campus mt-auto" data-event-id="${event.id}">
              Details
            </button>
          </div>
        </article>
      </div>`)
    .join("");
}

// Fills the Bootstrap modal with one event's info and opens it.
function openEventModal(eventId) {
  const event = EVENTS.find((e) => e.id === eventId);
  const building = getBuilding(event.location);

  document.getElementById("eventModalTitle").textContent = event.title;
  document.getElementById("eventModalBody").innerHTML = `
    <p class="mb-1"><strong>When:</strong> ${formatDate(event.date)} at ${event.time}</p>
    <p class="mb-1"><strong>Where:</strong> ${building.name}</p>
    <p class="mb-3"><strong>Category:</strong> ${event.category}</p>
    <p class="mb-0">${event.description}</p>
  `;
  // "View on map" deep-links to map.html?loc=<building id> (from the wireframe)
  document.getElementById("eventMapLink").href = `map.html?loc=${building.id}`;

  bootstrap.Modal.getOrCreateInstance(document.getElementById("eventModal")).show();
}

function initEvents() {
  renderEvents();

  // Event-driven filtering: re-render whenever any filter changes
  document.getElementById("event-search").addEventListener("input", renderEvents);
  document.getElementById("event-category").addEventListener("change", renderEvents);
  document.getElementById("event-date").addEventListener("change", renderEvents);

  // Stop the form from reloading the page if the user presses Enter
  document.getElementById("event-filters").addEventListener("submit", (e) => e.preventDefault());

  // Event delegation: one listener handles every "Details" button,
  // even though the buttons are created later by renderEvents()
  document.getElementById("event-list").addEventListener("click", (e) => {
    const button = e.target.closest("[data-event-id]");
    if (button) openEventModal(Number(button.dataset.eventId));
  });
}

/* ---------------------------------------------------------
   6. DINING PAGE
   --------------------------------------------------------- */

// Returns true if the hall is open at the current local time.
function isOpenNow(hall) {
  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  return currentHour >= hall.open && currentHour < hall.close;
}

function renderDining() {
  // Collect the checked diet boxes, e.g. ["vegan", "halal"]
  const selectedDiets = [...document.querySelectorAll("#diet-filters input:checked")].map((box) => box.value);
  const openOnly = document.getElementById("open-only").checked;

  // A hall matches if it supports EVERY selected diet
  const matches = DINING_HALLS.filter((hall) => {
    const meetsDiets = selectedDiets.every((diet) => hall.diets.includes(diet));
    const meetsOpen = !openOnly || isOpenNow(hall);
    return meetsDiets && meetsOpen;
  });

  document.getElementById("dining-count").textContent =
    `Showing ${matches.length} of ${DINING_HALLS.length} dining locations`;

  const container = document.getElementById("dining-list");
  if (matches.length === 0) {
    container.innerHTML = `<p class="col-12">No dining locations match those filters.</p>`;
    return;
  }

  container.innerHTML = matches
    .map((hall) => {
      const open = isOpenNow(hall);
      return `
      <div class="col-12 col-md-6">
        <article class="card h-100 shadow-sm">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start">
              <h2 class="h5 card-title">${hall.name}</h2>
              <!-- Status uses text, not just color, so it's readable for colorblind users -->
              <span class="badge ${open ? "badge-open" : "badge-closed"}">${open ? "Open now" : "Closed"}</span>
            </div>
            <p class="small text-muted mb-2">Hours: ${formatHour(hall.open)} – ${formatHour(hall.close)}</p>
            <p class="mb-2">${hall.menu}</p>
            <p class="mb-3">${hall.diets.map((d) => `<span class="badge text-bg-light border me-1">${d}</span>`).join("")}</p>
            <a class="btn btn-sm btn-outline-campus" href="map.html?loc=${hall.location}">
              <i class="bi bi-geo-alt" aria-hidden="true"></i> View on map
            </a>
          </div>
        </article>
      </div>`;
    })
    .join("");
}

function initDining() {
  renderDining();
  // Re-render whenever a diet checkbox or the "open now" switch changes
  document.querySelectorAll("#diet-filters input, #open-only").forEach((input) => {
    input.addEventListener("change", renderDining);
  });
}

/* ---------------------------------------------------------
   7. MAP PAGE (Leaflet + OpenStreetMap)
   --------------------------------------------------------- */

let campusMap;               // the Leaflet map object
const markers = {};          // building id -> Leaflet marker
let activeCategory = "all";  // currently selected category button

function initMap() {
  // Create the map centered on campus
  campusMap = L.map("campus-map").setView([CAMPUS.lat, CAMPUS.lng], 16);

  // Load OpenStreetMap tiles (the map images)
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(campusMap);

  // Add one marker per building
  BUILDINGS.forEach((building) => {
    markers[building.id] = L.marker([building.lat, building.lng], { title: building.name })
      .bindPopup(`<strong>${building.name}</strong><br>${building.category}`);
  });

  renderBuildings();

  // Search box filters as you type
  document.getElementById("building-search").addEventListener("input", renderBuildings);
  document.getElementById("building-form").addEventListener("submit", (e) => e.preventDefault());

  // Category buttons
  document.getElementById("category-filters").addEventListener("click", (e) => {
    const button = e.target.closest("[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    document.querySelectorAll("#category-filters button").forEach((b) => {
      const isActive = b === button;
      b.classList.toggle("active", isActive);
      b.setAttribute("aria-pressed", String(isActive));
    });
    renderBuildings();
  });

  // Clicking a building in the list flies the map to it
  document.getElementById("building-list").addEventListener("click", (e) => {
    const item = e.target.closest("[data-building-id]");
    if (item) focusBuilding(item.dataset.buildingId);
  });

  // Deep link from Events/Dining: map.html?loc=library
  const locParam = new URLSearchParams(window.location.search).get("loc");
  if (locParam && markers[locParam]) focusBuilding(locParam);
}

// Shows only the buildings that match the search + category, on the map and in the list.
function renderBuildings() {
  const searchText = document.getElementById("building-search").value.trim().toLowerCase();
  const list = document.getElementById("building-list");

  const matches = BUILDINGS.filter((b) =>
    b.name.toLowerCase().includes(searchText) &&
    (activeCategory === "all" || b.category === activeCategory)
  );

  // Show matching markers, hide the rest
  BUILDINGS.forEach((b) => {
    if (matches.includes(b)) markers[b.id].addTo(campusMap);
    else markers[b.id].remove();
  });

  list.innerHTML = matches.length
    ? matches
        .map((b) => `
          <button type="button" class="list-group-item list-group-item-action" data-building-id="${b.id}">
            <span class="fw-semibold">${b.name}</span>
            <span class="small text-muted d-block">${b.category}</span>
          </button>`)
        .join("")
    : `<p class="list-group-item mb-0">No buildings found.</p>`;
}

// Zooms the map to one building and opens its popup.
function focusBuilding(id) {
  const building = getBuilding(id);
  const marker = markers[id];
  if (!marker.getElement()) marker.addTo(campusMap); // make sure it's visible
  campusMap.setView([building.lat, building.lng], 18);
  marker.openPopup();
}

/* ---------------------------------------------------------
   8. PAGE ROUTER - runs when the HTML has finished loading
   --------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  highlightCurrentNav();

  const page = document.body.dataset.page;
  if (page === "home") initHome();
  if (page === "events") initEvents();
  if (page === "dining") initDining();
  if (page === "map") initMap();
});
