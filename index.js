const API = 'http://localhost:3000';
const listEl = document.getElementById('list');
const stateEl = document.getElementById('state');
const createBtn = document.getElementById('createBtn');
const loginLink = document.getElementById('loginLink');

function setStateLoading() {
  stateEl.innerHTML = '<p>Cargando anuncios...</p>';
}
function setStateError(msg='Error al cargar anuncios') {
  stateEl.innerHTML = `<p class="text-red-600">${msg}</p>`;
}
function setStateEmpty() {
  stateEl.innerHTML = '<p>No hay anuncios disponibles.</p>';
}
function clearState() {
  stateEl.innerHTML = '';
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('currentUser'));
  } catch { return null; }
}
function applyAuthUI() {
  const user = getCurrentUser();
  if (user) {
    createBtn.classList.remove('hidden');
    loginLink.textContent = `Hola, ${user.username} (logout)`;
    loginLink.href = '#';
    loginLink.addEventListener('click', (e)=>{
      e.preventDefault();
      localStorage.removeItem('currentUser');
      location.reload();
    });
  } else {
    createBtn.classList.add('hidden');
    loginLink.textContent = 'Login';
    loginLink.href = 'login.html';
  }
}

createBtn?.addEventListener('click', ()=> location.href = 'crear.html');

async function loadAnuncios() {
  setStateLoading();
  listEl.innerHTML = '';
  try {
    const res = await fetch(`${API}/anuncios`);
    if (!res.ok) throw new Error('Error servidor');
    const data = await res.json();
    clearState();
    if (!data || data.length === 0) {
      setStateEmpty();
      return;
    }
    renderList(data);
  } catch (err) {
    setStateError(err.message);
  }
}

function renderList(items) {
  const user = getCurrentUser();
  listEl.innerHTML = items.map(a => {
    const img = a.imagen ? `<img src="${a.imagen}" alt="" class="h-40 w-full object-cover rounded-t">`
                         : `<div class="h-40 w-full bg-gray-200 flex items-center justify-center rounded-t">Sin imagen</div>`;
    return `
      <li class="bg-white rounded shadow overflow-hidden">
        <a class="block" href="detalle.html?id=${a.id}">
          ${img}
          <div class="p-3">
            <h2 class="font-semibold">${escapeHtml(a.titulo)}</h2>
            <p class="text-sm text-gray-600">${escapeHtml(a.descripcion).slice(0,80)}${a.descripcion.length>80?'...':''}</p>
            <div class="mt-2 flex justify-between items-center">
              <span class="font-bold">${a.precio} MXN</span>
              <span class="text-xs px-2 py-1 rounded ${a.tipo==='venta'?'bg-green-100 text-green-800':'bg-blue-100 text-blue-800'}">${a.tipo}</span>
            </div>
          </div>
        </a>
      </li>
    `;
  }).join('');
}

function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe.replace(/[&<>"']/g, function(m) {
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]);
  });
}

applyAuthUI();
loadAnuncios();
