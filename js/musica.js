// ==================== musica.js ====================
// Reproductor de Spotify con la iFrame API oficial (embed).

// Lista por defecto (se puede cambiar pegando otro enlace de Spotify en el campo)
const DEFAULT_SPOTIFY_URI = 'spotify:playlist:6o5s0gt4rEFv5WHP2HP9Ex';

const playlistInput = document.querySelector('#playlistInput');
const btnCargarLista = document.querySelector('#btnCargarLista');
const playlistError = document.querySelector('#playlistError');

let spotifyController = null;
let yaSono = false;          // pasa a true cuando la música realmente empieza
let intentoAutoplay = false; // para no insistir más de una vez por interacción

// Acepta un enlace (https://open.spotify.com/playlist/ID?si=...) o un URI (spotify:playlist:ID)
function parseSpotifyUri(text) {
  const value = text.trim();

  if (/^spotify:(playlist|album|track|artist|episode|show):[A-Za-z0-9]+$/.test(value)) {
    return value;
  }

  const match = value.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|artist|episode|show)\/([A-Za-z0-9]+)/);
  return match ? 'spotify:' + match[1] + ':' + match[2] : null;
}

function showPlaylistError(message) {
  playlistError.textContent = message;
  playlistError.classList.toggle('d-none', message === '');
}

// La API de Spotify llama a esta función global cuando termina de cargar
window.onSpotifyIframeApiReady = function (IFrameAPI) {
  const savedUri = localStorage.getItem('spotifyUri') || DEFAULT_SPOTIFY_URI;

  const options = {
    uri: savedUri,
    width: '100%',
    height: '152',
    theme: 'dark'
  };

  IFrameAPI.createController(document.querySelector('#spotifyEmbed'), options, function (controller) {
    spotifyController = controller;

    controller.addListener('ready', function () {
      // Intento 1: arrancar al entrar (algunos navegadores lo permiten, otros no)
      controller.play();
    });

    controller.addListener('playback_update', function (event) {
      if (event.data && event.data.isPaused === false) {
        yaSono = true;
        quitarEscuchasDeInteraccion();
      }
    });
  });
};

// Intento 2: los navegadores exigen una interacción de la persona antes de reproducir audio.
// En el primer clic, toque o tecla sobre la página, pedimos a Spotify que empiece.
function arrancarConInteraccion() {
  if (spotifyController && !yaSono && !intentoAutoplay) {
    intentoAutoplay = true;
    spotifyController.play();
    setTimeout(function () { intentoAutoplay = false; }, 1500);
  }
}

const EVENTOS_INTERACCION = ['pointerdown', 'keydown', 'touchstart'];

function quitarEscuchasDeInteraccion() {
  EVENTOS_INTERACCION.forEach(function (type) {
    document.removeEventListener(type, arrancarConInteraccion);
  });
}

EVENTOS_INTERACCION.forEach(function (type) {
  document.addEventListener(type, arrancarConInteraccion);
});

// ===== Cambiar de lista =====
btnCargarLista.addEventListener('click', function () {
  const uri = parseSpotifyUri(playlistInput.value);

  if (!uri) {
    showPlaylistError('Enlace no válido. Copia el enlace desde Spotify (Compartir → Copiar enlace).');
    return;
  }
  if (!spotifyController) {
    showPlaylistError('El reproductor todavía está cargando; intenta de nuevo en unos segundos.');
    return;
  }

  showPlaylistError('');
  localStorage.setItem('spotifyUri', uri);
  spotifyController.loadUri(uri);
  spotifyController.play(); // el clic en "Cargar" sí cuenta como interacción
});

// ===== Cargar la API de Spotify =====
const spotifyScript = document.createElement('script');
spotifyScript.src = 'https://open.spotify.com/embed/iframe-api/v1';
spotifyScript.async = true;
document.head.appendChild(spotifyScript);
