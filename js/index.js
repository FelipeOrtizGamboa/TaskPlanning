// ==================== index.js ====================
const taskManager = new TaskManager();

// Seleccionamos los elementos del HTML por su id
const taskForm = document.querySelector('#taskForm');
const formAlert = document.querySelector('#formAlert');
const taskCards = document.querySelector('#taskCards');
const taskList = document.querySelector('#taskList');
const btnAgregar = document.querySelector('#btnAgregar');
const btnEliminar = document.querySelector('#btnEliminar');
const formSection = document.querySelector('#formSection');
const newTaskDateInput = document.querySelector('#newTaskDateInput');
const apiAlert = document.querySelector('#apiAlert');

// Muestra (o limpia, si no hay mensaje) un aviso de error de conexión con el backend
function showApiError(message) {
  apiAlert.textContent = message || '';
  apiAlert.classList.toggle('d-none', !message);
}

// Revisa los datos y devuelve una lista de errores (vacía si todo está bien)
function validFormFieldInput(data) {
  const errors = [];

  if (data.name.trim() === '') {
    errors.push('El nombre no puede estar vacío.');
  }
  if (data.description.trim() === '') {
    errors.push('La descripción no puede estar vacía.');
  }
  if (data.date === '') {
    errors.push('Debes seleccionar una fecha de entrega.');
  } else if (data.date < getToday()) {
    // Las fechas tienen formato aaaa-mm-dd, así que se pueden comparar como texto
    errors.push('La fecha de entrega no puede ser anterior a hoy.');
  }
  if (data.status === '') {
    errors.push('Debes seleccionar un estado.');
  }

  return errors;
}

