/**
 * Base de données des stations-service — Corridor Abobo–Anyama (Abidjan)
 * Source : Google Maps / Places — Extraction du 21 juillet 2026
 * Coordonnées GPS en degrés décimaux (WGS 84)
 */
const STATIONS_BASE = [
  { id: 1,  zone: "Abobo",  reseau: "TotalEnergies",       nom: "Abobo GR",             repere: "Face Mairie d'Abobo",                       lat: 5.418292, lng: -4.013388, horaires: "5h30 – 22h00", h24: false, note: 4.1,  avis: 67,   tel: "+225 27 21 2 22324" },
  { id: 2,  zone: "Abobo",  reseau: "TotalEnergies",       nom: "Abobo SM",             repere: "Face Mairie, vers Sans Manquer",            lat: 5.417016, lng: -4.011329, horaires: "5h30 – 22h00", h24: false, note: 3.6,  avis: 87,   tel: "+225 27 21 2 22324" },
  { id: 3,  zone: "Abobo",  reseau: "TotalEnergies",       nom: "Abobo-Té",             repere: "Quartier Abobo-Té",                         lat: 5.415262, lng: -4.002820, horaires: "n.d.",         h24: false, note: 3.6,  avis: 114,  tel: null },
  { id: 4,  zone: "Abobo",  reseau: "TotalEnergies",       nom: "Abobo Dokui",          repere: "1ère station à droite venant du zoo",       lat: 5.404643, lng: -4.006288, horaires: "5h30 – 22h00", h24: false, note: 3.5,  avis: 138,  tel: "+225 27 21 2 22324" },
  { id: 5,  zone: "Abobo",  reseau: "TotalEnergies",       nom: "Abobo Azur",           repere: "Carrefour du Sable, face Oil Lybia",        lat: 5.401001, lng: -4.006725, horaires: "5h30 – 22h00", h24: false, note: 4.0,  avis: 62,   tel: "+225 27 21 2 22324" },
  { id: 6,  zone: "Abobo",  reseau: "TotalEnergies",       nom: "Abobo Casa",           repere: "Avant carrefour ex-cité universitaire",     lat: 5.438444, lng: -4.018003, horaires: "5h30 – 22h00", h24: false, note: 4.1,  avis: 32,   tel: "+225 27 21 2 22324" },
  { id: 7,  zone: "Abobo",  reseau: "Shell (Vivo Energy)", nom: "Abobo Sotra",          repere: "Face dépôt SOTRA, axe A1",                  lat: 5.437000, lng: -4.033170, horaires: "6h00 – 22h00", h24: false, note: 3.9,  avis: 71,   tel: "+225 27 21 7 52775" },
  { id: 8,  zone: "Abobo",  reseau: "Shell (Vivo Energy)", nom: "Abobote",              repere: "Route N69, près du carrefour",              lat: 5.411700, lng: -4.006190, horaires: "6h00 – 22h00", h24: false, note: 3.7,  avis: 76,   tel: "+225 27 21 7 52775" },
  { id: 9,  zone: "Abobo",  reseau: "Shell (Vivo Energy)", nom: "Abobo Autoroute",      repere: "Autoroute d'Abobo",                         lat: 5.400493, lng: -4.020535, horaires: "5h00 – 22h00", h24: false, note: 3.7,  avis: 103,  tel: null },
  { id: 10, zone: "Abobo",  reseau: "Shell (Vivo Energy)", nom: "Abobo N'Dotré (T170)", repere: "Axe T170 vers Anyama",                      lat: 5.443920, lng: -4.069240, horaires: "6h00 – 22h00", h24: false, note: 3.6,  avis: 436,  tel: "+225 27 21 7 52775" },
  { id: 11, zone: "Abobo",  reseau: "Pétro Ivoire",        nom: "Abobo Avocatier",      repere: "Quartier Avocatier, Rue 6",                 lat: 5.436244, lng: -4.030150, horaires: "24h/24",       h24: true,  note: null, avis: 1,    tel: "+225 07 07 80 8361" },
  { id: 12, zone: "Abobo",  reseau: "Pétro Ivoire",        nom: "Anonkoi Kouté",        repere: "Autoroute d'Abobo (avec restaurant)",       lat: 5.440366, lng: -4.045731, horaires: "24h/24",       h24: true,  note: 3.6,  avis: 149,  tel: "+225 05 05 76 9251" },
  { id: 13, zone: "Abobo",  reseau: "Pétro Ivoire",        nom: "Abobo Mairie",         repere: "Secteur Mairie d'Abobo",                    lat: 5.418530, lng: -4.013420, horaires: "n.d.",         h24: false, note: null, avis: 1,    tel: null },
  { id: 14, zone: "Abobo",  reseau: "Star Oil",            nom: "Abobo Complexe",       repere: "Complexe sportif d'Abobo",                  lat: 5.438130, lng: -4.014762, horaires: "24h/24",       h24: true,  note: null, avis: null, tel: "+225 07 01 98 8344" },
  { id: 15, zone: "Abobo",  reseau: "Star Oil",            nom: "Abobo T170",           repere: "Axe T170 vers Anyama",                      lat: 5.443169, lng: -4.067056, horaires: "24h/24",       h24: true,  note: 4.0,  avis: 7,    tel: null },
  { id: 16, zone: "Abobo",  reseau: "Star Oil",            nom: "Abobo Centre",         repere: "Centre d'Abobo",                            lat: 5.417984, lng: -4.011922, horaires: "24h/24",       h24: true,  note: 3.3,  avis: 27,   tel: "+225 07 08 29 4279" },
  { id: 17, zone: "Abobo",  reseau: "Star Oil",            nom: "Abobo Biabou",         repere: "Voie 7e Tranche, avant le cimetière",       lat: 5.408562, lng: -3.986841, horaires: "n.d.",         h24: false, note: 2.3,  avis: 3,    tel: null },
  { id: 18, zone: "Abobo",  reseau: "VINKO Petroleum",     nom: "Rond-point Samaké",    repere: "Rond-point Samaké, route d'Alépé",          lat: 5.415452, lng: -4.005715, horaires: "4h30 – 1h00",  h24: false, note: 3.5,  avis: 26,   tel: null },
  { id: 19, zone: "Abobo",  reseau: "Oryx Energy",         nom: "Abobo A1",             repere: "Autoroute A1",                              lat: 5.437400, lng: -4.034651, horaires: "n.d.",         h24: false, note: 4.0,  avis: 74,   tel: null },
  { id: 20, zone: "Anyama", reseau: "TotalEnergies",       nom: "Route Anyama",         repere: "A1, après l'université Abobo-Adjamé",       lat: 5.449760, lng: -4.052031, horaires: "5h30 – 22h00", h24: false, note: 3.9,  avis: 241,  tel: "+225 27 21 2 22324" },
  { id: 21, zone: "Anyama", reseau: "OLA Energy",          nom: "Anyama 2 (Sud)",       repere: "Bd Mohamed VI (sud d'Anyama)",              lat: 5.470408, lng: -4.052825, horaires: "5h30 – 23h00", h24: false, note: 3.8,  avis: 51,   tel: null },
  { id: 22, zone: "Anyama", reseau: "Sara Petroleum",      nom: "Anyama Gare",          repere: "Près de la gare routière d'Anyama",         lat: 5.480815, lng: -4.052094, horaires: "n.d.",         h24: false, note: 1.5,  avis: 2,    tel: null },
  { id: 23, zone: "Anyama", reseau: "TotalEnergies",       nom: "Anyama 2",             repere: "Voie principale, près église catholique",   lat: 5.494601, lng: -4.051974, horaires: "5h30 – 22h00", h24: false, note: 3.8,  avis: 93,   tel: "+225 27 21 2 22324" },
  { id: 24, zone: "Anyama", reseau: "Shell (Vivo Energy)", nom: "Anyama Malindi",       repere: "Gare routière / marché d'Anyama",           lat: 5.494693, lng: -4.051529, horaires: "6h00 – 22h00", h24: false, note: 3.4,  avis: 16,   tel: "+225 27 21 7 52775" },
  { id: 25, zone: "Anyama", reseau: "Corlay",              nom: "Anyama La Poste",      repere: "Face à La Poste d'Anyama",                  lat: 5.495014, lng: -4.051903, horaires: "24h/24",       h24: true,  note: 5.0,  avis: 3,    tel: "+225 27 21 2 11515" },
  { id: 26, zone: "Anyama", reseau: "OLA Energy",          nom: "Anyama",               repere: "Entrée du grand marché d'Anyama",           lat: 5.495526, lng: -4.051461, horaires: "5h30 – 23h00", h24: false, note: 3.9,  avis: 44,   tel: null }
];

