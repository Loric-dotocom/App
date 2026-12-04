// =========================================================
// Balado – Page d'accueil
// =========================================================

// ----- Éléments de la page -----
const formulaire = document.querySelector(".recherche");
const champLieu = document.querySelector("#lieu");
const messageErreur = document.querySelector("#erreur-lieu");

const titreIdees = document.querySelector("#titre-idees");
const listeIdees = document.querySelector("#liste-idees");
const etatIdees = document.querySelector("#etat-idees");

// Les 3 randos mises en avant quand la recherche est vide (mêmes que la maquette)
const ID_IDEES = [1, 3, 4];
const TITRE_IDEES = "Idées pour ce week-end";
const ATTENTE_RECHERCHE = 300; // ms après la dernière frappe (debounce, S12-AV1)

// Collection complète gardée en mémoire : on ne la modifie jamais,
// le filtrage travaille sur une copie (.filter() renvoie un nouveau tableau).
let toutesLesRandos = [];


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
  if (tags.includes("vignes")) return "carte__photo--vignes";
  if (tags.includes("gorges")) return "carte__photo--gorges";
  return "carte__photo--foret";
}

// "Échallens" → "echallens" : minuscules et sans accents,
// pour que « leman » trouve aussi « Léman ».
function normaliser(texte) {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}

// Crée le HTML d'une carte à partir d'une fiche de data.json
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
    <button type="button" class="coeur" aria-pressed="false"
            aria-label="Ajouter ${rando.titre} aux favoris">♡</button>
  `;
  return li;
}


// ----- Affichage d'une liste de randos -----
function afficherRandos(liste) {
  listeIdees.innerHTML = ""; // on vide la grille (et le skeleton) avant de la remplir
  etatIdees.classList.remove("visuellement-cache"); // les messages sont visibles dès maintenant

  if (liste.length === 0) {
    etatIdees.textContent = "Aucune rando ne correspond à ta recherche.";
    return;
  }

  etatIdees.textContent = "";
  liste.forEach(function (rando) {
    listeIdees.appendChild(creerCarte(rando));
  });
}


// ----- Recherche instantanée (e3-4) -----
// Recherche vide → on remet les idées du week-end.
// Sinon → on garde les randos dont le titre, la commune, le lieu
// ou l'arrêt de départ contient le mot-clé.
function lancerRecherche(texte) {
  const motCle = normaliser(texte);

  if (motCle === "") {
    titreIdees.textContent = TITRE_IDEES;
    afficherRandos(toutesLesRandos.filter(function (rando) {
      return ID_IDEES.includes(rando.id);
    }));
    return;
  }

  const resultats = toutesLesRandos.filter(function (rando) {
    return normaliser(rando.titre).includes(motCle) ||
           normaliser(rando.commune).includes(motCle) ||
           normaliser(rando.lieu).includes(motCle) ||
           normaliser(rando.arretDepart).includes(motCle);
  });

  const pluriel = resultats.length > 1 ? "s" : "";
  titreIdees.textContent = `${resultats.length} rando${pluriel} pour « ${texte.trim()} »`;
  afficherRandos(resultats);
}

// Anti-rebond : le filtre ne tourne que 300 ms après la dernière frappe
// (fonction debounce() définie dans exercices/s12/debounce.js)
const filtrerAvecDebounce = debounce(lancerRecherche, ATTENTE_RECHERCHE);

champLieu.addEventListener("input", function () {
  // L'erreur disparaît dès que Léa recommence à écrire
  formulaire.classList.remove("recherche--erreur");
  champLieu.removeAttribute("aria-invalid");
  messageErreur.textContent = "";

  filtrerAvecDebounce(champLieu.value);
});


// ----- Bouton « Chercher des randos » (submit) -----
// On ne recharge jamais la page : on filtre tout de suite sur place.
formulaire.addEventListener("submit", function (event) {
  event.preventDefault();

  if (champLieu.value.trim() === "") {
    formulaire.classList.add("recherche--erreur");
    champLieu.setAttribute("aria-invalid", "true");
    messageErreur.textContent = "⚠ Écris une ville ou un arrêt pour lancer la recherche.";
    champLieu.focus();
    return;
  }

  lancerRecherche(champLieu.value);
  titreIdees.focus(); // amène Léa (et le lecteur d'écran) sur les résultats
});


// ----- Chargement des randos depuis data.json (fetch) -----
fetch("../data.json")
  .then(function (reponse) {
    if (!reponse.ok) {
      throw new Error("Erreur HTTP " + reponse.status);
    }
    return reponse.json(); // transforme le texte JSON en tableau JavaScript
  })
  .then(function (randos) {
    toutesLesRandos = randos;
    lancerRecherche(champLieu.value); // le champ peut déjà contenir du texte
  })
  .catch(function (erreur) {
    console.error(erreur);
    listeIdees.innerHTML = ""; // on enlève le skeleton
    etatIdees.classList.remove("visuellement-cache");
    etatIdees.textContent = "⚠ Impossible de charger les randos. Réessaie plus tard.";
  });


// ----- Bouton cœur (visuel seulement pour l'instant) -----
// TODO : enregistrer les favoris dans le localStorage
// Les cartes sont créées après le fetch : on écoute donc les clics sur la liste
// entière (« délégation d'événement ») plutôt que sur chaque cœur.
listeIdees.addEventListener("click", function (event) {
  const coeur = event.target.closest(".coeur");
  if (!coeur) return;

  const estFavori = coeur.getAttribute("aria-pressed") === "true";
  coeur.setAttribute("aria-pressed", String(!estFavori));
  coeur.textContent = estFavori ? "♡" : "♥";

  // Micro-interaction : petit « pop » pour confirmer le clic.
  // On retire la classe puis on force le navigateur à recalculer (offsetWidth)
  // pour que l'animation reparte à chaque clic.
  coeur.classList.remove("coeur--pop");
  void coeur.offsetWidth;
  coeur.classList.add("coeur--pop");
});


// ----- Formulaire de contact (e3-4, étapes 3 et 4) -----
const formContact = document.querySelector("#form-contact");
const confirmation = document.querySelector("#confirmation");

formContact.addEventListener("submit", function (event) {
  event.preventDefault(); // pas de rechargement de la page

  const nom = document.querySelector("#champ-nom").value.trim();
  const message = document.querySelector("#champ-message").value.trim();

  if (nom.length === 0 || message.length === 0) {
    return; // les champs sont « required », le navigateur prévient déjà
  }

  confirmation.hidden = false;
  formContact.reset(); // on vide les champs après l'envoi
});

// Si Léa écrit un nouveau message, on cache l'ancienne confirmation
formContact.addEventListener("input", function () {
  confirmation.hidden = true;
});
