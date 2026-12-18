// =========================================================
// Balado – Page d'accueil (recherche, idées, contact)
// Utilise commun.js et debounce.js (chargés avant ce fichier).
// =========================================================

// ----- Éléments de la page -----
const formulaire = document.querySelector(".recherche");
const champLieu = document.querySelector("#lieu");
const messageErreur = document.querySelector("#erreur-lieu");

const listeRecentes = document.querySelector("#liste-recentes");

const titreIdees = document.querySelector("#titre-idees");
const filtresDifficulte = document.querySelector("#filtres-difficulte");
const listeIdees = document.querySelector("#liste-idees");
const etatIdees = document.querySelector("#etat-idees");

// Les 3 randos mises en avant quand la recherche est vide (mêmes que la maquette)
const ID_IDEES = [1, 3, 4];
const TITRE_IDEES = "Idées pour ce week-end";
const ATTENTE_RECHERCHE = 300; // ms après la dernière frappe (debounce, S12-AV1)

// Recherches récentes : gardées dans le localStorage (3 au maximum)
const CLE_RECENTES = "balado-recentes";
const RECENTES_PAR_DEFAUT = ["Lausanne", "Morges"];
const NB_RECENTES = 3;

// Collection complète gardée en mémoire : on ne la modifie jamais,
// le filtrage travaille sur une copie (.filter() renvoie un nouveau tableau).
let toutesLesRandos = [];
let chargementTermine = false;


// "Échallens" → "echallens" : minuscules et sans accents,
// pour que « leman » trouve aussi « Léman ».
function normaliser(texte) {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}

// Difficulté cochée dans les filtres ("Toutes", "Facile", "Moyen" ou "Difficile")
function difficulteChoisie() {
  return filtresDifficulte.querySelector("input:checked").value;
}


// ----- Affichage d'une liste de randos -----
function afficherRandos(liste) {
  listeIdees.innerHTML = ""; // on vide la grille (et le skeleton) avant de la remplir
  etatIdees.classList.remove("visuellement-cache"); // les messages sont visibles dès maintenant

  if (liste.length === 0) {
    etatIdees.textContent = "Aucune rando ne correspond à ta recherche. " +
      "Essaie une autre ville (ex. Lausanne, Vevey, Nyon) ou une autre difficulté.";
    return;
  }

  etatIdees.textContent = "";
  liste.forEach(function (rando) {
    listeIdees.appendChild(creerCarte(rando));
  });
}


// ----- Recherche instantanée + filtre de difficulté -----
// Recherche vide → les idées du week-end.
// Sinon → les randos dont le titre, la commune, le lieu
// ou l'arrêt de départ contient le mot-clé.
// Puis on garde la difficulté choisie et on trie du plus facile au plus difficile.
function lancerRecherche() {
  if (!chargementTermine) return; // data.json pas encore arrivé

  const texte = champLieu.value;
  const motCle = normaliser(texte);
  const difficulte = difficulteChoisie();

  let resultats;
  if (motCle === "") {
    resultats = toutesLesRandos.filter(function (rando) {
      return ID_IDEES.includes(rando.id);
    });
  } else {
    resultats = toutesLesRandos.filter(function (rando) {
      return normaliser(rando.titre).includes(motCle) ||
             normaliser(rando.commune).includes(motCle) ||
             normaliser(rando.lieu).includes(motCle) ||
             normaliser(rando.arretDepart).includes(motCle);
    });
  }

  if (difficulte !== "Toutes") {
    resultats = resultats.filter(function (rando) {
      return rando.difficulte === difficulte;
    });
  }

  if (motCle === "") {
    titreIdees.textContent = TITRE_IDEES;
  } else {
    const pluriel = resultats.length > 1 ? "s" : "";
    titreIdees.textContent = `${resultats.length} rando${pluriel} pour « ${texte.trim()} »`;
  }

  afficherRandos(trierParDifficulte(resultats));
}

// Anti-rebond : le filtre ne tourne que 300 ms après la dernière frappe
// (fonction debounce() définie dans exercices/s12/debounce.js)
const filtrerAvecDebounce = debounce(lancerRecherche, ATTENTE_RECHERCHE);

// Enlève le message d'erreur du champ de recherche
function effacerErreur() {
  formulaire.classList.remove("recherche--erreur");
  champLieu.removeAttribute("aria-invalid");
  messageErreur.textContent = "";
}

