// ==================== api.js ====================
// Comunicación con el backend de Spring Boot (fetch + JSON).

const API_URL = 'http://localhost:8080/api/tasks';

// La interfaz muestra textos en español; el backend usa PENDING / IN_PROGRESS / DONE.
const STATUS_TO_API = {
  'Pendiente': 'PENDING',
  'En progreso': 'IN_PROGRESS',
  'Completada': 'DONE'
};

const STATUS_FROM_API = {
  'PENDING': 'Pendiente',
  'IN_PROGRESS': 'En progreso',
  'DONE': 'Completada'
};

// De la tarea del backend a la tarea que usa la interfaz
function fromApi(task) {
  return {
    id: task.id,
    name: task.name,
    description: task.description || '',
    dueDate: task.dueDate, // llega como aaaa-mm-dd
    status: STATUS_FROM_API[task.status] || 'Pendiente'
  };
}

// De la tarea de la interfaz al cuerpo JSON que espera el backend
function toApi(task) {
  return {
    name: task.name,
    description: task.description,
    dueDate: task.dueDate,
    status: STATUS_TO_API[task.status]
  };
}

// Hace la petición y convierte cualquier fallo en un Error con un mensaje legible
async function request(url, options) {
  let response;

  try {
    response = await fetch(url, options);
  } catch (error) {
    // fetch solo falla así cuando no hay conexión con el servidor (o CORS bloquea)
    throw new Error('No se pudo conectar con el servidor. ¿Está encendido el backend en localhost:8080?');
  }

  if (!response.ok) {
    let message = 'Error del servidor (' + response.status + ').';
    try {
      const body = await response.json();
      if (body.errors) {
        message = body.errors.join(' ');      // errores de validación (400)
      } else if (body.message) {
        message = body.message;               // por ejemplo 404
      }
    } catch (error) {
      // la respuesta no traía JSON: nos quedamos con el mensaje genérico
    }
    throw new Error(message);
  }

  // DELETE responde 204 sin cuerpo
  return response.status === 204 ? null : response.json();
}

async function apiGetTasks() {
  const tasks = await request(API_URL);
  return tasks.map(fromApi);
}

async function apiCreateTask(task) {
  const created = await request(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toApi(task))
  });
  return fromApi(created);
}

async function apiUpdateTask(task) {
  const updated = await request(API_URL + '/' + task.id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toApi(task))
  });
  return fromApi(updated);
}

async function apiDeleteTask(taskId) {
  await request(API_URL + '/' + taskId, { method: 'DELETE' });
}
