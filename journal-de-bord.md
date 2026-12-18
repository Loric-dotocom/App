# Journal de bord — Balado

Projet M291 · Développer des interfaces utilisateurs (UI)

Chaque entrée résume le travail fait pendant la séance, avec les commits correspondants.

| Date | Travail réalisé | Difficultés / décisions |
|---|---|---|
| 02.10.2026 | Création du dépôt. Pitch de l'app, user flow (avec diagramme Mermaid) et premier wireframe de Balado. | Choix du public cible : jeunes sans voiture, avec peu de temps libre. |
| 08.10.2026 | Finalisation du design : brief, persona (Léa, 17 ans), wireframes, 3 propositions de design générées par l'IA et leur critique comparative. | Choisir une seule proposition et justifier pourquoi dans `Design/critique.md`. |
| 09.10.2026 | Audit d'accessibilité, protocole de test utilisateur, test simulé puis test réel avec Léo. 2 correctifs appliqués à la maquette. | Le test a montré qu'on ne voyait pas si le départ était en bus ou en train → ajout du badge BUS / TRAIN. |
| 30.10.2026 | Page d'accueil responsive (mobile first) : en-tête, recherche, recherches récentes, idées de randos. | Navigation en bas sur mobile et en haut sur ordinateur ; mise en page avec CSS Grid. |
| 06.11.2026 | Base de données `data.json` : 5 fiches à la main, puis 32 fiches (7 lieux × 3 difficultés). Ateliers S10 : schéma JSON de validation et données imbriquées (GPS, horaires). Alignement du brief et de l'accueil sur les données. | Garder des ids numériques et des noms de champs cohérents entre les fichiers. |
| 20.11.2026 | Chargement des idées depuis `data.json` avec `fetch()`. Atelier S12 : anti-rebond (*debounce*) sur la recherche. README et page d'entrée pour GitHub Pages. | `fetch()` ne marche pas en `file://` : il faut un serveur local (Live Server). |
| 04.12.2026 | Recherche instantanée et filtrage par mot-clé (sans accents). Micro-interactions : survol des cartes, fondu, skeleton de chargement, respect de `prefers-reduced-motion`. | Animation `backwards` et pas `both`, sinon le survol des cartes ne marchait plus. |
| 18.12.2026 | Vérification finale. Création de la fiche rando (`fiche.html`) et de la page Favoris (`favoris.html`), qui donnaient une erreur 404. Favoris enregistrés dans le `localStorage`. Filtre de difficulté, tri du plus facile au plus difficile, recherches récentes mémorisées. Messages d'erreur clairs (formulaire de contact, rando introuvable, chargement impossible avec bouton « Réessayer »). Tests sur mobile, ordinateur et avec un stockage bloqué. Mise à jour du README et du brief. | En navigation privée, certains navigateurs bloquent le `localStorage` : toutes les lectures/écritures passent par `try/catch` avec une mémoire de secours, pour que le site ne plante jamais. |

## Bilan

- **Ce qui fonctionne :** les 4 écrans du brief (recherche, résultats, fiche, favoris), sur mobile, tablette et ordinateur, y compris en navigation privée.
- **Ce qui pourrait être amélioré :** vraies photos à la place des dégradés, carte des départs avec les coordonnées GPS de `data/data-avance.json`, envoi réel du formulaire de contact.
