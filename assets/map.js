(function () {
  var map = L.map("map", { scrollWheelZoom: true });

  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  var leafSvg =
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#d8f3dc" d="M17.5 2.5C9 3.5 4.5 9 4.5 15.5c0 1.8.4 3.4 1.1 4.9l2-2c-.4-1.2-.6-2.5-.6-3.9 0-5.4 4-9.6 10.5-11.1-1.2 6.3-4.9 10.6-9.9 12.4l1.7 1.7c5.9-1.3 9.6-7.2 8.2-15.9z"/></svg>';

  var markers = {};
  var bounds = L.latLngBounds([]);

  window.LOCATIONS.forEach(function (loc) {
    var icon = L.divIcon({
      className: "",
      html: '<div class="garden-marker" data-slug="' + loc.slug + '">' + leafSvg + "</div>",
      iconSize: [36, 36],
      iconAnchor: [18, 34],
      popupAnchor: [0, -30],
    });

    var marker = L.marker([loc.lat, loc.lon], { icon: icon, title: loc.address }).addTo(map);

    marker.bindPopup(
      '<div class="popup-card">' +
        '<img src="' + loc.first_thumb + '" alt="Front-yard farm at ' + loc.address + '">' +
        '<div class="popup-addr">' + loc.address + "</div>" +
        '<div class="popup-count">' + loc.photo_count + " photographs · Brooklyn, NY</div>" +
        '<a class="popup-link" href="gardens/' + loc.slug + '.html">View details →</a>' +
      "</div>",
      { maxWidth: 240, closeButton: true }
    );

    markers[loc.slug] = marker;
    bounds.extend([loc.lat, loc.lon]);
  });

  var area = L.polygon(window.AREA, {
    color: "#2d6a4f",
    weight: 1.5,
    dashArray: "6 6",
    fillColor: "#40916c",
    fillOpacity: 0.12,
    interactive: false,
  }).addTo(map);
  area.bindTooltip("Floating Gardens study area", {
    permanent: true,
    direction: "center",
    className: "area-label",
  });

  var casing = { color: "#ffffff", weight: 9, opacity: 0.95, interactive: false };
  var street = { color: "#2d6a4f", weight: 5, opacity: 0.95, interactive: false };
  [window.STREETS.east7, window.STREETS.east8].forEach(function (line) {
    L.polyline(line, casing).addTo(map);
  });
  [window.STREETS.east7, window.STREETS.east8].forEach(function (line) {
    L.polyline(line, street).addTo(map);
  });

  [
    { at: [40.64545, -73.973097], line: window.STREETS.east7, text: "EAST 7TH STREET" },
    { at: [40.643508, -73.971633], line: window.STREETS.east8, text: "EAST 8TH STREET" },
  ].forEach(function (s) {
    var a = s.line[0], b = s.line[s.line.length - 1];
    var dx = (b[1] - a[1]) * Math.cos((a[0] * Math.PI) / 180);
    var dy = -(b[0] - a[0]);
    var angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (angle < 0) angle += 180;
    var icon = L.divIcon({
      className: "street-name-wrap",
      html: '<div class="street-name" style="transform: translate(-50%, -50%) rotate(' + angle.toFixed(1) + 'deg)">' + s.text + "</div>",
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
    L.marker(s.at, { icon: icon, interactive: false, keyboard: false }).addTo(map);
  });

  map.fitBounds(bounds.pad(0.25));

  var list = document.getElementById("loc-list");
  var items = Array.prototype.slice.call(list.querySelectorAll(".loc-item"));

  function activate(slug, pan) {
    items.forEach(function (el) { el.classList.toggle("active", el.dataset.slug === slug); });
    document.querySelectorAll(".garden-marker").forEach(function (el) {
      el.classList.toggle("active", el.dataset.slug === slug);
    });
    var marker = markers[slug];
    if (marker) {
      if (pan) map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 16), { duration: 0.6 });
      marker.openPopup();
    }
  }

  items.forEach(function (el) {
    el.addEventListener("click", function () { activate(el.dataset.slug, true); });
  });

  Object.keys(markers).forEach(function (slug) {
    markers[slug].on("popupopen", function () {
      items.forEach(function (el) { el.classList.toggle("active", el.dataset.slug === slug); });
      var active = list.querySelector('.loc-item[data-slug="' + slug + '"]');
      if (active) active.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  });

  var filter = document.getElementById("filter");
  filter.addEventListener("input", function () {
    var q = filter.value.trim().toLowerCase();
    items.forEach(function (el) {
      var text = el.textContent.toLowerCase();
      el.parentElement.style.display = !q || text.indexOf(q) !== -1 ? "" : "none";
    });
  });
})();
