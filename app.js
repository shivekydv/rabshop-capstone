// app.js - wires auth, catalog, CRUD, cart together
import { fetchProducts, FALLBACK_PRODUCTS } from './api.js';
import * as S from './store.js';
import * as U from './ui.js';
const { $ } = U;

const state = { query: '', ...S.getPrefs() };

/* ---------- auth ---------- */
function setAuthTab(tab) {
  const login = tab === 'login';
  $('#login-form').hidden = !login;
  $('#register-form').hidden = login;
  $('#tab-login').setAttribute('aria-selected', String(login));
  $('#tab-register').setAttribute('aria-selected', String(!login));
  $('#auth-error').textContent = '';
}
$('#tab-login').addEventListener('click', () => setAuthTab('login'));
$('#tab-register').addEventListener('click', () => setAuthTab('register'));
$('#use-demo').addEventListener('click', () => {
  setAuthTab('login');
  $('#login-form').email.value = 'demo@rab.com';
  $('#login-form').password.value = 'Demo@123';
});

async function handleAuth(e, action) {
  e.preventDefault();
  const form = e.target;
  if (!form.reportValidity()) return;
  try {
    action === 'login'
      ? await S.login(form.email.value, form.password.value)
      : await S.register(form.name.value, form.email.value, form.password.value);
    form.reset();
    await enterApp();
  } catch (err) {
    $('#auth-error').textContent = err.message;
  }
}
$('#login-form').addEventListener('submit', (e) => handleAuth(e, 'login'));
$('#register-form').addEventListener('submit', (e) => handleAuth(e, 'register'));
$('#logout').addEventListener('click', () => { S.logout(); $('#cart-panel').hidden = true; U.showView('auth'); setAuthTab('login'); });

/* ---------- catalog ---------- */
async function seedProducts() {
  try {
    S.setProducts(await fetchProducts());
  } catch {
    S.setProducts(FALLBACK_PRODUCTS);
    U.showBanner('Could not reach the product API. Loaded a sample catalog instead.');
  }
}

function visible() {
  const q = state.query.trim().toLowerCase();
  const list = S.getProducts().filter((p) =>
    (state.category === 'all' || p.category === state.category) &&
    (!q || p.title.toLowerCase().includes(q)));
  const sorters = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'name': (a, b) => a.title.localeCompare(b.title),
  };
  return sorters[state.sort] ? list.sort(sorters[state.sort]) : list;
}

function refresh() {
  const products = S.getProducts();
  U.renderCategories([...new Set(products.map((p) => p.category))].sort(), state.category);
  state.category = $('#category').value;
  U.renderGrid(visible(), {
    add: (id) => { S.addToCart(id); refreshCart(); U.toast('Added to cart'); },
    edit: (p) => U.openProductDialog(p, (data) => { S.updateProduct(p.id, data); refresh(); U.toast('Product updated'); }),
    del: (p) => { if (confirm('Delete "' + p.title + '"?')) { S.deleteProduct(p.id); refresh(); U.toast('Product deleted'); } },
  });
  refreshCart();
}

function refreshCart() {
  const byId = new Map(S.getProducts().map((p) => [p.id, p]));
  const items = S.getCart().filter((i) => byId.has(i.id)).map((i) => ({ ...byId.get(i.id), qty: i.qty }));
  U.renderCart(items, {
    change: (id, d) => { S.changeQty(id, d); refreshCart(); },
    remove: (id) => { S.removeFromCart(id); refreshCart(); },
  });
}

async function enterApp() {
  U.hideBanner();
  $('#user-name').textContent = S.currentUser().name;
  U.showView('app');
  if (!S.hasProducts()) await seedProducts();
  refresh();
}

/* ---------- toolbar + misc events ---------- */
let timer;
$('#search').addEventListener('input', (e) => {
  clearTimeout(timer);
  timer = setTimeout(() => { state.query = e.target.value; refresh(); }, 200);
});
$('#category').addEventListener('change', (e) => { state.category = e.target.value; S.setPrefs({ category: state.category, sort: state.sort }); refresh(); });
$('#sort').addEventListener('change', (e) => { state.sort = e.target.value; S.setPrefs({ category: state.category, sort: state.sort }); refresh(); });
$('#add-product').addEventListener('click', () =>
  U.openProductDialog(null, (data) => { S.addProduct(data); refresh(); U.toast('Product added'); }));
$('#cancel-dialog').addEventListener('click', () => $('#product-dialog').close());
$('#reset-catalog').addEventListener('click', async () => {
  if (!confirm('Reload the catalog and discard your changes?')) return;
  await seedProducts(); refresh();
});
$('#banner-close').addEventListener('click', U.hideBanner);
$('#cart-toggle').addEventListener('click', () => {
  const open = $('#cart-panel').hidden;
  $('#cart-panel').hidden = !open;
  $('#cart-toggle').setAttribute('aria-expanded', String(open));
});
$('#clear-cart').addEventListener('click', () => { S.clearCart(); refreshCart(); });

/* ---------- init ---------- */
(async function init() {
  await S.ensureDemoUser();
  $('#sort').value = state.sort;
  if (S.currentUser()) await enterApp(); else { U.showView('auth'); setAuthTab('login'); }
})();
