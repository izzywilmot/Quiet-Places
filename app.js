// Basic map
const map = L.map("map").setView([51.5074, -0.1278], 12); // London default

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Marker colors via simple DivIcons (easy & clean)
const iconFor = (type) => {
  const color =
    type === "peace" ? "#0d6efd" : // blue
    type === "love"  ? "#d63384" : // pink
    "#198754";                   // green

  return L.divIcon({
    className: "custom-pin",
    html: `<div style="
      width:14px;height:14px;border-radius:999px;
      background:${color}; border:2px solid white;
      box-shadow:0 6px 14px rgba(0,0,0,.25);
    "></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });
};

let places = [
  { lat: 51.515, lng: -0.09, type: "peace", note: "A quiet bench where the city feels softer." },
  { lat: 51.503, lng: -0.119, type: "love",  note: "We walked here and didn’t need to talk." },
  { lat: 51.509, lng: -0.14, type: "view",  note: "Look up—this street always resets me." }
];

let markers = [];
let activeFilter = "all";

// Render pins
function render() {
  markers.forEach(m => m.remove());
  markers = [];

  places
    .filter(p => activeFilter === "all" ? true : p.type === activeFilter)
    .forEach(p => {
      const marker = L.marker([p.lat, p.lng], { icon: iconFor(p.type) }).addTo(map);
      marker.bindPopup(`<strong>${p.type.toUpperCase()}</strong><br/>${escapeHtml(p.note)}`);
      markers.push(marker);
    });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (m) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[m]));
}

render();

// Bootstrap modal wiring
const placeModalEl = document.getElementById("placeModal");
const placeModal = new bootstrap.Modal(placeModalEl);

const addPinBtn = document.getElementById("addPinBtn");
const saveBtn = document.getElementById("savePlaceBtn");
const noteEl = document.getElementById("note");
const typeEl = document.getElementById("type");
const pickedLocationEl = document.getElementById("pickedLocation");
const charCountEl = document.getElementById("charCount");


let pickingMode = false;

addPinBtn.addEventListener("click", () => {
  // Enter “pick on map” mode
  pickingMode = true;
  pickedLatLng = null;

  // Optional: show a message if you have a status element
  const status = document.getElementById("status");
  if (status) status.textContent = "Click a spot on the map to drop your pin.";

  // Don’t open the modal yet — user must click the map first
});

map.on("click", (e) => {
  if (!pickingMode) return;

  pickedLatLng = e.latlng;
  pickingMode = false;

  // Reset modal fields
  noteEl.value = "";
  charCountEl.textContent = "0/140";
  pickedLocationEl.textContent = `${pickedLatLng.lat.toFixed(5)}, ${pickedLatLng.lng.toFixed(5)}`;
  saveBtn.disabled = true; // enable once note has text

  // Optional: reset status
  const status = document.getElementById("status");
  if (status) status.textContent = "Tip: click pins to read notes. Use filters to explore.";

  // Now open modal (map click already captured)
  placeModal.show();
});

// Enable Save when note is typed AND location exists
noteEl.addEventListener("input", () => {
  charCountEl.textContent = `${noteEl.value.length}/140`;
  saveBtn.disabled = !(pickedLatLng && noteEl.value.trim().length > 0);
});


noteEl.addEventListener("input", () => {
  saveBtn.disabled = !(pickedLatLng && noteEl.value.trim().length > 0);
});

saveBtn.addEventListener("click", () => {
  if (!pickedLatLng) return;

  places.push({
    lat: pickedLatLng.lat,
    lng: pickedLatLng.lng,
    type: typeEl.value,
    note: noteEl.value.trim()
  });

  placeModal.hide();
  render();
});

// Filters
document.querySelectorAll("[data-filter]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    render();
  });
});
