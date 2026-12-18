// =========================================================
// Balado – Fiche d'une rando (fiche.html?id=3)
// Utilise commun.js (chargé avant ce fichier).
// =========================================================

const etatFiche = document.querySelector("#etat-fiche");
const fiche = document.querySelector("#fiche");
const boutonCoeur = document.querySelector("#fiche-coeur");
const confirmationFiche = document.querySelector("#fiche-confirmation");
const lienRetour = document.querySelector("#lien-retour");

// Numéro de la rando lu dans l'adresse : fiche.html?id=3 → 3
const idDemande = Number(new URLSearchParams(location.search).get("id"));

// « Retour » ramène à la page d'où l'on vient (avec la recherche en cours),
// sinon à l'accueil (ex. lien ouvert directement)
lienRetour.addEventListener("click", function (event) {
  if (document.referrer.startsWith(location.origin) && history.length > 1) {
    event.preventDefault();
    history.back();
  }
});


// Remplit la fiche avec les données d'une rando
function afficherFiche(rando) {
  document.title = rando.titre + " – Balado";

  document.querySelector("#fiche-photo").classList.add(classePhoto(rando.tags));
  document.querySelector("#fiche-titre").textContent = rando.titre;
  document.querySelector("#fiche-lieu").textContent = rando.commune + " · " + rando.region;

  // Badges : difficulté + ouvert/fermé (texte en plus de la couleur)
  document.querySelector("#fiche-badges").innerHTML = `
    <span class="badge badge--${rando.difficulte.toLowerCase()}">${rando.difficulte}</span>
    ${rando.estOuvert
      ? '<span class="badge badge--ouvert">✓ Sentier ouvert</span>'
      : '<span class="badge badge--ferme">✕ Sentier fermé</span>'}
  `;

  document.querySelector("#fiche-duree").textContent = formaterDuree(rando.duree);
  document.querySelector("#fiche-distance").textContent = rando.distance + " km";
  document.querySelector("#fiche-denivele").textContent = rando.denivele + " m";
  document.querySelector("#fiche-prix").textContent = "≈ " + rando.prixMoyen.toFixed(2) + " CHF";

  document.querySelector("#fiche-depart").innerHTML = `
    <span class="badge badge--transport">${rando.transport}</span>
    ${rando.arretDepart} · ${rando.acces}
  `;
  document.querySelector("#fiche-description").textContent = rando.description;

  mettreAJourCoeur(boutonCoeur, rando.titre, estFavori(rando.id));

  // Clic sur le cœur : ajout / retrait + message de confirmation
  boutonCoeur.addEventListener("click", function () {
    const actif = basculerFavori(rando.id);
    mettreAJourCoeur(boutonCoeur, rando.titre, actif);
    animerCoeur(boutonCoeur);
    confirmationFiche.textContent = actif
      ? "♥ Ajoutée à tes favoris."
      : "Retirée de tes favoris.";
  });

  etatFiche.textContent = "";
  fiche.hidden = false;
}


chargerRandos()
  .then(function (randos) {
    const rando = randos.find(function (r) { return r.id === idDemande; });

    if (!rando) {
      // Mauvais lien (id absent ou inconnu) : message clair + chemin de sortie
      etatFiche.innerHTML = '⚠ Cette rando n\'existe pas. ' +
        '<a href="index.html">Retourner à la recherche</a>';
      return;
    }
    afficherFiche(rando);
  })
  .catch(function (erreur) {
    console.error(erreur);
    afficherErreurChargement(etatFiche);
  });
