<div align="center">

# 🕹️ TaskPlanning

### Planifica tus tareas con estilo retro

Organiza tus pendientes en una interfaz inspirada en las consolas portátiles clásicas. Cuando necesites una pausa, disfruta del juego del dinosaurio o escucha una lista de YouTube. 🦖

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap_5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)

</div>

---

## 📖 Descripción

**TaskPlanning** es una aplicación web para registrar y consultar tareas desde una interfaz inspirada en un dispositivo portátil retro. Permite asignar a cada tarea una descripción, fecha de entrega y estado, y ofrece herramientas para seguir los pendientes del día.

El proyecto está construido con HTML, CSS y JavaScript. Bootstrap 5 se utiliza para algunos componentes y la distribución adaptable de la interfaz.

## ✨ Funcionalidades

- **Gestión de tareas:** agrega tareas con nombre, descripción, fecha de entrega y estado.
- **Selección y detalle:** selecciona una o varias tareas para consultar sus tarjetas de detalle.
- **Estados:** organiza las tareas como pendientes, en progreso o completadas; puedes cambiar una tarea entre pendiente y completada desde su tarjeta.
- **Eliminación:** elimina las tareas seleccionadas.
- **Resumen:** consulta los totales pendientes, con vencimiento hoy, vencidos y completados.
- **Reloj:** muestra la hora y la fecha de Colombia (`America/Bogota`).
- **Modo música:** cambia a una vista centrada en el reproductor sin detener la reproducción.
- **Música:** carga una lista de YouTube, controla reproducción, volumen y navegación entre pistas. La lista se repite en bucle.
- **Juego del dinosaurio:** juega en el canvas, esquiva obstáculos y trata de superar el récord de la sesión.

> Las tareas se guardan en el almacenamiento local (`localStorage`) del navegador. Permanecen en el mismo navegador y dispositivo; borrar los datos del sitio las elimina.

## 🚀 Uso

No hace falta instalar dependencias. Clona o descarga el repositorio y abre `index.html` en un navegador.

```bash
git clone https://github.com/FelipeOrtizGamboa/TaskPlanning.git
cd TaskPlanning
```

También puedes servir la carpeta con la extensión **Live Server** de Visual Studio Code. La conexión a internet permite cargar Bootstrap, la fuente Orbitron y el reproductor de YouTube.

## 🕹️ Cómo usarlo

1. Pulsa **Agregar**, completa los campos y envía el formulario.
2. Selecciona el nombre de una tarea para abrir su tarjeta de detalle.
3. Usa el botón de la tarjeta para marcarla como realizada o pendiente.
4. Selecciona tareas de la lista y pulsa **Eliminar** para quitarlas.
5. Pega el enlace o ID de una lista de YouTube en la sección **Música** y pulsa **Cargar**.

### Controles del juego

| Acción | Teclado | Pantalla táctil |
| --- | --- | --- |
| Empezar o saltar | `Espacio` o `↑` | Tocar el juego |
| Agacharse | `↓` | — |
| Reiniciar después de perder | `Espacio` | Tocar el juego |

## 🧰 Tecnologías

- HTML5 y CSS3
- JavaScript sin framework
- Bootstrap 5.3.3
- YouTube IFrame Player API
- `localStorage` para guardar las tareas en el navegador

## 📁 Estructura

```text
TaskPlanning/
├── .github/
│   └── workflows/
│       └── static.yml    # Publicación automática en GitHub Pages
├── css/
│   └── styles.css        # Estilos y diseño adaptable
├── img/
│   └── Fondo.jpeg        # Imagen de fondo
├── js/
│   ├── index.js          # Tareas, formulario, resumen y reloj
│   ├── musica.js         # Reproductor de listas de YouTube
│   ├── modo.js           # Alternancia de vistas
│   └── dino.js           # Juego del dinosaurio
├── index.html
└── README.md
```

## 🌐 Deploy


**Enlace:** [[https://felipeortizgamboa.github.io/TaskPlanning/](https://felipeortizgamboa.github.io/TaskPlanning/)](#)

El repositorio incluye un flujo de GitHub Actions que publica el contenido estático en GitHub Pages al actualizar la rama `main`. La URL del sitio se puede copiar desde la configuración de Pages del repositorio.

## 🎨 Diseño

El diseño borrador fue planeado en Figma y era un prototipo inicial: [ver prototipo](https://www.figma.com/design/3b0hi5I2xXEDodH2LTwtvL/Taskdesk?node-id=0-1&t=4FPY6IxHSOuS7OKI-1).

---

<div align="center">

**Un paso a la vez. Cada tarea cuenta.** ✦

Hecho con ☕ por [Felipe Ortiz Gamboa](https://github.com/FelipeOrtizGamboa)

</div>
