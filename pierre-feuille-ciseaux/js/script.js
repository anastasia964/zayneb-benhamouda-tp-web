// ===== Données =====
const OBJECTIF = 5;                                              // points pour gagner la partie
const options = ['pierre', 'feuille', 'ciseaux'];
const bat = { pierre: 'ciseaux', feuille: 'pierre', ciseaux: 'feuille' }; // chaque choix bat celui-ci
const emoji = { pierre: '🪨', feuille: '📄', ciseaux: '✂️' };
const images = {
  pierre: 'images/rock1.png',
  feuille: 'images/paper.png',
  ciseaux: 'images/scisor.png'
};

// ===== Éléments de la page =====
const boutons = document.querySelectorAll('.choix button');
const boutonsMode = document.querySelectorAll('.mode');
const carte1 = document.getElementById('carte1');
const carte2 = document.getElementById('carte2');
const message = document.getElementById('message');
const resultat = document.getElementById('resultat');
const historique = document.getElementById('historique');

// ===== État du jeu =====
let mode = 'ordi';       // 'ordi' ou 'deux'
let scores = [0, 0];
let choix = [null, null];
let tour = 1;            // quel joueur doit choisir
let bloque = false;      // vrai pendant l'animation
let fini = false;        // vrai quand quelqu'un a 5 points
let manche = 0;
let minuteur = null;     // pour pouvoir annuler l'animation si on réinitialise

function nomJoueur(n) {
  if (n === 1) return 'Joueur 1';
  return mode === 'ordi' ? 'Ordinateur' : 'Joueur 2';
}

// ===== Mise à jour de l'interface =====
function majInterface() {
  document.getElementById('titre2').textContent = nomJoueur(2);
  document.getElementById('nom2').textContent = nomJoueur(2);
  document.getElementById('score1').textContent = scores[0];
  document.getElementById('score2').textContent = scores[1];

  // Un bouton n'est actif que si c'est le tour de son joueur
  boutons.forEach(function (b) {
    const joueur = Number(b.dataset.joueur);
    const ordinateur = mode === 'ordi' && joueur === 2; // l'ordinateur ne clique pas
    b.disabled = fini || bloque || joueur !== tour || ordinateur;
  });

  // Mise en avant du joueur dont c'est le tour
  document.getElementById('panneau1').classList.toggle('actif', !fini && !bloque && tour === 1);
  document.getElementById('panneau2').classList.toggle('actif', !fini && !bloque && tour === 2);

  if (!fini && !bloque) message.textContent = 'Tour de ' + nomJoueur(tour) + ' : choisis !';
}

function effacerCartes() {
  [carte1, carte2].forEach(function (c) {
    c.src = 'images/inconnu.svg';
    c.className = '';
  });
}

// ===== Un joueur choisit =====
function jouer(joueur, c) {
  if (fini || bloque || joueur !== tour) return;
  if (tour === 1) { effacerCartes(); resultat.textContent = ''; } // nouvelle manche
  choix[joueur - 1] = c;

  if (mode === 'ordi') {
    // L'ordinateur choisit au hasard : un index entre 0 et 2
    choix[1] = options[Math.floor(Math.random() * 3)];
    reveler();
  } else if (tour === 1) {
    tour = 2; // le choix du joueur 1 reste caché
    majInterface();
    message.textContent = 'Joueur 1 a choisi ! Joueur 2, à toi.';
  } else {
    reveler();
  }
}

// ===== Suspense puis résultat =====
function reveler() {
  bloque = true;
  majInterface();
  message.textContent = 'Pierre… feuille… ciseaux…';
  carte1.src = images[choix[0]];
  carte2.src = images[choix[1]];

  minuteur = setTimeout(function () {
    carte1.src = images[choix[0]];
    carte2.src = images[choix[1]];
    carte1.className = '';
    carte2.className = '';

    let gagnant = 0; // 0 = égalité
    if (choix[0] !== choix[1]) gagnant = bat[choix[0]] === choix[1] ? 1 : 2;

    manche++;
    if (gagnant === 0) {
      resultat.textContent = 'Égalité !';
    } else {
      scores[gagnant - 1]++;
      resultat.textContent = nomJoueur(gagnant) + ' gagne la manche !';
      (gagnant === 1 ? carte1 : carte2).classList.add('gagnant');
      (gagnant === 1 ? carte2 : carte1).classList.add('perdant');
    }
    ajouterHistorique(gagnant);

    bloque = false;
    tour = 1;
    if (scores[0] >= OBJECTIF || scores[1] >= OBJECTIF) {
      fini = true;
      resultat.textContent = '🎉 ' + nomJoueur(gagnant) + ' gagne la partie !';
      message.textContent = 'Partie terminée : clique sur Rejouer.';
    }
    majInterface();
  }, 900);
}

// ===== Historique : la manche la plus récente en haut =====
function ajouterHistorique(gagnant) {
  const li = document.createElement('li');
  const issue = gagnant === 0 ? 'égalité' : nomJoueur(gagnant) + ' gagne';
  li.textContent = 'Manche ' + manche + ' : ' + emoji[choix[0]] + ' contre ' + emoji[choix[1]] + ' → ' + issue;
  historique.prepend(li);
}

// ===== Réinitialiser =====
function reinitialiser() {
  clearTimeout(minuteur); // annule une animation en cours
  scores = [0, 0];
  choix = [null, null];
  tour = 1;
  bloque = false;
  fini = false;
  manche = 0;
  historique.innerHTML = '';
  resultat.textContent = '';
  effacerCartes();
  majInterface();
}

// ===== Événements =====
boutons.forEach(function (b) {
  b.onclick = function () { jouer(Number(b.dataset.joueur), b.dataset.choix); };
});

document.getElementById('rejouer').onclick = reinitialiser;

boutonsMode.forEach(function (b) {
  b.onclick = function () {
    mode = b.dataset.mode;
    boutonsMode.forEach(function (x) { x.classList.remove('actif'); });
    b.classList.add('actif');
    reinitialiser(); // changer de mode repart de zéro
  };
});

reinitialiser();
