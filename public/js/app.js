const form = document.getElementById('productForm');
const tbody = document.getElementById('productTable');
const searchInput = document.getElementById('search');
const errorBox = document.getElementById('error');
const dialog = document.getElementById('detailsDialog');
const categorySelect = document.getElementById('category');

let products = []; 

function showError(msg) { errorBox.textContent = msg; errorBox.hidden = false; }
function clearError()   { errorBox.hidden = true; }

async function loadCategories() {
  const res = await fetch('/api/categories');
  if (!res.ok) throw new Error('Kunde inte hämta kategorier');
  for (const c of await res.json()) {
    categorySelect.append(new Option(c.name, c.id));
  }
}

async function loadProducts() {
  const res = await fetch('/api/products');
  if (!res.ok) throw new Error('Kunde inte hämta produkter');
  products = await res.json();
  render();
}

function render() {
  const q = searchInput.value.trim().toLowerCase();
  const visible = products.filter(p => p.name.toLowerCase().includes(q));
  tbody.replaceChildren(...visible.map(createRow));
}

function createRow(p) {
  const tr = document.createElement('tr');
  for (const text of [p.name, p.sku, p.category, p.price]) {
    const td = document.createElement('td');
    td.textContent = text;           
    tr.append(td);
  }
  const del = document.createElement('button');
  del.textContent = '🗑';
  del.setAttribute('aria-label', `Radera ${p.name}`);
  del.addEventListener('click', e => { e.stopPropagation(); deleteProduct(p.id); });
  const tdDel = document.createElement('td');
  tdDel.append(del);
  tr.append(tdDel);

  tr.addEventListener('click', () => showDetails(p.id));
  return tr;
}

form.addEventListener('submit', async e => {
  e.preventDefault();             
  clearError();
  const body = {
    name: form.name.value, sku: form.sku.value, price: form.price.value,
    description: form.description.value, category_id: Number(categorySelect.value),
  };
  try {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.status !== 201) {
      const data = await res.json().catch(() => ({}));
      return showError(data.error || 'Kunde inte lägga till produkten');
    }
    products.push(await res.json());  
    render();
    form.reset();
  } catch {
    showError('Kunde inte nå servern');
  }
});

async function deleteProduct(id) {
  clearError();
  try {
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.status !== 204) return showError('Kunde inte radera produkten');
    products = products.filter(p => p.id !== id);
    render();
  } catch {
    showError('Kunde inte nå servern');
  }
}

async function showDetails(id) {
  try {
    const res = await fetch(`/api/products/${id}`);
    if (!res.ok) return showError('Kunde inte hämta produkten');
    const p = await res.json();
    document.getElementById('dName').textContent = p.name;
    document.getElementById('dPrice').textContent = `${p.price} SEK`;
    document.getElementById('dSku').textContent = p.sku;
    document.getElementById('dCategory').textContent = p.category;
    document.getElementById('dDescription').textContent = p.description;
    dialog.showModal();
  } catch {
    showError('Kunde inte nå servern');
  }
}

document.getElementById('closeDialog').addEventListener('click', () => dialog.close());
searchInput.addEventListener('input', render);

Promise.all([loadCategories(), loadProducts()]).catch(err => showError(err.message));