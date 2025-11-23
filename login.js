const API = 'http://localhost:3000';
const form = document.getElementById('loginForm');

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const fd = new FormData(form);
  const username = fd.get('username');
  try {
    const res = await fetch(`${API}/users?username=${encodeURIComponent(username)}`);
    if (!res.ok) throw new Error('Error servidor');
    const users = await res.json();
    if (!users || users.length === 0) {
      alert('Usuario no encontrado. Usa "ana" o "juan".');
      return;
    }
    const user = users[0];
    localStorage.setItem('currentUser', JSON.stringify(user));
    location.href = 'index.html';
  } catch (err) {
    alert('Error: ' + err.message);
  }
});
