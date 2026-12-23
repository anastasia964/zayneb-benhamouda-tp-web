// ===== Données =====
// Longueur et masse : "facteur" = combien vaut 1 unité dans l'unité de base (mètre, kilogramme)
// Devises : taux d'exemple, 1 unité = X dinars (TND). A MODIFIER selon les taux du jour.
const categories = {
  longueur: { km: 1000, m: 1, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254 },
  masse: { t: 1000, kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.028349523 },
  temperature: { '°C': 1, '°F': 1, K: 1 }, // les valeurs ne servent pas : formules à part
  devises: { TND: 1, EUR: 3.4, USD: 3.1 }
};

// ===== Éléments de la page =====
const valeur = document.getElementById('valeur');
const depart = document.getElementById('depart');
const arrivee = document.getElementById('arrivee');
const erreur = document.getElementById('erreur');
const phrase = document.getElementById('phrase');
const resultat = document.getElementById('resultat');
const uniteResultat = document.getElementById('unite-resultat');
const onglets = document.querySelectorAll('.onglet');

let categorie = 'longueur';

// ===== Remplir les deux listes avec les unités de la catégorie =====
function remplirUnites() {
  const unites = Object.keys(categories[categorie]);
  depart.innerHTML = '';
  arrivee.innerHTML = '';
  unites.forEach(function (u) {
    depart.add(new Option(u, u));
    arrivee.add(new Option(u, u));
  });
  arrivee.selectedIndex = 1; // par défaut, deux unités différentes
}

// ===== Température : on passe toujours par les degrés Celsius =====
function versCelsius(v, u) {
  if (u === '°F') return (v - 32) * 5 / 9;
  if (u === 'K') return v - 273.15;
  return v;
}
function depuisCelsius(c, u) {
  if (u === '°F') return c * 9 / 5 + 32;
  if (u === 'K') return c + 273.15;
  return c;
}

// ===== Calcul principal =====
function convertir() {
  // Virgule française acceptée : "12,5" devient "12.5"
  const texte = valeur.value.trim().replace(',', '.');

  // Gestion des erreurs
  if (texte === '') {
    afficherErreur('', 'Entre une valeur à convertir.'); // vide : pas d'erreur rouge tant qu'on n'a rien écrit
    return;
  }
  const n = Number(texte);
  if (isNaN(n) || !isFinite(n)) {
    afficherErreur(texte, 'Ce n’est pas un nombre valide.');
    return;
  }

  let res;
  if (categorie === 'temperature') {
    const c = versCelsius(n, depart.value);
    if (c < -273.15) { // en dessous du zéro absolu
      afficherErreur(texte, 'Impossible : sous le zéro absolu.');
      return;
    }
    res = depuisCelsius(c, arrivee.value);
  } else {
    const table = categories[categorie];
    // valeur -> unité de base -> unité d'arrivée
    res = n * table[depart.value] / table[arrivee.value];
  }

  erreur.textContent = '';
  valeur.classList.remove('invalide');
  // Arrondi à 4 décimales maximum, avec séparateurs français
  const joli = res.toLocaleString('fr-FR', { maximumFractionDigits: 4 });
  phrase.textContent = n.toLocaleString('fr-FR') + ' ' + depart.value + ' =';
  resultat.textContent = joli;
  uniteResultat.textContent = arrivee.value;
}

function afficherErreur(texte, message) {
  const vide = texte === '';
  erreur.textContent = vide ? '' : message;
  valeur.classList.toggle('invalide', !vide);
  phrase.textContent = vide ? message : 'Oups…';
  resultat.textContent = '✦';
  uniteResultat.textContent = '';
}

// ===== Événements =====
// Le résultat se met à jour dès qu'on tape ou qu'on change une unité
valeur.oninput = convertir;
depart.onchange = convertir;
arrivee.onchange = convertir;

// Bouton pour inverser les unités
document.getElementById('inverser').onclick = function () {
  const temp = depart.value;
  depart.value = arrivee.value;
  arrivee.value = temp;
  convertir();
};

// Changement de catégorie
onglets.forEach(function (onglet) {
  onglet.onclick = function () {
    categorie = onglet.dataset.cat;
    onglets.forEach(function (o) { o.classList.remove('actif'); });
    onglet.classList.add('actif');
    remplirUnites();
    convertir();
  };
});

// ===== Au chargement =====
remplirUnites();
phrase.textContent = 'Ta valeur apparaîtra ici';
