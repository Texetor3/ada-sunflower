
import { supabase } from './supabase.js';

const loginForm = document.getElementById('loginForm');
const loginSection = document.getElementById('loginSection');
const dashboard = document.getElementById('dashboard');
const adminMessage = document.getElementById('adminMessage');
const appointmentsList = document.getElementById('appointmentsList');
const logoutButton = document.getElementById('logoutButton');

function showMessage(text) {
  adminMessage.textContent = text;
}

function showLogin() {
  loginSection.classList.remove('d-none');
  dashboard.classList.add('d-none');
}

function showDashboard() {
  loginSection.classList.add('d-none');
  dashboard.classList.remove('d-none');
}

async function checkAdmin() {
  showMessage('Verificando permisos...');

  try {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
      showLogin();
      showMessage('Inicia sesión para continuar.');
      return;
    }

    const { data, error } = await supabase.rpc('es_admin');

    if (error) throw error;

    if (data !== true) {
      await supabase.auth.signOut();
      showLogin();
      showMessage('Tu cuenta no tiene permisos de administrador.');
      return;
    }

    showMessage('¡Bienvenido, administrador! 🌻');
    showDashboard();
    await loadAppointments();

  } catch (error) {
    console.error('Error verificando administrador:', error);
    showLogin();
    showMessage('Error: ' + error.message);
  }
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  showMessage('Intentando iniciar sesión...');
  const button = loginForm.querySelector('button[type="submit"]');
  button.disabled = true;

  try {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    await checkAdmin();

  } catch (error) {
    console.error('Error de login:', error);
    showMessage('Error de login: ' + error.message);

  } finally {
    button.disabled = false;
  }
});

logoutButton.addEventListener('click', async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    showMessage('Error al cerrar sesión: ' + error.message);
    return;
  }

  showLogin();
  showMessage('Sesión cerrada.');
});

async function loadAppointments() {
  appointmentsList.textContent = 'Cargando citas...';

  try {
    const { data, error } = await supabase
      .from('citas')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    appointmentsList.innerHTML = '';

    if (!data || data.length === 0) {
      appointmentsList.textContent = 'Todavía no hay citas. 🌻';
      return;
    }

    data.forEach((cita) => {
      const article = document.createElement('article');
      article.className = 'appointment-item';

      const title = document.createElement('h3');
      title.textContent = 'Cita de ' + cita.nombre;

      const date = document.createElement('p');
      date.textContent = '📅 ' + cita.fecha + ' — ⏰ ' + cita.hora;

      const plan = document.createElement('p');
      plan.textContent = '💕 Plan: ' + cita.antojo;

      const note = document.createElement('p');
      note.textContent = '💌 Mensaje: ' + (cita.mensaje || 'Sin mensaje');

      const status = document.createElement('p');
      status.className = 'status-badge';
      status.textContent = 'Estado: ' + cita.estado;

      const actions = document.createElement('div');
      actions.className = 'd-flex flex-wrap gap-2 mt-3';

      const accept = document.createElement('button');
      accept.className = 'btn btn-success btn-sm';
      accept.textContent = 'Aceptar 💗';
      accept.onclick = () => updateStatus(cita.id, 'accepted');

      const reject = document.createElement('button');
      reject.className = 'btn btn-warning btn-sm';
      reject.textContent = 'Rechazar';
      reject.onclick = () => updateStatus(cita.id, 'rejected');

      const remove = document.createElement('button');
      remove.className = 'btn btn-danger btn-sm';
      remove.textContent = 'Eliminar';
      remove.onclick = () => deleteAppointment(cita.id);

      actions.append(accept, reject, remove);
      article.append(title, date, plan, note, status, actions);
      appointmentsList.appendChild(article);
    });

  } catch (error) {
    console.error('Error cargando citas:', error);
    appointmentsList.textContent = 'Error cargando citas: ' + error.message;
  }
}

async function updateStatus(id, estado) {
  const { error } = await supabase
    .from('citas')
    .update({ estado })
    .eq('id', id);

  if (error) {
    showMessage('Error actualizando cita: ' + error.message);
    return;
  }

  await loadAppointments();
}

async function deleteAppointment(id) {
  if (!confirm('¿Seguro que quieres eliminar esta cita?')) return;

  const { error } = await supabase
    .from('citas')
    .delete()
    .eq('id', id);

  if (error) {
    showMessage('Error eliminando cita: ' + error.message);
    return;
  }

  await loadAppointments();
}

// Iniciar el panel
try {
  if (!loginForm || !loginSection || !dashboard ||
      !adminMessage || !appointmentsList || !logoutButton) {
    throw new Error('Faltan elementos HTML. Revisa admin.html.');
  }

  showLogin();
  showMessage('Conexión inicializada. 🌻');
  checkAdmin();

} catch (error) {
  console.error('Error inicializando el panel:', error);
  if (adminMessage) {
    adminMessage.textContent = error.message;
  }
}
