/* =============================================
   LIBRETA DE MANUEL — app.js
   Lógica de la libreta + sesión + logout
   ============================================= */

/* ── PROTECCIÓN DE RUTA ──────────────────────
   Si no hay sesión activa, manda al login.
   (auth.js debe cargarse antes que app.js)     */
requireSession();

/* ── SALUDO EN EL TOPBAR ─────────────────────
   Muestra "Hola, Manuel" con el nombre del
   usuario que inició sesión.                   */
(function showUserGreeting() {
  const session = getSession();
  if (!session) return;
  const el = document.getElementById('topbarUser');
  if (el) el.textContent = 'Hola, ' + session.firstName + ' 👋';
})();

/* ── MODAL DE CERRAR SESIÓN ──────────────────*/

/** Abre el modal de confirmación */
function confirmLogout() {
  document.getElementById('logoutModal').classList.add('active');
}

/** Cierra el modal sin hacer nada */
function closeModal() {
  document.getElementById('logoutModal').classList.remove('active');
}

/** Confirma el logout: borra la sesión y va al login */
function doLogout() {
  logout();  // Función de auth.js — borra localStorage y redirige
}

/* Cierra el modal si el usuario hace clic fuera */
document.getElementById('logoutModal').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

/* ── ESTADO DE LA APP ────────────────────────*/
let notes = [
  {
    id: 1,
    title: 'Bienvenido, 👋',
    content: 'Esta es tu libreta virtual con paleta oscura, violeta y dorada.\n\nPuedes:\n• Crear y editar notas\n• Etiquetar por categoría\n• Buscar entre tus notas\n• Guardar con el botón dorado\n\n¡Empieza a escribir!',
    tags: ['personal'],
    date: today()
  },
  {
    id: 2,
    title: 'Proyectos de programación',
    content: 'Ideas para practicar:\n\n1. Libreta virtual (¡como esta!)\n2. API REST con Node.js + Express\n3. Portfolio personal con animaciones\n4. App de tareas con localStorage\n5. Chat en tiempo real con WebSockets',
    tags: ['programacion', 'ideas'],
    date: today()
  },
  {
    id: 3,
    title: 'HTML, CSS y JS — Bases',
    content: 'Conceptos clave que debo dominar:\n\n— HTML semántico (header, main, section, article)\n— Flexbox y CSS Grid\n— Variables CSS (custom properties)\n— DOM manipulation con JS\n— Event listeners\n— Fetch API y promesas\n— localStorage para persistencia',
    tags: ['programacion', 'trabajo'],
    date: today()
  }
];

let activeId = null;
let unsaved  = false;

/* ── UTILIDADES ──────────────────────────────*/

/** Devuelve la fecha de hoy formateada */
function today() {
  return new Date().toLocaleDateString('es-CO', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

/* ── RENDERIZADO ─────────────────────────────*/

/**
 * Dibuja la lista de notas en el sidebar.
 * @param {string} filter - texto para filtrar
 */
function renderList(filter = '') {
  const list = document.getElementById('notesList');
  list.innerHTML = '';

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(filter) ||
    n.content.toLowerCase().includes(filter)
  );

  document.getElementById('totalCount').textContent =
    notes.length + (notes.length === 1 ? ' nota' : ' notas');

  filtered.forEach(n => {
    const el = document.createElement('div');
    el.className = 'note-item' + (n.id === activeId ? ' active' : '');

    const tagsHtml = n.tags.slice(0, 2).map(t => {
      const btn   = document.querySelector(`[data-tag="${t}"]`);
      const color = btn ? btn.dataset.color : 'violet';
      return `<span class="ni-tag ${color === 'gold' ? 'gold' : ''}">${t}</span>`;
    }).join('');

    el.innerHTML = `
      <div class="ni-title">${n.title || 'Sin título'}</div>
      <div class="ni-preview">${n.content.replace(/\n/g, ' ').substring(0, 48) || 'Nota vacía...'}</div>
      <div class="ni-footer">
        <span class="ni-date">${n.date}</span>
        <div class="ni-tags">${tagsHtml}</div>
      </div>`;

    el.onclick = () => openNote(n.id);
    list.appendChild(el);
  });
}

/* ── ACCIONES PRINCIPALES ────────────────────*/

/** Abre una nota en el editor */
function openNote(id) {
  activeId = id;
  const n = notes.find(x => x.id === id);

  document.getElementById('emptyState').style.display    = 'none';
  document.getElementById('editorContent').style.display = 'flex';
  document.getElementById('titleInput').value            = n.title;
  document.getElementById('contentInput').value          = n.content;
  document.getElementById('savedStatus').textContent     = 'Guardado';
  unsaved = false;

  document.querySelectorAll('.tag-btn').forEach(btn => {
    btn.className = 'tag-btn';
    if (n.tags.includes(btn.dataset.tag)) {
      btn.classList.add('sel-' + btn.dataset.color);
    }
  });

  updateCounts();
  renderList(document.getElementById('searchBox').value.toLowerCase());
}

/** Crea una nota nueva vacía */
function newNote() {
  const n = { id: Date.now(), title: '', content: '', tags: [], date: today() };
  notes.unshift(n);
  openNote(n.id);
}

/** Detecta cambios en el editor */
function onEdit() {
  if (!activeId) return;
  const n = notes.find(x => x.id === activeId);
  n.title   = document.getElementById('titleInput').value;
  n.content = document.getElementById('contentInput').value;
  n.date    = today();
  unsaved   = true;
  document.getElementById('savedStatus').textContent = 'Sin guardar…';
  updateCounts();
  renderList(document.getElementById('searchBox').value.toLowerCase());
}

/** Guarda la nota activa */
function saveNote() {
  onEdit();
  unsaved = false;
  const now = new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  document.getElementById('savedStatus').textContent = 'Guardado a las ' + now;
}

/** Elimina la nota activa */
function deleteNote() {
  if (!activeId) return;
  if (!confirm('¿Eliminar esta nota?')) return;
  notes    = notes.filter(x => x.id !== activeId);
  activeId = null;
  document.getElementById('emptyState').style.display    = 'flex';
  document.getElementById('editorContent').style.display = 'none';
  renderList();
}

/* ── ETIQUETAS ───────────────────────────────*/

function toggleTag(btn) {
  if (!activeId) return;
  const n     = notes.find(x => x.id === activeId);
  const tag   = btn.dataset.tag;
  const color = btn.dataset.color;

  if (n.tags.includes(tag)) {
    n.tags        = n.tags.filter(t => t !== tag);
    btn.className = 'tag-btn';
  } else {
    n.tags.push(tag);
    btn.className = 'tag-btn sel-' + color;
  }
  renderList(document.getElementById('searchBox').value.toLowerCase());
}

/* ── BÚSQUEDA ────────────────────────────────*/

function filterNotes() {
  renderList(document.getElementById('searchBox').value.toLowerCase());
}

/* ── CONTADORES ──────────────────────────────*/

function updateCounts() {
  const text = document.getElementById('contentInput').value.trim();
  document.getElementById('wordCount').textContent  = text ? text.split(/\s+/).length : 0;
  document.getElementById('charCount').textContent  = document.getElementById('contentInput').value.length;
}

/* ── INICIO ──────────────────────────────────*/
renderList();
openNote(1);
