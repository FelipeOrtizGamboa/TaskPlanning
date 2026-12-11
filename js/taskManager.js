// ==================== taskManager.js ====================
// Colores del badge según el estado
const BADGE_CLASSES = {
  'Pendiente': 'text-bg-secondary',
  'En progreso': 'text-bg-warning',
  'Completada': 'text-bg-success'
};

// Evita que el texto del usuario se interprete como HTML
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Convierte 2026-11-10 en 10/11/2026
function formatDate(isoDate) {
  const parts = isoDate.split('-');
  return parts[2] + '/' + parts[1] + '/' + parts[0];
}

// Devuelve el HTML de la tarjeta de una tarea (incluye el botón Eliminar)
function createTaskHtml(task) {
  const isCompleted = task.status === 'Completada';

  return (
    '<div class="col" data-task-id="' + task.id + '">' +
      '<div class="card tarjeta-lcd' + (isCompleted ? ' tarea-completada' : '') + '">' +
        '<div class="card-body">' +
          '<h5 class="card-title">' + escapeHtml(task.name) + '</h5>' +
          '<p class="card-text mb-2">' + escapeHtml(task.description) + '</p>' +
          '<span class="badge ' + (BADGE_CLASSES[task.status] || 'text-bg-secondary') + '">' +
            escapeHtml(task.status) +
          '</span>' +
        '</div>' +
        '<div class="card-footer">' +
          '<small>Fecha de entrega: ' + escapeHtml(formatDate(task.dueDate)) + '</small>' +
          '<div class="d-flex gap-2 mt-2">' +
            '<button type="button" class="btn btn-lcd btn-sm flex-fill btn-toggle-task">' +
              (isCompleted ? 'Marcar como pendiente' : 'Marcar como realizada') +
            '</button>' +
            '<button type="button" class="btn btn-lcd btn-sm flex-fill delete-button">Eliminar</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>'
  );
}

class TaskManager {
  constructor() {
    this.tasks = [];                // copia local de lo que hay en la base de datos
    this.selectedIds = new Set();   // tareas abiertas en el panel derecho (no se guardan)
    this.filterDate = null;         // fecha elegida en el calendario (aaaa-mm-dd) o null
  }

  // Trae todas las tareas desde el backend (GET)
  async load() {
    this.tasks = await apiGetTasks();
  }

  // Crea la tarea en el backend (POST); el id lo genera PostgreSQL
  async addTask(name, description, dueDate, status) {
    const created = await apiCreateTask({
      name: name,
      description: description,
      dueDate: dueDate,
      status: status
    });

    this.tasks.push(created);
    return created;
  }

  // Busca una tarea por su id (o devuelve undefined)
  getTaskById(taskId) {
    for (let task of this.tasks) {
      if (task.id === taskId) {
        return task;
      }
    }
    return undefined;
  }

  // Alterna una tarea entre Completada y Pendiente (PUT)
  async toggleTask(taskId) {
    const task = this.getTaskById(taskId);
    if (!task) {
      return;
    }

    const newStatus = task.status === 'Completada' ? 'Pendiente' : 'Completada';
    const updated = await apiUpdateTask({
      id: task.id,
      name: task.name,
      description: task.description,
      dueDate: task.dueDate,
      status: newStatus
    });

    // Reemplazamos la tarea vieja por la que devolvió el servidor
    this.tasks = this.tasks.map(function (item) {
      return item.id === taskId ? updated : item;
    });
  }

  // Elimina la tarea en el backend (DELETE) y luego de la copia local
  async deleteTask(taskId) {
    await apiDeleteTask(taskId);

    const newTasks = [];
    for (let task of this.tasks) {
      if (task.id !== taskId) {
        newTasks.push(task);
      }
    }

    this.tasks = newTasks;
    this.selectedIds.delete(taskId); // si estaba abierta en el panel, se cierra
  }

  // Tareas que se ven según el filtro del calendario (sin filtro: todas)
  getVisibleTasks() {
    const date = this.filterDate;
    if (!date) {
      return this.tasks;
    }
    return this.tasks.filter(function (task) {
      return task.dueDate === date;
    });
  }

  // Activa el filtro por fecha (o lo quita con null) y vuelve a dibujar
  setFilterDate(date) {
    this.filterDate = date;

    // Las tareas abiertas que quedan fuera del filtro se cierran
    const visibleIds = new Set(this.getVisibleTasks().map(function (task) { return task.id; }));
    for (let id of Array.from(this.selectedIds)) {
      if (!visibleIds.has(id)) {
        this.selectedIds.delete(id);
      }
    }

    this.render();
  }

  // Dibuja el listado general, las tarjetas seleccionadas, el filtro y los contadores
  render() {
    const taskList = document.querySelector('#taskList');
    const taskCards = document.querySelector('#taskCards');
    const emptyMsg = document.querySelector('#panelVacio');
    const filtroActivo = document.querySelector('#filtroActivo');
    const listaVacia = document.querySelector('#listaVacia');

    const visibleTasks = this.getVisibleTasks();

    taskList.innerHTML = '';
    let cardsHtml = '';
    let shownCards = 0;

    for (let task of visibleTasks) {
      const selected = this.selectedIds.has(task.id);

      // Elemento del "Listado de tareas General"
      const item = document.createElement('li');
      item.dataset.taskId = task.id;
      item.textContent = task.name;
      item.classList.toggle('seleccionada', selected);
      item.classList.toggle('completada', task.status === 'Completada');
      taskList.appendChild(item);

      // Tarjeta del panel "Tareas" (solo las seleccionadas)
      if (selected) {
        cardsHtml += createTaskHtml(task);
        shownCards++;
      }
    }

    taskCards.innerHTML = cardsHtml;
    emptyMsg.classList.toggle('d-none', shownCards > 0);

    // Aviso del filtro activo
    filtroActivo.classList.toggle('d-none', !this.filterDate);
    if (this.filterDate) {
      document.querySelector('#filtroTexto').textContent = 'Tareas del ' + formatDate(this.filterDate);
    }

    // Mensaje cuando no hay nada que listar
    if (visibleTasks.length === 0) {
      listaVacia.textContent = this.filterDate
        ? 'No hay tareas para esta fecha.'
        : 'Aún no tienes tareas. Pulsa Agregar para crear la primera.';
    }
    listaVacia.classList.toggle('d-none', visibleTasks.length > 0);

    this.updateCounters();

    if (typeof renderCalendar === 'function') {
      renderCalendar();
    }
  }

  // Recalcula el resumen (por hacer, del día, vencidas, completadas)
  updateCounters() {
    const today = getToday();
    let pending = 0;
    let dueToday = 0;
    let overdue = 0;
    let completed = 0;

    for (let task of this.tasks) {
      if (task.status === 'Completada') {
        completed++;
      } else {
        pending++;
        if (task.dueDate === today) {
          dueToday++;
        } else if (task.dueDate < today) {
          overdue++;
        }
      }
    }

    document.querySelector('#contPorHacer').textContent = pending;
    document.querySelector('#contDelDia').textContent = dueToday;
    document.querySelector('#contVencidas').textContent = overdue;
    document.querySelector('#contCompletadas').textContent = completed;
  }
}

// La "fecha de hoy" se toma de la fecha que muestra el reloj (dd/mm/aaaa)
function getToday() {
  const parts = document.querySelector('#relojFecha').textContent.trim().split('/');
  return parts[2] + '-' + parts[1] + '-' + parts[0]; // aaaa-mm-dd
}
