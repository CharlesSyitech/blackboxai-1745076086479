# Cartographie des stations-service — Corridor Abobo–Anyama

Plateforme web statique (HTML/CSS/JS, sans étape de build) qui cartographie les
26 stations-service recensées entre Abobo et Anyama (District Autonome d'Abidjan).

Source des données : Google Maps / Places, extraction du 21 juillet 2026
(coordonnées GPS en WGS 84).

## Fonctionnalités

- **Carte** (Leaflet + fond OpenStreetMap) : marqueurs colorés par réseau, légende,
  popups avec itinéraire Google Maps, recherche, filtres zone / réseau / 24h/24,
  tri par distance depuis la position de l'utilisateur.
- **Statistiques** : chiffres clés, stations par réseau, répartition par zone,
  couverture nocturne, stations les plus fréquentées, points à retenir.
- **Répertoire** : tableau triable, export CSV (compatible Excel).
- **Ajout de stations** : formulaire (position par clic sur la carte ou GPS) ;
  les ajouts sont conservés dans le navigateur (`localStorage`) et inclus dans l'export.

## Lancer en local

Ouvrir `index.html` dans un navigateur suffit. Pour la géolocalisation, servir le
dossier en HTTP(S), par exemple :

```bash
cd cartographie-stations
python3 -m http.server 8000
# puis http://localhost:8000
```

Le dossier peut être publié tel quel sur n'importe quel hébergement statique
(GitHub Pages, Netlify, etc.).

## Structure

```
cartographie-stations/
├── index.html         # structure des trois vues + modale d'ajout
├── css/style.css      # thème clair/sombre, mise en page responsive
├── js/data.js         # base des 26 stations + couleurs des réseaux
├── js/app.js          # logique (carte, filtres, stats, répertoire, ajout, export)
└── vendor/leaflet/    # Leaflet 1.9.4 (licence BSD-2-Clause)
```

Pour mettre à jour la base de référence, modifier `STATIONS_BASE` dans `js/data.js`.
