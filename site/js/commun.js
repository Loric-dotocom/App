// =========================================================
// Balado – Code commun à toutes les pages
// (accueil, fiche, favoris). Chargé AVANT le script de la page.
// =========================================================

// Ordre de tri : de la plus facile à la plus difficile (brief)
const ORDRE_DIFFICULTE = { Facile: 1, Moyen: 2, Difficile: 3 };


// ----- Stockage local protégé (navigation privée) -----
// En navigation privée, certains navigateurs bloquent le localStorage
// ou lancent une erreur quand on écrit dedans. On essaie donc toujours
// avec try/catch : si ça échoue, on garde les données en mémoire
// (elles sont perdues en quittant la page, mais le site ne plante pas).
const memoireDeSecours = {};

function lireStockage(cle, valeurParDefaut) {
  try {
    const texte = localStorage.getItem(cle);
    return texte === null ? valeurParDefaut : JSON.parse(texte);
  } catch (erreur) {
    return cle in memoireDeSecours ? memoireDeSecours[cle] : valeurParDefaut;
  }
}

function ecrireStockage(cle, valeur) {
  memoireDeSecours[cle] = valeur;
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch (erreur) {
    // Stockage indisponible : la mémoire de secours suffit
  }
}


// ----- Favoris (tableau d'ids, ex. [1, 4, 12]) -----
const CLE_FAVORIS = "balado-favoris";

function lireFavoris() {
  const favoris = lireStockage(CLE_FAVORIS, []);
  return Array.isArray(favoris) ? favoris : []; // données abîmées → liste vide
}

function estFavori(id) {
  return lireFavoris().includes(id);
}

// Ajoute ou retire une rando des favoris, renvoie le nouvel état
function basculerFavori(id) {
  const favoris = lireFavoris();
  const position = favoris.indexOf(id);

  if (position === -1) {
    favoris.push(id);
  } else {
    favoris.splice(position, 1);
  }
  ecrireStockage(CLE_FAVORIS, favoris);
  return position === -1;
}


// ----- Petites fonctions utilitaires -----

// 90 → "1 h 30", 120 → "2 h", 45 → "45 min"
function formaterDuree(minutes) {
  const heures = Math.floor(minutes / 60);
  const reste = minutes % 60;
  if (heures === 0) return reste + " min";
  if (reste === 0) return heures + " h";
  return heures + " h " + String(reste).padStart(2, "0");
}

// Choisit le dégradé de la photo selon les mots-clés
function classePhoto(tags) {
  if (tags.includes("vignes")) return "photo--vignes";
  if (tags.includes("gorges")) return "photo--gorges";
  return "photo--foret";
}

// Trie une copie de la liste : difficulté, puis durée
function trierParDifficulte(liste) {
  return liste.slice().sort(function (a, b) {
    return (ORDRE_DIFFICULTE[a.difficulte] - ORDRE_DIFFICULTE[b.difficulte]) ||
           (a.duree - b.duree);
  });
}


// ----- Bouton cœur -----
// Met le bouton dans le bon état (texte, couleur, texte lu à l'écran)
function mettreAJourCoeur(bouton, titre, actif) {
  bouton.setAttribute("aria-pressed", String(actif));
  bouton.setAttribute("aria-label",
    (actif ? "Retirer " : "Ajouter ") + titre + (actif ? " des favoris" : " aux favoris"));
  bouton.querySelector(".coeur__icone").textContent = actif ? "♥" : "♡";
}

// Micro-interaction : petit « pop » pour confirmer le clic.
// On retire la classe puis on force le navigateur à recalculer (offsetWidth)
// pour que l'animation reparte à chaque clic.
function animerCoeur(bouton) {
  bouton.classList.remove("coeur--pop");
  void bouton.offsetWidth;
  bouton.classList.add("coeur--pop");
}


// ----- Carte d'une rando (utilisée sur l'accueil et les favoris) -----
function creerCarte(rando) {
  const li = document.createElement("li");
  li.className = "carte";
  li.innerHTML = `
    <div class="carte__photo ${classePhoto(rando.tags)}" aria-hidden="true"></div>
    <div class="carte__texte">
      <h3 class="carte__nom"><a href="fiche.html?id=${rando.id}">${rando.titre}</a></h3>
      <p class="carte__infos">${formaterDuree(rando.duree)} · ${rando.distance} km
        <span class="badge badge--${rando.difficulte.toLowerCase()}">${rando.difficulte}</span></p>
      <p class="carte__depart"><span class="badge badge--transport">${rando.transport}</span>
        ${rando.arretDepart} · ${rando.acces}</p>
    </div>
    <button type="button" class="coeur" data-id="${rando.id}">
      <span class="coeur__icone" aria-hidden="true"></span>
    </button>
  `;
  mettreAJourCoeur(li.querySelector(".coeur"), rando.titre, estFavori(rando.id));
  return li;
}

// Les cartes sont créées après le fetch : on écoute donc les clics sur la
// liste entière (« délégation d'événement ») plutôt que sur chaque cœur.
// "apresClic" (facultatif) permet à une page de réagir, ex. la page Favoris.
function activerCoeurs(liste, randos, apresClic) {
  liste.addEventListener("click", function (event) {
    const coeur = event.target.closest(".coeur");
    if (!coeur) return;

    const id = Number(coeur.dataset.id);
    const rando = randos().find(function (r) { return r.id === id; });
    const actif = basculerFavori(id);

    mettreAJourCoeur(coeur, rando.titre, actif);
    animerCoeur(coeur);
    if (apresClic) apresClic(coeur, actif);
  });
}


// ----- Chargement des randos depuis data.json (fetch) -----
// Renvoie une promesse : le tableau des randos, ou une erreur.
function chargerRandos() {
  return fetch("../data.json").then(function (reponse) {
    if (!reponse.ok) {
      throw new Error("Erreur HTTP " + reponse.status);
    }
    return reponse.json(); // transforme le texte JSON en tableau JavaScript
  });
}

// Message d'erreur + bouton « Réessayer » (recharge la page)
function afficherErreurChargement(zoneMessage) {
  zoneMessage.classList.remove("visuellement-cache");
  zoneMessage.innerHTML = `⚠ Impossible de charger les randos. Vérifie ta connexion.
    <button type="button" class="lien-bouton">Réessayer</button>`;
  zoneMessage.querySelector("button").addEventListener("click", function () {
    location.reload();
  });
}
