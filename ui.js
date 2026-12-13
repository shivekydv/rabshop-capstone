// ui.js - DOM rendering helpers (no innerHTML, so no XSS)
export const $ = (sel) => document.querySelector(sel);
export const money = (n) => '$' + Number(n).toFixed(2);

export function h(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  node.append(...kids);
  return node;
}

export function showView(name) {
  $('#auth-view').hidden = name !== 'auth';
  $('#app-view').hidden = name !== 'app';
}
export function showBanner(msg) { $('#banner-msg').textContent = msg; $('#banner').hidden = false; }
export function hideBanner() { $('#banner').hidden = true; }

let toastTimer;
export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

export function renderCategories(cats, current) {
  const sel = $('#category');
  sel.replaceChildren(h('option', { value: 'all' }, 'All categories'),
    ...cats.map((c) => h('option', { value: c }, c)));
  sel.value = cats.includes(current) ? current : 'all';
  $('#category-list').replaceChildren(...cats.map((c) => h('option', { value: c })));
}

export function renderGrid(list, on) {
  $('#status').textContent = list.length + (list.length === 1 ? ' product' : ' products');
  if (!list.length) {
    $('#grid').replaceChildren(h('li', { class: 'empty' }, 'No products found.'));
    return;
  }
  $('#grid').replaceChildren(...list.map((p) => {
    const media = h('div', { class: 'ph' }, p.title.slice(0, 1).toUpperCase());
    if (p.image) {
      const img = h('img', { src: p.image, alt: p.title, loading: 'lazy' });
      img.addEventListener('error', () => img.replaceWith(media));
      media.hidden = false;
      return card(p, img, on);
    }
    return card(p, media, on);
  }));
}
function card(p, media, on) {
  return h('li', { class: 'card' }, media,
    h('h3', {}, p.title),
    h('p', { class: 'meta' }, p.category),
    h('p', { class: 'price' }, money(p.price)),
    h('div', { class: 'row' },
      h('button', { class: 'btn', type: 'button', onclick: () => on.add(p.id) }, 'Add to cart'),
      h('button', { class: 'btn ghost', type: 'button', 'aria-label': 'Edit ' + p.title, onclick: () => on.edit(p) }, 'Edit'),
      h('button', { class: 'btn danger', type: 'button', 'aria-label': 'Delete ' + p.title, onclick: () => on.del(p) }, 'Delete')));
}

export function renderCart(items, on) {
  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);
  $('#cart-count').textContent = count;
  $('#cart-total').textContent = money(total);
  $('#cart-list').replaceChildren(...(items.length
    ? items.map((i) => h('li', {},
        h('span', {}, i.title),
        h('span', { class: 'qty' },
          h('button', { class: 'btn ghost small', type: 'button', 'aria-label': 'Decrease', onclick: () => on.change(i.id, -1) }, '-'),
          String(i.qty),
          h('button', { class: 'btn ghost small', type: 'button', 'aria-label': 'Increase', onclick: () => on.change(i.id, 1) }, '+'),
          h('button', { class: 'link', type: 'button', onclick: () => on.remove(i.id) }, 'Remove'))))
    : [h('li', { class: 'muted' }, 'Your cart is empty.')]));
}

/* ---------- add / edit dialog ---------- */
export function openProductDialog(product, onSave) {
  const dlg = $('#product-dialog');
  const form = $('#product-form');
  $('#dialog-title').textContent = product ? 'Edit product' : 'Add product';
  form.title.value = product ? product.title : '';
  form.price.value = product ? product.price : '';
  form.category.value = product ? product.category : '';
  form.image.value = product ? product.image : '';
  form.description.value = product ? product.description : '';
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    onSave({
      title: form.title.value.trim(), price: Number(form.price.value),
      category: form.category.value.trim().toLowerCase(),
      image: form.image.value.trim(), description: form.description.value.trim(),
    });
    dlg.close();
  };
  dlg.showModal();
}
