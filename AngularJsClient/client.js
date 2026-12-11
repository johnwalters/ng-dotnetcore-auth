(() => {
  'use strict';
  // Same local demo API as the legacy AngularJS client.
  const api = 'http://localhost:58834/api';
  const credentials = document.getElementById('credentials');
  const catalog = document.getElementById('catalog');
  const rows = document.getElementById('products');
  const status = document.getElementById('status');
  let generation = 0;
  function clearSession() {
    ++generation;
    for (const key of ['accessToken', 'expiration', 'claims']) sessionStorage.removeItem(key);
    catalog.hidden = true;
    credentials.hidden = false;
    rows.replaceChildren();
  }
  async function request(path, options) {
    const response = await fetch(api + path, options);
    if (!response.ok) throw new Error(response.status === 401 ? 'Sign-in required or credentials invalid.' : 'Request could not be completed.');
    return response.json();
  }
  async function renderProducts() {
    const token = sessionStorage.getItem('accessToken');
    if (!token || !(Date.parse(sessionStorage.getItem('expiration')) > Date.now())) {
      clearSession();
      return;
    }
    const requested = ++generation;
    const products = await request('/product', {headers:{Authorization:'Bearer ' + token}});
    if (requested !== generation) return;
    for (const item of products) {
      const row = rows.insertRow();
      for (const field of ['id','name','price','description']) row.insertCell().textContent = item[field] ?? '';
    }
    credentials.hidden = true;
    catalog.hidden = false;
  }
  for (const id of ['register', 'login']) {
    document.getElementById(id).addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const body = Object.fromEntries(new FormData(form));
      const button = form.querySelector('button');
      button.disabled = true;
      status.textContent = '';
      try {
        if (id === 'register') {
          if (body.password !== body.confirmPassword) throw new Error('Passwords do not match.');
          await request('/auth/register', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
          status.textContent = 'Registration successful. You can now sign in.';
        } else {
          const profile = await request('/auth/token', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({grant_type:'password',...body})});
          sessionStorage.setItem('accessToken', profile.token);
          sessionStorage.setItem('expiration', profile.expiration);
          await renderProducts();
        }
        form.reset();
      } catch (error) {
        if (id === 'login') clearSession();
        status.textContent = error.message;
      } finally {
        button.disabled = false;
      }
    });
  }
  document.getElementById('logout').addEventListener('click', () => {
    clearSession();
    status.textContent = 'Signed out.';
  });
  renderProducts().catch(() => {
    clearSession();
    status.textContent = 'Could not load your products. Sign in again.';
  });
})();
