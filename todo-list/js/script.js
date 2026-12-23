// ===== Éléments de la page =====
const formulaire = document.getElementById('formulaire');
const saisie = document.getElementById('saisie');
const priorite = document.getElementById('priorite');
const erreur = document.getElementById('erreur');
const liste = document.getElementById('liste');
const boutonsFiltre = document.querySelectorAll('.filtre');

// Tâches sauvegardées (ou tableau vide la première fois)
let taches = JSON.parse(localStorage.getItem('taches')) || [];
let filtre = 'toutes';

function sauvegarder() {
  localStorage.setItem('taches', JSON.stringify(taches));
}

// ===== Affichage de la liste, des stats et de la progression =====
function afficher() {
  liste.innerHTML = '';

  taches.forEach(function (tache) {
    if (filtre === 'actives' && tache.terminee) return;
    if (filtre === 'terminees' && !tache.terminee) return;

    const li = document.createElement('li');
    li.dataset.id = tache.id;
    if (tache.terminee) li.classList.add('terminee');

    const caseACocher = document.createElement('input');
    caseACocher.type = 'checkbox';
    caseACocher.checked = tache.terminee;

    const texte = document.createElement('span');
    texte.className = 'texte';
    texte.textContent = tache.texte; // textContent : pas d'injection de HTML

    const prio = document.createElement('span');
    const niveau = tache.priorite || 'normale'; // anciennes tâches sans priorité
    prio.className = 'prio prio-' + niveau;
    prio.textContent = niveau;

    const modifier = document.createElement('button');
    modifier.textContent = '✎';
    modifier.className = 'modifier';

    const supprimer = document.createElement('button');
    supprimer.textContent = '✕';
    supprimer.className = 'supprimer';

    li.append(caseACocher, texte, prio, modifier, supprimer);
    liste.appendChild(li);
  });

  const total = taches.length;
  const faites = taches.filter(function (t) { return t.terminee; }).length;
  const pourcent = total === 0 ? 0 : Math.round(faites / total * 100);

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-faites').textContent = faites;
  document.getElementById('compteur').textContent = total - faites; // tâches restantes
  document.getElementById('progres').style.width = pourcent + '%';
  document.getElementById('pourcentage').textContent = pourcent + ' %';
}

// ===== Ajouter une tâche (bouton ou Entrée) =====
formulaire.onsubmit = function (e) {
  e.preventDefault();
  const texte = saisie.value.trim();

  if (texte === '') { // refuse une tâche vide
    erreur.textContent = 'Écris une quête avant d’ajouter.';
    return;
  }
  erreur.textContent = '';
  taches.push({ id: Date.now(), texte: texte, terminee: false, priorite: priorite.value });
  saisie.value = '';
  sauvegarder();
  afficher();
};

// ===== Cocher, modifier, supprimer (un seul écouteur sur la liste) =====
liste.onclick = function (e) {
  const li = e.target.closest('li');
  if (!li) return;
  const id = Number(li.dataset.id);
  const tache = taches.find(function (t) { return t.id === id; });

  if (e.target.type === 'checkbox') {
    tache.terminee = e.target.checked;
  } else if (e.target.classList.contains('supprimer')) {
    taches = taches.filter(function (t) { return t.id !== id; });
  } else if (e.target.classList.contains('modifier')) {
    const nouveau = prompt('Modifier la quête :', tache.texte);
    if (nouveau === null || nouveau.trim() === '') return;
    tache.texte = nouveau.trim();
  } else {
    return;
  }
  sauvegarder();
  afficher();
};

// ===== Filtres =====
boutonsFiltre.forEach(function (bouton) {
  bouton.onclick = function () {
    filtre = bouton.dataset.filtre;
    boutonsFiltre.forEach(function (b) { b.classList.remove('actif'); });
    bouton.classList.add('actif');
    afficher();
  };
});

// ===== Humeur du jour =====
const messages = {
  heureux: 'Quelle belle énergie ! Profites-en pour avancer.',
  normal: 'Une journée tranquille, une quête après l’autre.',
  triste: 'Prends soin de toi. Une toute petite quête suffit aujourd’hui.',
  endormi: 'Pause douce : commence par ce qui est facile.',
  ennuye: 'Et si tu ajoutais une quête amusante ?',
  fache: 'Respire. Termine une petite tâche pour te défouler.'
};
const boutonsHumeur = document.querySelectorAll('.humeur');
const messageHumeur = document.getElementById('message-humeur');

const avatar = document.getElementById('avatar');
const avatarDefaut = avatar.getAttribute('src'); // l'avatar du départ

function choisirHumeur(nom) {
  boutonsHumeur.forEach(function (b) {
    b.classList.toggle('actif', b.dataset.humeur === nom);
    // Si c'est le bouton choisi, l'avatar prend l'image de ce bouton
    if (b.dataset.humeur === nom) {
      avatar.src = b.querySelector('img').src;
    }
  });
  if (!nom) avatar.src = avatarDefaut; // aucune humeur choisie
  messageHumeur.textContent = messages[nom] || 'Choisis ton humeur du jour.';
}
boutonsHumeur.forEach(function (b) {
  b.onclick = function () {
    localStorage.setItem('humeur', b.dataset.humeur);
    choisirHumeur(b.dataset.humeur);
  };
});

// ===== Notes (sauvegardées à chaque frappe) =====
const notes = document.getElementById('notes');
notes.value = localStorage.getItem('notes') || '';
notes.oninput = function () { localStorage.setItem('notes', notes.value); };

// ===== Date et conseil du jour =====
document.getElementById('date').textContent =
  new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

const conseils = [
  'Commence par la quête la plus difficile.',
  'Une petite tâche terminée vaut mieux qu’une grande reportée.',
  'N’oublie pas de boire de l’eau et de faire une pause.',
  'Découpe une grosse quête en petites étapes.',
  'Célèbre chaque tâche terminée !'
];
// Le conseil change chaque jour (numéro du jour modulo le nombre de conseils)
const jour = Math.floor(Date.now() / 86400000);
document.getElementById('conseil').textContent = conseils[jour % conseils.length];

// ===== Prénom de l'utilisateur =====
const formPrenom = document.getElementById('formulaire-prenom');
const saisiePrenom = document.getElementById('saisie-prenom');
const prenom = document.getElementById('prenom');
const boutonModifier = document.getElementById('modifier-prenom');

// Si un prénom est sauvegardé : on le montre et on cache le champ.
// Sinon : on montre le champ et on cache le bouton "Modifier".
function afficherPrenom() {
  const p = localStorage.getItem('prenom');
  prenom.textContent = p || 'voyageur';
  formPrenom.hidden = p !== null;
  boutonModifier.hidden = p === null;
}

// Validation du prénom (bouton OK ou touche Entrée)
formPrenom.onsubmit = function (e) {
  e.preventDefault();
  const valeur = saisiePrenom.value.trim();
  // Lettres, espaces et tirets seulement, et pas vide
  if (!/^[\p{L} -]+$/u.test(valeur)) {
    saisiePrenom.placeholder = 'Lettres seulement !';
    saisiePrenom.value = '';
    return;
  }
  localStorage.setItem('prenom', valeur);
  afficherPrenom();
};

// Le bouton "Modifier" fait revenir le champ, avec l'ancien prénom dedans
boutonModifier.onclick = function () {
  saisiePrenom.value = localStorage.getItem('prenom');
  formPrenom.hidden = false;
  boutonModifier.hidden = true;
  saisiePrenom.focus();
};

// ===== Au chargement =====
choisirHumeur(localStorage.getItem('humeur'));
afficher();
afficherPrenom();
