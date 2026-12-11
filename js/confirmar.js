// ==================== confirmar.js ====================
// Ventana emergente de confirmación (usa el elemento <dialog> del navegador).
// Devuelve una promesa: true si la persona confirma, false si cancela o pulsa Esc.

const confirmDialog = document.querySelector('#confirmDialog');
const confirmTitulo = document.querySelector('#confirmTitulo');
const confirmTexto = document.querySelector('#confirmTexto');

function confirmDelete(title, message) {
  return new Promise(function (resolve) {
    confirmTitulo.textContent = title;
    confirmTexto.textContent = message; // textContent: el nombre de la tarea no se interpreta como HTML
    confirmDialog.returnValue = '';

    confirmDialog.addEventListener('close', function () {
      resolve(confirmDialog.returnValue === 'ok');
    }, { once: true });

    confirmDialog.showModal();
  });
}

// Clic fuera de la ventana = cancelar
confirmDialog.addEventListener('click', function (event) {
  if (event.target === confirmDialog) {
    confirmDialog.close('cancel');
  }
});