/**
 * Couleurs par réseau (marqueurs de la carte).
 * Chaque marqueur est toujours accompagné de son nom (popup, liste, légende) :
 * la couleur n'est jamais le seul vecteur d'identité.
 */
const RESEAU_COLORS = {
  "TotalEnergies":       "#d84b33",
  "Shell (Vivo Energy)": "#a98b04",
  "Star Oil":            "#2268c4",
  "Pétro Ivoire":        "#1e8a4c",
  "OLA Energy":          "#9455d3",
  "Corlay":              "#00838f",
  "Sara Petroleum":      "#8a4a00",
  "VINKO Petroleum":     "#d95fa8",
  "Oryx Energy":         "#e07514",
  "Autre":               "#5c6672"
};

/**
 * Palette du graphique « stations par réseau » — 6 emplacements, ordre fixe,
 * validée (contraste + daltonisme) sur fond clair et sombre.
 * Les réseaux mono-station sont regroupés sous « Indépendants ».
 */
const CHART_ORDER = ["TotalEnergies", "Shell (Vivo Energy)", "Star Oil", "Pétro Ivoire", "OLA Energy", "Indépendants"];
const CHART_COLORS = {
  "TotalEnergies":       "#d84b33",
  "Shell (Vivo Energy)": "#a98b04",
  "Star Oil":            "#2268c4",
  "Pétro Ivoire":        "#1e8a4c",
  "OLA Energy":          "#9455d3",
  "Indépendants":        "#d95fa8"
};
const INDEPENDANTS = ["Corlay", "Sara Petroleum", "VINKO Petroleum", "Oryx Energy"];
