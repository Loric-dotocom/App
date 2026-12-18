// =========================================================
// Balado – Page des favoris
// Utilise commun.js (chargé avant ce fichier).
// =========================================================

const listeFavoris = document.querySelector("#liste-favoris");
const etatFavoris = document.querySelector("#etat-favoris");

let toutesLesRandos = [];

// Liste vide : on explique quoi faire et on propose un lien
function afficherListeVide() {
  etatFavoris.innerHTML = 'Tu n\'as pas encore de favori. Touche le ♡ d\'une rando pour la garder ici. ' +
    '<a href="index.html">Chercher une rando</a>';
}

function afficherFavoris() {
  const favoris = lireFavoris();
  const randos = trierParDifficulte(toutesLesRandos.filter(function (rando) {
    return favoris.includes(rando.id);
  }));

  listeFavoris.innerHTML = "";
  if (randos.length === 0) {
    afficherListeVide();
    return;
  }

  const pluriel = randos.length > 1 ? "s" : "";
  etatFavoris.textContent = randos.length + " rando" + pluriel + " en favori.";
  randos.forEach(function (rando) {
    listeFavoris.appendChild(creerCarte(rando));
  });
}

chargerRandos()
  .then(function (randos) {
    toutesLesRandos = randos;
    afficherFavoris();
  })
  .catch(function (erreur) {
    console.error(erreur);
    afficherErreurChargement(etatFavoris);
  });

// Retirer un favori : la carte disparaît de la liste, le focus va sur le
// message (sinon il serait perdu avec le bouton supprimé)
activerCoeurs(listeFavoris, function () { return toutesLesRandos; }, function (coeur, actif) {
  if (actif) return;
  coeur.closest(".carte").remove();

  const restants = listeFavoris.children.length;
  if (restants === 0) {
    afficherListeVide();
  } else {
    etatFavoris.textContent = "Rando retirée. " + restants + " rando" +
      (restants > 1 ? "s" : "") + " en favori.";
  }
  etatFavoris.setAttribute("tabindex", "-1");
  etatFavoris.focus();
});
