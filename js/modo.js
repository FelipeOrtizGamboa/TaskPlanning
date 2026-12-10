// ==================== modo.js ====================
// Alterna entre el menú completo (sol ☀️) y el modo música (luna 🌙).
// El reproductor nunca se mueve ni se recarga: solo se ocultan las demás pantallas con CSS,
// así la música sigue sonando sin cortes al cambiar de modo.

const btnModo = document.querySelector('#btnModo');

btnModo.addEventListener('click', function () {
  const modoMusica = document.body.classList.toggle('modo-musica');

  btnModo.textContent = modoMusica ? '☀️' : '🌙';
  btnModo.setAttribute('aria-pressed', modoMusica);
  btnModo.setAttribute('aria-label', modoMusica ? 'Volver al menú completo' : 'Activar modo música');
  btnModo.title = modoMusica ? 'Volver al menú' : 'Modo música';
});
