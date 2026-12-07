/* ═══════════ Plateforme cartographie stations-service Abobo–Anyama ═══════════ */
"use strict";

const LS_KEY = "stations_ajoutees_abobo_anyama";

/* ─────────── État ─────────── */
const state = {
  stations: [],          // base + ajouts
  filtered: [],
  markers: new Map(),    // id → L.Marker
  userPos: null,         // {lat, lng}
  userMarker: null,
  picking: false,        // mode « choisir sur la carte »
  sort: { key: "id", dir: 1 }
};

let memStore = null; // repli si le stockage local est indisponible
function loadAdded() {
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || memStore || []; }
  catch { return memStore || []; }
}
function saveAdded(list) {
  memStore = list;
  try { localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch { /* session seulement */ }
}

function allStations() {
  return [...STATIONS_BASE, ...loadAdded().map(s => ({ ...s, ajoutee: true }))];
}

/* ─────────── Carte Leaflet ─────────── */
const map = L.map("map", { zoomControl: true }).setView([5.448, -4.03], 13);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);
L.control.scale({ imperial: false }).addTo(map);

function colorOf(reseau) { return RESEAU_COLORS[reseau] || RESEAU_COLORS["Autre"]; }

function pinIcon(color, added) {
  const stroke = added ? "#2268c4" : "#ffffff";
  return L.divIcon({
    className: "marker-pin",
    html: `<svg width="30" height="40" viewBox="0 0 30 40">
      <path d="M15 0C6.7 0 0 6.7 0 15c0 10.5 15 25 15 25S30 25.5 30 15C30 6.7 23.3 0 15 0z" fill="${color}" stroke="${stroke}" stroke-width="2"/>
      <circle cx="15" cy="14.5" r="5.5" fill="#ffffff"/>
    </svg>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -38]
  });
}

function gmapsDir(s) {
  return `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}&travelmode=driving`;
}
function gmapsView(s) {
  return `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`;
}

function popupHtml(s) {
  const c = colorOf(s.reseau);
  const note = s.note != null ? `★ ${s.note.toFixed(1)}/5` : "note n.d.";
  const avis = s.avis != null ? ` · ${s.avis} avis` : "";
  const tel = s.tel ? `<div class="pp-row">📞 <a href="tel:${esc(s.tel.replace(/\s/g, ""))}">${esc(s.tel)}</a></div>` : "";
  const dist = state.userPos ? `<div class="pp-row">📏 à ${fmtDist(distanceM(state.userPos, s))} de votre position</div>` : "";
  const badge = s.ajoutee ? ` <span class="badge bnew">ajoutée</span>` : "";
  return `
    <div class="pp-reseau" style="color:${c}">${esc(s.reseau)}</div>
    <div class="pp-nom">${esc(s.nom)}${badge}</div>
    <div class="pp-row">📍 ${esc(s.repere || "—")} · <strong>${esc(s.zone)}</strong></div>
    <div class="pp-row">🕒 ${esc(s.horaires || "n.d.")} · ${note}${avis}</div>
    ${tel}${dist}
    <div class="pp-actions">
      <a class="pp-btn" href="${gmapsDir(s)}" target="_blank" rel="noopener">🧭 Y aller (itinéraire)</a>
      <a class="pp-btn alt" href="${gmapsView(s)}" target="_blank" rel="noopener">🗺️ Google Maps</a>
    </div>`;
}

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, m =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

/* ─────────── Distance (Haversine) ─────────── */
function distanceM(a, b) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function fmtDist(m) { return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`; }

/* ─────────── Filtres + liste ─────────── */
const $ = sel => document.querySelector(sel);

function applyFilters() {
  const q = $("#f-search").value.trim().toLowerCase();
  const zone = $("#f-zone").value;
  const reseau = $("#f-reseau").value;
  const h24 = $("#f-24h").checked;

  state.filtered = state.stations.filter(s =>
    (!zone || s.zone === zone) &&
    (!reseau || s.reseau === reseau) &&
    (!h24 || s.h24) &&
    (!q || `${s.nom} ${s.repere} ${s.reseau} ${s.zone}`.toLowerCase().includes(q))
  );

  if (state.userPos) {
    state.filtered.sort((a, b) => distanceM(state.userPos, a) - distanceM(state.userPos, b));
  }

  renderList();
  renderMarkers();
}

function renderList() {
  const ul = $("#station-list");
  ul.innerHTML = "";
  $("#list-count").textContent = `${state.filtered.length} station${state.filtered.length > 1 ? "s" : ""}`;

  for (const s of state.filtered) {
    const li = document.createElement("li");
    li.className = "station-item";
    li.dataset.id = s.id;
    const note = s.note != null ? `★ ${s.note.toFixed(1)}` : "★ n.d.";
    const dist = state.userPos ? `<span class="si-dist">${fmtDist(distanceM(state.userPos, s))}</span>` : "";
    li.innerHTML = `
      <span class="dot" style="background:${colorOf(s.reseau)}"></span>
      <div class="si-body">
        <div class="si-name">${esc(s.nom)}
          ${s.h24 ? '<span class="badge b24">24h/24</span>' : ""}
          ${s.ajoutee ? '<span class="badge bnew">ajoutée</span>' : ""}
          ${dist}
        </div>
        <div class="si-meta">${esc(s.reseau)} · ${esc(s.zone)}</div>
        <div class="si-sub">${esc(s.repere || "")} · ${note}</div>
      </div>
      <a class="si-go" href="${gmapsDir(s)}" target="_blank" rel="noopener"
         title="Itinéraire vers ${esc(s.nom)}" aria-label="Itinéraire vers ${esc(s.nom)}">🧭</a>`;
    li.addEventListener("click", e => {
      if (e.target.closest(".si-go")) return; // laisser le lien itinéraire agir
      focusStation(s.id);
    });
    ul.appendChild(li);
  }
}

function focusStation(id) {
  const s = state.stations.find(x => x.id === id);
  const m = state.markers.get(id);
  if (!s || !m) return;
  showView("carte");
  map.flyTo([s.lat, s.lng], 16, { duration: .8 });
  m.openPopup();
  document.querySelectorAll(".station-item").forEach(li =>
    li.classList.toggle("selected", Number(li.dataset.id) === id));
}

function renderMarkers() {
  const visible = new Set(state.filtered.map(s => s.id));
  for (const [id, m] of state.markers) {
    if (visible.has(id)) { if (!map.hasLayer(m)) m.addTo(map); }
    else if (map.hasLayer(m)) m.remove();
  }
}

function buildMarkers() {
  for (const m of state.markers.values()) m.remove();
  state.markers.clear();
  for (const s of state.stations) {
    const m = L.marker([s.lat, s.lng], {
      icon: pinIcon(colorOf(s.reseau), s.ajoutee),
      title: `${s.nom} — ${s.reseau}`
    });
    m.bindPopup(() => popupHtml(s), { maxWidth: 320 });
    state.markers.set(s.id, m);
  }
}

/* ─────────── Légende + sélecteurs de réseau ─────────── */
function fillReseauControls() {
  const reseaux = [...new Set(state.stations.map(s => s.reseau))];
  $("#f-reseau").innerHTML = `<option value="">Tous réseaux</option>` +
    reseaux.map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join("");
  $("#add-reseau").innerHTML =
    [...new Set([...Object.keys(RESEAU_COLORS).filter(r => r !== "Autre"), ...reseaux])]
      .map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join("") +
    `<option value="Autre">Autre</option>`;
  $("#legend-items").innerHTML = reseaux.map(r =>
    `<div class="legend-item"><span class="dot" style="background:${colorOf(r)}"></span>${esc(r)}</div>`).join("");
}

/* ─────────── Géolocalisation inspecteur ─────────── */
$("#btn-locate").addEventListener("click", () => {
  if (!navigator.geolocation) { toast("Géolocalisation non disponible sur ce navigateur."); return; }
  toast("Localisation en cours…");
  navigator.geolocation.getCurrentPosition(pos => {
    state.userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    if (state.userMarker) state.userMarker.remove();
    state.userMarker = L.circleMarker([state.userPos.lat, state.userPos.lng], {
      radius: 9, color: "#ffffff", weight: 3, fillColor: "#2268c4", fillOpacity: 1
    }).addTo(map).bindPopup("📍 Vous êtes ici");
    map.flyTo([state.userPos.lat, state.userPos.lng], 14);
    applyFilters(); // retri par distance
    toast("Stations triées par distance depuis votre position.");
  }, () => toast("Impossible d'obtenir votre position (autorisation refusée ?)."));
});

/* ─────────── Statistiques ─────────── */
function renderStats() {
  const st = state.stations;
  const notes = st.filter(s => s.note != null);
  const zones = { Abobo: st.filter(s => s.zone === "Abobo").length, Anyama: st.filter(s => s.zone === "Anyama").length };

  $("#st-total").textContent = st.length;
  $("#st-zones-detail").textContent = `Abobo (${zones.Abobo}) · Anyama (${zones.Anyama})`;
  $("#st-reseaux").textContent = new Set(st.map(s => s.reseau)).size;
  $("#st-24h").textContent = st.filter(s => s.h24).length;
  $("#st-note").textContent = notes.length
    ? (notes.reduce((t, s) => t + s.note, 0) / notes.length).toFixed(1).replace(".", ",")
    : "–";

  // Barres par réseau (majors + « Indépendants » regroupés — ordre et couleurs validés)
  const counts = {};
  for (const s of st) {
    const key = CHART_ORDER.includes(s.reseau) ? s.reseau : "Indépendants";
    counts[key] = (counts[key] || 0) + 1;
  }
  barChart("#chart-reseau",
    CHART_ORDER.filter(r => counts[r]).map(r => ({ label: r, value: counts[r], color: CHART_COLORS[r] })));

  // Zones + 24h : magnitude d'une même mesure → un seul ton neutre par graphe
  barChart("#chart-zone", [
    { label: "Abobo",  value: zones.Abobo,  color: "#5c8299" },
    { label: "Anyama", value: zones.Anyama, color: "#5c8299" }
  ]);
  barChart("#chart-24h", [
    { label: "Ouvertes 24h/24", value: st.filter(s => s.h24).length,  color: "#1e8a4c" },
    { label: "Horaires limités", value: st.filter(s => !s.h24).length, color: "#8a929e" }
  ]);

  // Top fréquentation
  const top = [...st].filter(s => s.avis != null).sort((a, b) => b.avis - a.avis).slice(0, 6);
  barChart("#chart-avis", top.map(s => ({
    label: s.nom, value: s.avis, color: colorOf(s.reseau), id: s.id
  })));
}

function barChart(sel, rows) {
  const max = Math.max(...rows.map(r => r.value), 1);
  const el = $(sel);
  el.innerHTML = rows.map(r => `
    <div class="bar-row" ${r.id ? `data-id="${r.id}" style="cursor:pointer" title="Voir ${esc(r.label)} sur la carte"` : ""}>
      <span class="bar-label">${esc(r.label)}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(r.value / max * 100).toFixed(1)}%;background:${r.color}"></div></div>
      <span class="bar-value">${r.value}</span>
    </div>`).join("");
  el.querySelectorAll(".bar-row[data-id]").forEach(row =>
    row.addEventListener("click", () => focusStation(Number(row.dataset.id))));
}

/* ─────────── Répertoire (table) ─────────── */
function renderTable() {
  const tbody = $("#repertoire-table tbody");
  const { key, dir } = state.sort;
  const rows = [...state.stations].sort((a, b) => {
    const va = a[key], vb = b[key];
    if (va == null) return 1;
    if (vb == null) return -1;
    return (typeof va === "number" ? va - vb : String(va).localeCompare(String(vb), "fr")) * dir;
  });
  tbody.innerHTML = rows.map(s => `
    <tr>
      <td>${s.id}${s.ajoutee ? ' <span class="badge bnew">ajoutée</span>' : ""}</td>
      <td>${esc(s.zone)}</td>
      <td><span class="dot" style="background:${colorOf(s.reseau)};display:inline-block;vertical-align:-1px"></span> ${esc(s.reseau)}</td>
      <td><strong>${esc(s.nom)}</strong></td>
      <td>${esc(s.repere || "—")}</td>
      <td>${esc(s.horaires || "n.d.")}</td>
      <td>${s.note != null ? s.note.toFixed(1) : "n.d."}</td>
      <td>${s.avis != null ? s.avis : "n.d."}</td>
      <td>${s.tel ? `<a href="tel:${esc(s.tel.replace(/\s/g, ""))}">${esc(s.tel)}</a>` : "n.d."}</td>
      <td class="t-actions">
        <button class="t-btn" data-focus="${s.id}">🗺️ Carte</button>
        <a class="t-btn" href="${gmapsDir(s)}" target="_blank" rel="noopener">🧭 Y aller</a>
        ${s.ajoutee ? `<button class="t-btn" data-del="${s.id}" title="Supprimer cette station ajoutée">🗑</button>` : ""}
      </td>
    </tr>`).join("");

  tbody.querySelectorAll("[data-focus]").forEach(b =>
    b.addEventListener("click", () => focusStation(Number(b.dataset.focus))));
  tbody.querySelectorAll("[data-del]").forEach(b =>
    b.addEventListener("click", () => {
      const id = Number(b.dataset.del);
      if (!confirm("Supprimer cette station ajoutée ?")) return;
      saveAdded(loadAdded().filter(s => s.id !== id));
      refresh();
      toast("Station supprimée.");
    }));
}

document.querySelectorAll("th[data-sort]").forEach(th =>
  th.addEventListener("click", () => {
    const key = th.dataset.sort;
    state.sort.dir = state.sort.key === key ? -state.sort.dir : 1;
    state.sort.key = key;
    renderTable();
  }));

/* ─────────── Export CSV ─────────── */
$("#btn-export").addEventListener("click", () => {
  const head = ["N°", "Zone", "Réseau", "Station", "Localisation / Repère", "Latitude", "Longitude", "Horaires", "Note (/5)", "Nb avis", "Téléphone", "Origine"];
  const lines = [head.join(";")];
  for (const s of state.stations) {
    lines.push([
      s.id, s.zone, s.reseau, s.nom, s.repere || "", s.lat, s.lng,
      s.horaires || "n.d.", s.note != null ? s.note : "n.d.", s.avis != null ? s.avis : "n.d.",
      s.tel || "n.d.", s.ajoutee ? "Ajoutée (plateforme)" : "Base Google Places 21/07/2026"
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(";"));
  }
  // BOM UTF-8 pour qu'Excel lise correctement les accents
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "stations_abobo_anyama.csv";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Export CSV téléchargé.");
});

/* ─────────── Ajout de station ─────────── */
const modal = $("#modal-add");
const form = $("#form-add");

function openModal() { modal.classList.remove("hidden"); form.nom.focus(); }
function closeModal() { modal.classList.add("hidden"); }

$("#btn-add").addEventListener("click", openModal);
$("#btn-add-2").addEventListener("click", openModal);
$("#modal-close").addEventListener("click", closeModal);
$("#form-cancel").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeModal(); stopPicking(); }
});

