// ==================== calendario.js ====================
// Calendario mensual: marca los días con tareas y funciona como filtro del listado.

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio',
               'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const calTitulo = document.querySelector('#calTitulo');
const calGrid = document.querySelector('#calGrid');

let calYear = null;
let calMonth = null; // 0 = enero ... 11 = diciembre

function pad(number) {
  return String(number).padStart(2, '0');
}

// Arma el texto aaaa-mm-dd a mano (evita problemas de zona horaria con Date)
function toIso(year, month, day) {
  return year + '-' + pad(month + 1) + '-' + pad(day);
}

// Cuenta las tareas de cada fecha: { '2026-12-20': { total: 2, pendientes: 1 } }
function countTasksByDate() {
  const counts = {};
  for (let task of taskManager.tasks) {
    if (!counts[task.dueDate]) {
      counts[task.dueDate] = { total: 0, pendientes: 0 };
    }
    counts[task.dueDate].total++;
    if (task.status !== 'Completada') {
      counts[task.dueDate].pendientes++;
    }
  }
  return counts;
}

function renderCalendar() {
  const today = getToday();

  // La primera vez, el calendario muestra el mes de hoy
  if (calYear === null) {
    calYear = Number(today.split('-')[0]);
    calMonth = Number(today.split('-')[1]) - 1;
  }

  calTitulo.textContent = MESES[calMonth] + ' ' + calYear;

  const counts = countTasksByDate();
  const firstWeekday = (new Date(calYear, calMonth, 1).getDay() + 6) % 7; // semana desde el lunes
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  let html = '';
  for (let name of ['L', 'M', 'M', 'J', 'V', 'S', 'D']) {
    html += '<div class="cal-semana" aria-hidden="true">' + name + '</div>';
  }
  for (let i = 0; i < firstWeekday; i++) {
    html += '<div></div>'; // huecos antes del día 1
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = toIso(calYear, calMonth, day);
    const info = counts[iso];
    const selected = iso === taskManager.filterDate;

    let classes = 'cal-dia';
    if (iso === today) classes += ' hoy';
    if (selected) classes += ' seleccionado';
    if (info) classes += info.pendientes > 0 ? ' con-pendientes' : ' todas-completas';

    let label = day + ' de ' + MESES[calMonth] + ' de ' + calYear;
    label += info ? ', ' + info.total + (info.total === 1 ? ' tarea' : ' tareas') : ', sin tareas';

    html += '<button type="button" class="' + classes + '" data-fecha="' + iso + '"' +
            ' aria-pressed="' + selected + '" aria-label="' + label + '">' + day + '</button>';
  }

  calGrid.innerHTML = html;
}

// Pulsar un día: lo activa como filtro; pulsarlo otra vez quita el filtro
calGrid.addEventListener('click', function (event) {
  const button = event.target.closest('[data-fecha]');
  if (!button) {
    return;
  }

  const date = button.dataset.fecha;
  taskManager.setFilterDate(taskManager.filterDate === date ? null : date);
});

function changeMonth(step) {
  calMonth += step;
  if (calMonth < 0) {
    calMonth = 11;
    calYear--;
  } else if (calMonth > 11) {
    calMonth = 0;
    calYear++;
  }
  renderCalendar();
}

document.querySelector('#calPrev').addEventListener('click', function () { changeMonth(-1); });
document.querySelector('#calNext').addEventListener('click', function () { changeMonth(1); });
