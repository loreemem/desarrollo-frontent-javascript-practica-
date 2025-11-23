const API = 'http://localhost:3000';
const stateEl = document.getElementById('state');
const form = document.getElementById('form');

function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('currentUser')); } catch { return null; }
}

(function checkAuth() {
  const user = getCurrentUser();
  if (!user) {
    stateEl.innerHTML = '<p class="text-red-600">Debes iniciar sesión para crear anuncios. <a href="login.html" class="text-blue-600">Ir a login</a></p>';
    form.style.display = 'none';
  }
})();

form?.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) { alert('No autenticado'); return; }
  const fd = new FormData(form);
  const anuncio = {
    userId: user.id,
    titulo: fd.get('titulo'),
    descripcion: fd.get('descripcion'),
    precio: Number(fd.get('precio')) || 0,
    tipo: fd.get('tipo'),
    imagen: fd.get('imagen') || ''
  };
  try {
    const res = await fetch(`${API}/anuncios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(anuncio)
    });
    if (!res.ok) throw new Error('Error al crear');
    const created = await res.json();
    alert('Anuncio creado');
    location.href = `detalle.html?id=${created.id}`;
  } catch (err) {
    alert('Error: ' + err.message);
  }
});
