// store.js - persistent state: users/session, products (CRUD), cart, prefs
const K = { users: 'cap_users', session: 'cap_session', products: 'cap_products', prefs: 'cap_prefs', cart: 'cap_cart_' };

function read(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ }
}

/* ---------- auth simulation (client-side only, NOT real security) ---------- */
async function hash(text) {
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return btoa(text);
}
const clean = (e) => e.trim().toLowerCase();

export async function ensureDemoUser() {
  const users = read(K.users, []);
  if (!users.some((u) => u.email === 'demo@rab.com')) {
    users.push({ name: 'Demo User', email: 'demo@rab.com', hash: await hash('Demo@123') });
    write(K.users, users);
  }
}
export async function register(name, email, password) {
  const users = read(K.users, []);
  email = clean(email);
  if (users.some((u) => u.email === email)) throw new Error('An account with this email already exists.');
  users.push({ name: name.trim(), email, hash: await hash(password) });
  write(K.users, users);
  write(K.session, { email });
  return currentUser();
}
export async function login(email, password) {
  const user = read(K.users, []).find((u) => u.email === clean(email));
  if (!user || user.hash !== await hash(password)) throw new Error('Wrong email or password.');
  write(K.session, { email: user.email });
  return currentUser();
}
export function logout() { try { localStorage.removeItem(K.session); } catch { /* ignore */ } }
export function currentUser() {
  const s = read(K.session, null);
  return s ? read(K.users, []).find((u) => u.email === s.email) || null : null;
}

/* ---------- products CRUD ---------- */
export const getProducts = () => read(K.products, []);
export const hasProducts = () => getProducts().length > 0;
export const setProducts = (list) => write(K.products, list);
export function addProduct(data) {
  const list = getProducts();
  const id = list.reduce((m, p) => Math.max(m, p.id), 0) + 1;
  list.unshift({ id, ...data });
  setProducts(list);
}
export function updateProduct(id, data) {
  setProducts(getProducts().map((p) => (p.id === id ? { ...p, ...data } : p)));
}
export function deleteProduct(id) {
  setProducts(getProducts().filter((p) => p.id !== id));
  const user = currentUser();
  if (user) saveCart(getCart().filter((i) => i.id !== id));
}

/* ---------- cart (per user) ---------- */
function cartKey() { const u = currentUser(); return K.cart + (u ? u.email : 'guest'); }
export const getCart = () => read(cartKey(), []);
function saveCart(items) { write(cartKey(), items); }
export function addToCart(id) {
  const cart = getCart();
  const item = cart.find((i) => i.id === id);
  if (item) item.qty += 1; else cart.push({ id, qty: 1 });
  saveCart(cart);
}
export function changeQty(id, delta) {
  saveCart(getCart().map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0));
}
export function removeFromCart(id) { saveCart(getCart().filter((i) => i.id !== id)); }
export function clearCart() { saveCart([]); }

/* ---------- UI preferences ---------- */
export const getPrefs = () => read(K.prefs, { category: 'all', sort: 'default' });
export const setPrefs = (p) => write(K.prefs, p);
