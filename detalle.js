const API = 'http://localhost:3000';
const stateEl = document.getElementById('state');
const detalleEl = document.getElementById('detalle');

function q(name) {
  const params = new URLSearchParams(location.search);
  return params.get(name);
}

function setLoading(){ stateEl.innerHTML = '<p>Cargando anuncio...</p>'; }
function setError(msg='Error al cargar anuncio'){ stateEl.innerHTML = `<p class="text-red-600">${msg}</p>`; }
function setEmpty(){ stateEl.innerHTML = '<p>Anuncio no encontrado.</p>'; }

function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('currentUser')); } catch { return null; }
}

async function loadDetalle() {
  const id = q('id');
  if (!id) { setEmpty(); return; }
  setLoading();
  try {
    const res = await fetch(`${API}/anuncios/${id}`);
    if (res.status === 404) { setEmpty(); return; }
    if (!res.ok) throw new Error('Error servidor');
    const a = await res.json();
    stateEl.innerHTML = '';
    renderDetalle(a);
  } catch (err) {
    setError(err.message);
  }
}

function renderDetalle(a) {
  const user = getCurrentUser();
  const imgHtml = a.imagen ? `<img src="${a.imagen}" alt="" class="w-full h-72 object-cover rounded">` : `<div class="w-full h-72 bg-gray-200 flex items-center justify-center rounded">Sin imagen</div>`;
  const puedeBorrar = user && user.id === a.userId;
  detalleEl.innerHTML = `
    ${imgHtml}
    <h2 class="text-xl font-bold mt-3">${escapeHtml(a.titulo)}</h2>
    <p class="text-gray-700 mt-2">${escapeHtml(a.descripcion)}</p>
    <p class="mt-3 font-semibold">${a.precio} MXN</p>
    <p class="text-sm mt-1">Tipo: <span class="font-medium">${a.tipo}</span></p>
    <div class="mt-4">
      ${puedeBorrar ? '<button id="deleteBtn" class="bg-red-600 text-white px-3 py-1 rounded">Eliminar anuncio</button>' : ''}
      <a href="index.html" class="ml-2 text-sm text-gray-600">Volver</a>
    </div>
  `;
  if (puedeBorrar) {
    document.getElementById('deleteBtn').addEventListener('click', ()=> borrarConfirm(a.id));
  }
}

function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe.replace(/[&<>"']/g, function(m) {
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]);
  });
}

async function borrarConfirm(id) {
  if (!confirm('¿Estás seguro que quieres eliminar este anuncio?')) return;
  try {
    const res = await fetch(`${API}/anuncios/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('No se pudo eliminar');
    alert('Anuncio eliminado');
    location.href = 'index.html';
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

loadDetalle();
