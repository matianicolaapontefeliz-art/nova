/* Idioma de las páginas sueltas (instalar, privacidad y términos): el mismo que se eligió en la app */
(function () {
  var r = document.documentElement, b = document.querySelector('.idioma');
  function pon(en) {
    r.dataset.idioma = r.lang = en ? 'en' : 'es';
    document.title = r.getAttribute('data-titulo-' + r.lang);
    b.lastElementChild.textContent = en ? 'Español' : 'English';
    b.setAttribute('aria-label', en ? 'Ver en español' : 'View in English');
  }
  b.addEventListener('click', function () {
    var en = r.dataset.idioma !== 'en';
    try { localStorage.setItem('grow_idioma', en ? 'en' : 'es'); } catch (e) {}
    pon(en);
  });
  pon(r.dataset.idioma === 'en');
})();
