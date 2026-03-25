/* =============================================
   LIBRETA DE MANUEL — auth.js
   Lógica de login, registro y validaciones
   ============================================= */

/* ── UTILIDADES ──────────────────────────────── */

/**
 * Muestra un mensaje de error en el formulario.
 * @param {string} id  - ID del div de error
 * @param {string} msg - Texto a mostrar
 */
function showError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
}

/** Oculta el mensaje de error */
function clearError(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = '';
  el.classList.remove('visible');
}

/**
 * Alterna la visibilidad de un campo contraseña.
 * @param {string}      inputId - ID del input
 * @param {HTMLElement} btn     - Botón que fue clickeado
 */
function togglePass(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  btn.style.color = isHidden
    ? 'var(--violet-light)'
    : 'var(--text-muted)';
}

/* ── BARRA DE SEGURIDAD DE CONTRASEÑA ────────── */

/**
 * Evalúa la fortaleza de una contraseña y actualiza la barra visual.
 * @param {string} val - Valor del campo contraseña
 */
function checkStrength(val) {
  let score = 0;
  if (val.length >= 8)               score++;   // Longitud mínima
  if (/[A-Z]/.test(val))             score++;   // Mayúscula
  if (/[0-9]/.test(val))             score++;   // Número
  if (/[^A-Za-z0-9]/.test(val))      score++;   // Carácter especial

  const labels = ['', 'Débil', 'Regular', 'Buena', 'Fuerte'];
  const colors = ['', 'weak', 'fair', 'good', 'strong'];

  // Actualiza los 4 segmentos
  for (let i = 1; i <= 4; i++) {
    const seg = document.getElementById('s' + i);
    if (!seg) continue;
    seg.className = 'strength-seg ' + (i <= score ? colors[score] : '');
  }

  // Etiqueta de texto
  const label = document.getElementById('strengthLabel');
  if (label) label.textContent = val.length > 0 ? labels[score] : '';
}

/* ── VALIDACIONES ────────────────────────────── */

/** Valida que un email tenga formato correcto */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Valida que la contraseña tenga al menos 8 caracteres */
function isValidPassword(pass) {
  return pass.length >= 8;
}

/* ── ALMACENAMIENTO LOCAL (simula una BD) ─────── */

/**
 * Guarda un usuario nuevo en localStorage.
 * En un proyecto real esto sería una llamada a tu API/backend.
 * @param {Object} user - { firstName, lastName, email, password }
 */
function saveUser(user) {
  const users = getUsers();
  users.push(user);
  localStorage.setItem('lm_users', JSON.stringify(users));
}

/** Devuelve todos los usuarios registrados */
function getUsers() {
  return JSON.parse(localStorage.getItem('lm_users') || '[]');
}

/**
 * Busca un usuario por email y contraseña.
 * @returns {Object|null} - El usuario si existe, null si no
 */
function findUser(email, password) {
  return getUsers().find(u => u.email === email && u.password === password) || null;
}

/** Guarda la sesión activa del usuario logueado */
function saveSession(user) {
  localStorage.setItem('lm_session', JSON.stringify({
    firstName: user.firstName,
    lastName:  user.lastName,
    email:     user.email
  }));
}

/** Devuelve la sesión activa, o null si no hay ninguna */
function getSession() {
  return JSON.parse(localStorage.getItem('lm_session') || 'null');
}

/** Cierra la sesión y redirige al login */
function logout() {
  localStorage.removeItem('lm_session');
  window.location.href = 'login.html';
}

/* ── ACCIÓN: INICIAR SESIÓN ──────────────────── */

function handleLogin() {
  clearError('loginError');

  const email    = document.getElementById('email')?.value.trim();
  const password = document.getElementById('password')?.value;

  // Validaciones básicas
  if (!email || !password) {
    showError('loginError', 'Por favor completa todos los campos.');
    return;
  }
  if (!isValidEmail(email)) {
    showError('loginError', 'El correo no tiene un formato válido.');
    return;
  }

  // Busca el usuario
  const user = findUser(email, password);

  if (!user) {
    showError('loginError', 'Correo o contraseña incorrectos.');
    return;
  }

  // Guarda la sesión y redirige a la libreta
  saveSession(user);
  window.location.href = 'index.html';
}

/* ── ACCIÓN: REGISTRARSE ─────────────────────── */

function handleRegister() {
  clearError('registerError');

  const firstName = document.getElementById('firstName')?.value.trim();
  const lastName  = document.getElementById('lastName')?.value.trim();
  const email     = document.getElementById('regEmail')?.value.trim();
  const password  = document.getElementById('regPassword')?.value;
  const confirm   = document.getElementById('confirmPassword')?.value;
  const terms     = document.getElementById('terms')?.checked;

  // Validaciones
  if (!firstName || !lastName || !email || !password || !confirm) {
    showError('registerError', 'Por favor completa todos los campos.');
    return;
  }
  if (!isValidEmail(email)) {
    showError('registerError', 'El correo no tiene un formato válido.');
    return;
  }
  if (!isValidPassword(password)) {
    showError('registerError', 'La contraseña debe tener al menos 8 caracteres.');
    return;
  }
  if (password !== confirm) {
    showError('registerError', 'Las contraseñas no coinciden.');
    return;
  }
  if (!terms) {
    showError('registerError', 'Debes aceptar los términos y condiciones.');
    return;
  }

  // Verifica si el correo ya está registrado
  const exists = getUsers().find(u => u.email === email);
  if (exists) {
    showError('registerError', 'Este correo ya tiene una cuenta registrada.');
    return;
  }

  // Guarda el usuario y abre sesión automáticamente
  const newUser = { firstName, lastName, email, password };
  saveUser(newUser);
  saveSession(newUser);

  // Redirige a la libreta
  window.location.href = 'index.html';
}

/* ── GUARDIA DE SESIÓN ───────────────────────── */
/*
   Llama a esta función al inicio de index.html
   para protegerlo y redirigir si no hay sesión.

   Ejemplo de uso en index.html (antes del </body>):
   <script src="auth.js"></script>
   <script>requireSession();</script>
*/

/** Redirige al login si no hay sesión activa */
function requireSession() {
  if (!getSession()) {
    window.location.href = 'login.html';
  }
}

/** Redirige a la libreta si ya hay sesión (evita volver al login) */
function redirectIfLogged() {
  if (getSession()) {
    window.location.href = 'index.html';
  }
}

/* ── INICIO ──────────────────────────────────── */
/*
   Detecta en qué página está el usuario
   y aplica la lógica correspondiente.
*/
(function init() {
  const page = window.location.pathname;

  if (page.includes('login.html')) {
    redirectIfLogged();  // Si ya está logueado, va a la libreta
  }

  if (page.includes('registro.html')) {
    redirectIfLogged();  // Si ya está logueado, va a la libreta
  }
})();
