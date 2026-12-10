// ==================== musica.js ====================
// Reproductor de listas de YouTube (IFrame Player API) con repetición en bucle.

// Si quieres una lista por defecto, pega aquí su ID (lo que va después de "list=" en el enlace)
const DEFAULT_PLAYLIST_ID = 'RDCLAK5uy_kL57PLcOmExjhzqGfGhvA82ZWe4fPH2c4';

const playlistInput = document.querySelector('#playlistInput');
const btnCargarLista = document.querySelector('#btnCargarLista');
const playlistError = document.querySelector('#playlistError');
const musicaTitulo = document.querySelector('#musicaTitulo');
const btnPrev = document.querySelector('#btnPrev');
const btnPlay = document.querySelector('#btnPlay');
const btnNext = document.querySelector('#btnNext');
const volumen = document.querySelector('#volumen');

let ytPlayer = null;
let playerListo = false;

// Acepta un enlace completo (…?list=PL123) o el ID suelto
function extractPlaylistId(text) {
  const value = text.trim();
  const match = value.match(/[?&]list=([A-Za-z0-9_-]+)/);
  if (match) {
    return match[1];
  }
  return /^[A-Za-z0-9_-]{10,}$/.test(value) ? value : null;
}

function showPlaylistError(message) {
  playlistError.textContent = message;
  playlistError.classList.toggle('d-none', message === '');
}

// Carga la lista y activa el bucle
function loadPlaylist(playlistId, autoplay) {
  if (!playerListo) {
    return;
  }
  const config = { listType: 'playlist', list: playlistId, index: 0 };
  if (autoplay) {
    ytPlayer.loadPlaylist(config);
  } else {
    ytPlayer.cuePlaylist(config);
  }
  ytPlayer.setLoop(true);          // al terminar la lista, vuelve a empezar
  showPlaylistError('');
}

// La API de YouTube llama a esta función global cuando termina de cargar
function onYouTubeIframeAPIReady() {
  const options = {
    width: '200',
    height: '200',
    playerVars: { playsinline: 1, rel: 0 },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
      onError: onPlayerError
    }
  };
  // "origin" solo funciona con http(s); en file:// se omite
  if (location.protocol.startsWith('http')) {
    options.playerVars.origin = location.origin;
  }
  ytPlayer = new YT.Player('ytPlayer', options);
}

function onPlayerReady() {
  playerListo = true;
  ytPlayer.setVolume(Number(volumen.value));

  const saved = localStorage.getItem('playlistId') || DEFAULT_PLAYLIST_ID;
  if (saved) {
    playlistInput.value = saved;
    startAutoplay(saved);
  }
}

// Los navegadores bloquean el audio automático sin interacción del usuario.
// Estrategia: intentamos con sonido; si no arranca, reproducimos en silencio
// y activamos el sonido en el primer clic, toque o tecla del usuario.
function startAutoplay(playlistId) {
  loadPlaylist(playlistId, true);

  setTimeout(function () {
    if (ytPlayer.getPlayerState() === YT.PlayerState.PLAYING) {
      return; // el navegador permitió el sonido
    }
    ytPlayer.mute();
    ytPlayer.playVideo();
    musicaTitulo.textContent = '🔇 Toca la página para activar el sonido';

    const activarSonido = function () {
      ytPlayer.unMute();
      ytPlayer.setVolume(Number(volumen.value));
      ytPlayer.playVideo();
      ['pointerdown', 'keydown', 'touchstart'].forEach(function (type) {
        document.removeEventListener(type, activarSonido);
      });
    };
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (type) {
      document.addEventListener(type, activarSonido);
    });
  }, 1500);
}

function onPlayerStateChange(event) {
  const playing = event.data === YT.PlayerState.PLAYING;
  btnPlay.textContent = playing ? '⏸' : '▶';

  if (playing || event.data === YT.PlayerState.PAUSED) {
    const data = ytPlayer.getVideoData();
    musicaTitulo.textContent = data && data.title ? '🎵 ' + data.title : '';
  }

  // Respaldo del bucle: si la lista terminó, volvemos a la primera canción
  if (event.data === YT.PlayerState.ENDED) {
    ytPlayer.playVideoAt(0);
  }
}

function onPlayerError() {
  // Canciones no disponibles o no embebibles: saltamos a la siguiente
  showPlaylistError('Una canción no se pudo reproducir; pasando a la siguiente…');
  ytPlayer.nextVideo();
}

// ===== Controles =====
btnCargarLista.addEventListener('click', function () {
  const id = extractPlaylistId(playlistInput.value);
  if (!id) {
    showPlaylistError('Enlace no válido. Debe contener "list=" (ej: youtube.com/playlist?list=PL...).');
    return;
  }
  localStorage.setItem('playlistId', id);
  loadPlaylist(id, true); // el clic del usuario sí permite reproducir
});

btnPlay.addEventListener('click', function () {
  if (!playerListo) return;
  const state = ytPlayer.getPlayerState();
  if (state === YT.PlayerState.PLAYING) {
    ytPlayer.pauseVideo();
  } else {
    ytPlayer.playVideo();
  }
});

btnPrev.addEventListener('click', function () { if (playerListo) ytPlayer.previousVideo(); });
btnNext.addEventListener('click', function () { if (playerListo) ytPlayer.nextVideo(); });

volumen.addEventListener('input', function () {
  if (playerListo) ytPlayer.setVolume(Number(volumen.value));
});

// ===== Cargar la API de YouTube =====
const ytScript = document.createElement('script');
ytScript.src = 'https://www.youtube.com/iframe_api';
document.head.appendChild(ytScript);
