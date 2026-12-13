// api.js - seed data from FakeStoreAPI, with offline fallback
const URL_PRODUCTS = 'https://fakestoreapi.com/products';

export const FALLBACK_PRODUCTS = [
  { id: 1, title: 'Classic Backpack', price: 49.99, category: 'bags', image: '', description: 'Everyday laptop backpack.' },
  { id: 2, title: 'Wireless Headphones', price: 89.5, category: 'electronics', image: '', description: 'Over-ear Bluetooth headphones.' },
  { id: 3, title: 'Slim Fit T-Shirt', price: 19.99, category: 'clothing', image: '', description: 'Soft cotton tee.' },
  { id: 4, title: 'Portable SSD 1TB', price: 109, category: 'electronics', image: '', description: 'Fast USB-C storage.' },
  { id: 5, title: 'Gold Plated Ring', price: 129.9, category: 'jewelery', image: '', description: 'Elegant everyday ring.' },
  { id: 6, title: 'Rain Jacket', price: 64.0, category: 'clothing', image: '', description: 'Lightweight waterproof jacket.' },
];

export async function fetchProducts(timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(URL_PRODUCTS, { signal: controller.signal });
    if (!res.ok) throw new Error('Server responded with ' + res.status);
    const data = await res.json();
    return data.map((p) => ({
      id: p.id, title: p.title, price: Number(p.price),
      category: p.category, image: p.image, description: p.description,
    }));
  } finally {
    clearTimeout(timer);
  }
}
