// =========================================================
// S12-AV1 — Anti-rebond (debounce) sur le champ de recherche
// =========================================================

// ----- 1. Le minuteur setTimeout / clearTimeout -----
// setTimeout(fonction, ms) lance la fonction après « ms » millisecondes
// et renvoie un numéro de minuteur.
// clearTimeout(numero) annule ce minuteur s'il n'est pas encore parti.
// → Si on annule puis relance le minuteur à chaque frappe, la fonction
//   ne s'exécute qu'une seule fois, quand Léa arrête de taper.

// ----- 2. Fonction générique debounce(action, attenteMs) -----
// Renvoie une nouvelle fonction qui attend « attenteMs » ms de calme
// avant d'appeler « action ». Chaque nouvel appel remet le compteur à zéro.
function debounce(action, attenteMs) {
  let minuteur = null;

  return function (...args) {
    clearTimeout(minuteur); // on annule l'appel prévu
    minuteur = setTimeout(function () {
      action(...args); // aucune frappe depuis attenteMs → on exécute
    }, attenteMs);
  };
}

// ----- 3. Application sur le champ de recherche -----
// L'anti-rebond est appliqué dans site/js/accueil.js :
//   const filtrerAvecDebounce = debounce(lancerRecherche, 300);
//   champLieu.addEventListener("input", ... filtrerAvecDebounce(...) ...);
// Sans debounce : le filtre et le re-rendu des cartes tourneraient à chaque touche.
// Avec debounce : ils tournent une seule fois, 300 ms après la dernière touche.
// (Ce fichier doit donc être chargé AVANT accueil.js dans index.html.)

// Permet de réutiliser / tester la fonction avec Node.js
if (typeof module !== "undefined") {
  module.exports = { debounce };
}