champLieu.addEventListener("input", function () {
  effacerErreur(); // l'erreur disparaît dès que Léa recommence à écrire
  filtrerAvecDebounce();
});

// Changer de difficulté filtre tout de suite (pas besoin d'attendre)
filtresDifficulte.addEventListener("change", lancerRecherche);


// ----- Recherches récentes -----
function afficherRecentes() {
  const recentes = lireStockage(CLE_RECENTES, RECENTES_PAR_DEFAUT);
  listeRecentes.innerHTML = "";

  recentes.forEach(function (lieu) {
    const li = document.createElement("li");
    const lien = document.createElement("a");
    lien.className = "recentes__lien";
    lien.href = "index.html?lieu=" + encodeURIComponent(lieu);
    // textContent (et pas innerHTML) : le texte tapé par l'utilisateur
    // ne peut pas être interprété comme du HTML
    lien.innerHTML = '<span><span aria-hidden="true">⟲</span> <span class="recentes__texte"></span></span>' +
                     '<span aria-hidden="true">›</span>';
    lien.querySelector(".recentes__texte").textContent = lieu;
    li.appendChild(lien);
    listeRecentes.appendChild(li);
  });
}

// Met la recherche en tête de liste, sans doublon, 3 au maximum
function memoriserRecherche(texte) {
  const lieu = texte.trim();
  const recentes = lireStockage(CLE_RECENTES, RECENTES_PAR_DEFAUT).filter(function (ancien) {
    return normaliser(ancien) !== normaliser(lieu);
  });
  recentes.unshift(lieu);
  ecrireStockage(CLE_RECENTES, recentes.slice(0, NB_RECENTES));
  afficherRecentes();
}

// Clic sur une recherche récente : on reste sur la page et on filtre
listeRecentes.addEventListener("click", function (event) {
  const lien = event.target.closest(".recentes__lien");
  if (!lien) return;
  event.preventDefault();

  champLieu.value = lien.querySelector(".recentes__texte").textContent;
  effacerErreur();
  lancerRecherche();
  titreIdees.focus();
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

  memoriserRecherche(champLieu.value);
  lancerRecherche();
  titreIdees.focus(); // amène Léa (et le lecteur d'écran) sur les résultats
});


// ----- Démarrage -----
// Lien du type index.html?lieu=Morges : on pré-remplit le champ
const lieuDansAdresse = new URLSearchParams(location.search).get("lieu");
if (lieuDansAdresse) {
  champLieu.value = lieuDansAdresse;
}

afficherRecentes();

chargerRandos()
  .then(function (randos) {
    toutesLesRandos = randos;
    chargementTermine = true;
    lancerRecherche(); // le champ peut déjà contenir du texte
  })
  .catch(function (erreur) {
    console.error(erreur);
    listeIdees.innerHTML = ""; // on enlève le skeleton
    afficherErreurChargement(etatIdees);
  });

// Cœurs des cartes : ajoutent / retirent la rando des favoris
activerCoeurs(listeIdees, function () { return toutesLesRandos; });


// ----- Formulaire de contact -----
// Pas de serveur : on vérifie les champs et on affiche une confirmation.
const formContact = document.querySelector("#form-contact");
const confirmation = document.querySelector("#confirmation");
const erreurContact = document.querySelector("#erreur-contact");

formContact.addEventListener("submit", function (event) {
  event.preventDefault(); // pas de rechargement de la page

  const champNom = document.querySelector("#champ-nom");
  const champMessage = document.querySelector("#champ-message");

  // On met en évidence le premier champ vide, avec un message clair
  const champVide = [champNom, champMessage].find(function (champ) {
    return champ.value.trim() === "";
  });

  [champNom, champMessage].forEach(function (champ) {
    champ.setAttribute("aria-invalid", String(champ.value.trim() === ""));
  });

  if (champVide) {
    erreurContact.textContent = champVide === champNom
      ? "⚠ Écris ton nom."
      : "⚠ Écris ton message.";
    champVide.focus();
    return;
  }

  erreurContact.textContent = "";
  confirmation.hidden = false;
  formContact.reset(); // on vide les champs après l'envoi
});

// Si Léa écrit un nouveau message, on cache la confirmation et l'erreur
formContact.addEventListener("input", function (event) {
  confirmation.hidden = true;
  erreurContact.textContent = "";
  event.target.removeAttribute("aria-invalid");
});