// Choisir la position en cliquant sur la carte
$("#btn-pick-map").addEventListener("click", () => {
  state.picking = true;
  closeModal();
  showView("carte");
  $("#pick-banner").classList.remove("hidden");
});
$("#pick-cancel").addEventListener("click", () => { stopPicking(); openModal(); });

function stopPicking() {
  state.picking = false;
  $("#pick-banner").classList.add("hidden");
}

map.on("click", e => {
  if (!state.picking) return;
  form.lat.value = e.latlng.lat.toFixed(6);
  form.lng.value = e.latlng.lng.toFixed(6);
  stopPicking();
  openModal();
  toast("Position récupérée depuis la carte.");
});

$("#btn-use-gps").addEventListener("click", () => {
  if (!navigator.geolocation) { toast("Géolocalisation non disponible."); return; }
  navigator.geolocation.getCurrentPosition(pos => {
    form.lat.value = pos.coords.latitude.toFixed(6);
    form.lng.value = pos.coords.longitude.toFixed(6);
    toast("Position GPS récupérée.");
  }, () => toast("Impossible d'obtenir votre position."));
});

form.addEventListener("submit", e => {
  e.preventDefault();
  const fd = new FormData(form);
  const horaires = (fd.get("horaires") || "").trim();
  const added = loadAdded();
  const nextId = Math.max(...allStations().map(s => s.id), 0) + 1;
  added.push({
    id: nextId,
    zone: fd.get("zone"),
    reseau: fd.get("reseau"),
    nom: fd.get("nom").trim(),
    repere: (fd.get("repere") || "").trim() || null,
    lat: Number(fd.get("lat")),
    lng: Number(fd.get("lng")),
    horaires: horaires || "n.d.",
    h24: /24\s*h/i.test(horaires),
    note: null,
    avis: null,
    tel: (fd.get("tel") || "").trim() || null
  });
  saveAdded(added);
  form.reset();
  closeModal();
  refresh();
  focusStation(nextId);
  toast("Station ajoutée à la base ✔");
});

/* ─────────── Navigation entre vues ─────────── */
function showView(name) {
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `view-${name}`));
  document.querySelectorAll(".tab").forEach(t => {
    const active = t.dataset.view === name;
    t.classList.toggle("active", active);
    t.setAttribute("aria-selected", active);
  });
  if (name === "carte") setTimeout(() => map.invalidateSize(), 60);
}
document.querySelectorAll(".tab").forEach(t =>
  t.addEventListener("click", () => showView(t.dataset.view)));

/* ─────────── Toast ─────────── */
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 3200);
}

/* ─────────── Init / refresh ─────────── */
["f-search", "f-zone", "f-reseau", "f-24h"].forEach(id =>
  $("#" + id).addEventListener("input", applyFilters));

function refresh() {
  state.stations = allStations();
  fillReseauControls();
  buildMarkers();
  applyFilters();
  renderStats();
  renderTable();
}

refresh();
map.fitBounds(L.latLngBounds(state.stations.map(s => [s.lat, s.lng])).pad(0.08));
