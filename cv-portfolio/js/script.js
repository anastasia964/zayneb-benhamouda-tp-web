// ===== 1. Mode sombre / clair =====
const boutonTheme = document.getElementById('theme');

boutonTheme.onclick = function () {
  document.body.classList.toggle('clair');
  // Icône selon le mode actuel
  boutonTheme.textContent = document.body.classList.contains('clair') ? '☀️' : '🌙';
};

// ===== 2. Bouton retour en haut =====
const haut = document.getElementById('haut');

window.onscroll = function () {
  // Visible seulement après 400 px de défilement
  haut.classList.toggle('visible', window.scrollY > 400);
};
haut.onclick = function () {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// ===== 3. Barres de compétences animées =====
const barres = document.querySelectorAll('.rempli');
const observateur = new IntersectionObserver(function (elements) {
  elements.forEach(function (el) {
    if (el.isIntersecting) { // la barre est visible à l'écran
      el.target.style.width = el.target.dataset.niveau + '%';
    }
  });
});
barres.forEach(function (b) { observateur.observe(b); });

// ===== 4. Formulaire de contact =====
const formulaire = document.getElementById('formulaire');
const nom = document.getElementById('nom');
const email = document.getElementById('email');
const message = document.getElementById('message');

// Affiche l'erreur d'un champ, renvoie true si le champ est valide
function verifier(champ, valide, texte) {
  document.getElementById('erreur-' + champ.id).textContent = valide ? '' : texte;
  champ.classList.toggle('invalide', !valide);
  return valide;
}

formulaire.onsubmit = function (e) {
  e.preventDefault(); // empêche le rechargement de la page

  // Nom : lettres et espaces seulement
  const nomOk = verifier(nom, /^[\p{L} ]+$/u.test(nom.value), 'Lettres seulement.');
  // Email : texte@texte.texte
  const emailOk = verifier(email, /^\S+@\S+\.\S+$/.test(email.value), 'Email invalide.');
  // Message : au moins 10 caractères
  const messageOk = verifier(message, message.value.trim().length >= 10, 'Écrivez au moins 10 caractères.');

  const confirmation = document.getElementById('confirmation');
  if (nomOk && emailOk && messageOk) {
    confirmation.textContent = 'Message envoyé, merci !';
    formulaire.reset();
  } else {
    confirmation.textContent = '';
  }
};
