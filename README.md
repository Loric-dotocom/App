# Balado — Trouve ta rando

Projet M291 · Développer des interfaces utilisateurs (UI)

**Balado** permet de trouver rapidement une petite randonnée près de chez soi, adaptée au temps dont on dispose et accessible en transports publics, puis de la garder en favori.

🔗 **Site en ligne (GitHub Pages) :** <https://loric-dotocom.github.io/App/>

## Public cible
Jeunes de 16 à 25 ans, apprentis ou étudiants, sans voiture, avec peu de temps libre.
Persona : **Léa, 17 ans, apprentie à Lausanne** → [`Design/persona.md`](Design/persona.md).

## Pages
| Page | Rôle |
|---|---|
| `site/index.html` | Recherche, résultats filtrables, recherches récentes, formulaire de contact |
| `site/fiche.html?id=3` | Fiche d'une rando : durée, distance, dénivelé, prix du billet, départ, description, ouvert/fermé |
| `site/favoris.html` | Les randos gardées en favori |

## Fonctionnalités
- Recherche par ville ou arrêt de départ, avec suggestions
- Randos chargées depuis [`data.json`](data.json) avec `fetch()` (skeleton pendant le chargement, message + bouton « Réessayer » en cas d'erreur)
- Recherche instantanée : les cartes se filtrent pendant la saisie (titre, commune, lieu, arrêt, sans tenir compte des accents), message si aucun résultat
- Recherche optimisée avec un anti-rebond (*debounce*) de 300 ms
- Filtre de difficulté (Toutes / Facile / Moyen / Difficile) et tri du plus facile au plus difficile
- Recherches récentes mémorisées (3 dernières), lien direct possible : `index.html?lieu=Morges`
- Favoris : bouton ♡ sur les cartes et la fiche, enregistrés dans le `localStorage`
- Fonctionne en navigation privée : si le `localStorage` est bloqué, les données sont gardées en mémoire pendant la visite (pas de plantage)
- Formulaire de contact validé en JavaScript, messages d'erreur clairs, sans rechargement de la page (`preventDefault()`)
- Badges de difficulté (Facile / Moyen / Difficile) et de transport (BUS / TRAIN)
- Accessibilité : zones tactiles ≥ 44 px, contour de focus visible, messages lus par les lecteurs d'écran (`aria-live`), états jamais indiqués par la couleur seule, `prefers-reduced-motion` respecté
- Site responsive : barre de navigation en bas sur mobile, en haut sur grand écran

## Lancer le projet en local
`fetch()` ne fonctionne pas en ouvrant le fichier par double-clic (`file://`). Il faut un serveur local :

- **VS Code** : extension *Live Server* → clic droit sur `site/index.html` → *Open with Live Server*
- **ou Python** : `python -m http.server 8000` dans le dossier du projet, puis ouvrir <http://localhost:8000/site/index.html>

## Structure du dépôt
| Dossier / fichier | Contenu |
|---|---|
| [`brief.md`](brief.md) | Brief du projet |
| [`Design/`](Design/) | Pitch, persona, user flow, wireframes, propositions, critique, tests utilisateurs, maquette |
| [`site/`](site/) | Le site : 3 pages HTML, `css/style.css`, `js/commun.js` (code partagé : favoris, cartes, fetch) + un script par page |
| [`data.json`](data.json) | Base de données : 32 randonnées |
| [`data/`](data/) | Schéma JSON de validation, données avancées (GPS, horaires) et documentation |
| [`exercices/s12/debounce.js`](exercices/s12/debounce.js) | Atelier S12-AV1 : anti-rebond sur le champ de recherche (utilisé par l'accueil) |
| [`journal-de-bord.md`](journal-de-bord.md) | Journal de bord du projet, séance par séance |

## Technologies
HTML, CSS, JavaScript (sans framework), JSON.
