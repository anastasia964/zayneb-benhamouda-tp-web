// Menu hamburger
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');

burger.onclick = function () {
  menu.classList.toggle('ouvert');
};

// Réservation
const formulaire = document.getElementById('formulaire');
const nom = document.getElementById('nom');
const date = document.getElementById('date');
const personnes = document.getElementById('personnes');

// Date de demain au format AAAA-MM-JJ
const d = new Date();
d.setDate(d.getDate() + 1);
const demain = d.toLocaleDateString('en-CA');
date.min = demain; // bloque aujourd'hui et le passé dans le calendrier

formulaire.onsubmit = function (e) {
  e.preventDefault(); // empêche le rechargement de la page
  let valide = true;

  // Effacer les anciens messages
  document.getElementById('erreur-nom').textContent = '';
  document.getElementById('erreur-date').textContent = '';
  document.getElementById('erreur-personnes').textContent = '';
  document.getElementById('confirmation').textContent = '';

  // Nom : lettres et espaces seulement
  if (!/^[\p{L} ]+$/u.test(nom.value) || nom.value.trim() === '') {
    document.getElementById('erreur-nom').textContent = 'Lettres seulement.';
    valide = false;
  }

  // Date : à partir de demain
  if (date.value < demain) {
    document.getElementById('erreur-date').textContent = 'Choisissez une date future.';
    valide = false;
  }

  // Personnes : nombre entier de 1 à 12
  const n = Number(personnes.value);
  if (!Number.isInteger(n) || n < 1 || n > 12) {
    document.getElementById('erreur-personnes').textContent = 'Entre 1 et 12 personnes.';
    valide = false;
  }

  if (valide) {
    document.getElementById('confirmation').textContent = 'Réservation validée, merci !';
    formulaire.reset();
  }
};