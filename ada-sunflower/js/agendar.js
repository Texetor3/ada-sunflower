
import { supabase } from './supabase.js';

const form = document.getElementById('appointmentForm');
const message = document.getElementById('formMessage');
const submitButton = document.getElementById('submitButton');
const fechaInput = document.getElementById('fecha');

// Obtener la fecha local de hoy, evitando problemas de zona horaria.
function getLocalToday() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

const localToday = getLocalToday();

// No permitir fechas anteriores a hoy.
fechaInput.min = localToday;

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  message.textContent = '';
  message.className = 'form-message text-center mt-3';

  const fecha = fechaInput.value;
  const hora = document.getElementById('hora').value;
  const antojo = document.getElementById('antojo').value;
  const mensaje = document.getElementById('mensaje').value.trim();

  // Validar fecha.
  if (fecha < getLocalToday()) {
    message.textContent = '¡Elige una fecha de hoy en adelante! 🌻';
    message.classList.add('error-message');
    return;
  }

  // Evitar doble envío.
  submitButton.disabled = true;
  submitButton.textContent = 'Preparando nuestra cita... 💗';

  try {
    const { error } = await supabase
      .from('citas')
      .insert({
        nombre: 'Ada',
        fecha,
        hora,
        antojo,
        mensaje
      });

    if (error) {
      throw error;
    }

    message.textContent =
      '¡Tu cita quedó enviada! Ya quiero que llegue ese día. 🌻💗';

    message.classList.add('success-message');

    form.reset();

    // Mantener la restricción de fecha después de limpiar el formulario.
    fechaInput.min = getLocalToday();

  } catch (error) {
  console.error('DETALLE DEL ERROR SUPABASE:', JSON.stringify(error, null, 2));

  message.textContent = error.message || 'No se pudo enviar la cita. 💔';
  message.classList.add('error-message');

    message.textContent =
      'No pudimos enviar tu cita. Inténtalo nuevamente. 💔';

    message.classList.add('error-message');

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = '¡Agendar nuestra cita! 🌻';
  }
});