// ===== Formulario: crear una tarea nueva =====
taskForm.addEventListener('submit', async function (event) {
  event.preventDefault(); // evita que la página se recargue

  const data = {
    name: document.querySelector('#newTaskNameInput').value,
    description: document.querySelector('#newTaskDescriptionInput').value,
    date: document.querySelector('#newTaskDateInput').value,
    status: document.querySelector('#newTaskStatusInput').value
  };

  const errors = validFormFieldInput(data);

  if (errors.length > 0) {
    formAlert.innerHTML = errors.join('<br>');
    formAlert.classList.remove('d-none');
    return;
  }

  formAlert.classList.add('d-none');

  const submitButton = taskForm.querySelector('[type="submit"]');
  submitButton.disabled = true; // evita enviar dos veces mientras espera al servidor

  try {
    const saved = await taskManager.addTask(
      data.name.trim(),
      data.description.trim(),
      data.date,
      data.status
    );

    showApiError('');

    // Si la tarea nueva queda fuera del filtro del calendario, quitamos el filtro para que se vea
    if (taskManager.filterDate && taskManager.filterDate !== saved.dueDate) {
      taskManager.filterDate = null;
    }

    taskManager.selectedIds.add(saved.id); // la tarea nueva se abre en el panel
    taskManager.render();

    taskForm.reset();
    formSection.classList.add('d-none');

    const newCard = taskCards.querySelector('[data-task-id="' + saved.id + '"]');
    if (newCard) {
      newCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } catch (error) {
    // Errores del servidor (validaciones 400, backend apagado...) dentro del formulario
    formAlert.textContent = error.message;
    formAlert.classList.remove('d-none');
  } finally {
    submitButton.disabled = false;
  }
});

// ===== Tarjetas: marcar como realizada y eliminar =====
// Un solo "oyente" para todas las tarjetas (también las que se creen después)
taskCards.addEventListener('click', async function (event) {
  // La tarjeta (col) es el elemento que tiene el atributo data-task-id
  const parentTask = event.target.closest('[data-task-id]');
  if (!parentTask) {
    return;
  }
  const taskId = Number(parentTask.dataset.taskId); // el data-* llega como texto

  try {
    if (event.target.closest('.btn-toggle-task')) {
      await taskManager.toggleTask(taskId);
    } else if (event.target.classList.contains('delete-button')) {
      const task = taskManager.getTaskById(taskId);
      const confirmed = await confirmDelete(
        '🗑️ ¿Eliminar tarea?',
        '¿Seguro que quieres eliminar la tarea «' + task.name + '»? Esta acción no se puede deshacer.'
      );
      if (!confirmed) {
        return;
      }
      await taskManager.deleteTask(taskId);
    } else {
      return;
    }

    showApiError('');
    taskManager.render();
  } catch (error) {
    showApiError(error.message);
  }
});

// ===== Lista general: seleccionar tareas =====
taskList.addEventListener('click', function (event) {
  const item = event.target.closest('li');
  if (!item) {
    return;
  }

  const taskId = Number(item.dataset.taskId);
  if (taskManager.selectedIds.has(taskId)) {
    taskManager.selectedIds.delete(taskId);
  } else {
    taskManager.selectedIds.add(taskId);
  }
  taskManager.render();
});

// Botón Eliminar (general): borra todas las tareas seleccionadas (pidiendo confirmación)
btnEliminar.addEventListener('click', async function () {
  const idsToDelete = Array.from(taskManager.selectedIds);
  if (idsToDelete.length === 0) {
    return;
  }

  let message;
  if (idsToDelete.length === 1) {
    message = '¿Seguro que quieres eliminar la tarea «' + taskManager.getTaskById(idsToDelete[0]).name + '»? Esta acción no se puede deshacer.';
  } else {
    message = '¿Seguro que quieres eliminar las ' + idsToDelete.length + ' tareas seleccionadas? Esta acción no se puede deshacer.';
  }

  const confirmed = await confirmDelete(
    idsToDelete.length === 1 ? '🗑️ ¿Eliminar tarea?' : '🗑️ ¿Eliminar tareas?',
    message
  );
  if (!confirmed) {
    return;
  }

  let failed = false;
  for (let taskId of idsToDelete) {
    try {
      await taskManager.deleteTask(taskId);
    } catch (error) {
      failed = true;
      showApiError(error.message);
    }
  }

  if (!failed) {
    showApiError('');
  }
  taskManager.render();
});

// Botón "Ver todas": quita el filtro del calendario
document.querySelector('#btnQuitarFiltro').addEventListener('click', function () {
  taskManager.setFilterDate(null);
});

// Botón Agregar: muestra u oculta el formulario
btnAgregar.addEventListener('click', function () {
  formSection.classList.toggle('d-none');
});

// ===== Reloj y fecha con la hora de Colombia =====
const relojDia = document.querySelector('#relojDia');
const relojFecha = document.querySelector('#relojFecha');
const relojHora = document.querySelector('#relojHora');
const relojAmPm = document.querySelector('#relojAmPm');

// Colombia está en la zona "America/Bogota" (UTC-5, sin horario de verano)
const clockFormat = new Intl.DateTimeFormat('es-CO', {
  timeZone: 'America/Bogota',
  weekday: 'long',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true
});

function updateClock() {
  const parts = clockFormat.formatToParts(new Date());
  const get = function (type) {
    return parts.find(function (p) { return p.type === type; }).value;
  };

  const date = get('day') + '/' + get('month') + '/' + get('year');
  // "a. m." / "p. m." -> "A.M." / "P.M."
  const isAm = get('dayPeriod').replace(/[\s.\u00a0\u202f]/g, '').toLowerCase() === 'am';

  relojDia.textContent = get('weekday').toUpperCase();
  relojHora.textContent = get('hour') + ':' + get('minute');
  relojAmPm.textContent = isAm ? 'A.M.' : 'P.M.';

  // Si cambió el día, actualizamos la fecha y recalculamos los contadores
  if (relojFecha.textContent !== date) {
    relojFecha.textContent = date;
    newTaskDateInput.min = getToday(); // el calendario no deja elegir días pasados
    taskManager.updateCounters();
    renderCalendar(); // se actualiza el "hoy" del calendario
  }
}

updateClock();
newTaskDateInput.min = getToday();
setInterval(updateClock, 1000);

// ===== Al cargar la página: pedir las tareas al backend y dibujarlas =====
async function init() {
  try {
    await taskManager.load();
    showApiError('');
  } catch (error) {
    showApiError(error.message);
  }
  taskManager.render();
}

init();
