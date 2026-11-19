const form = document.getElementById('productForm');
const tbody = document.getElementById('productTable');
const errorBox = document.getElementById('error');

let products = [];

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function clearError() {
  errorBox.hidden = true;
}

async function loadProducts() {
  try {
    const response = await fetch('/api/products');
    if (!response.ok) {
      throw new Error('Kunde inte hämta produkter');
    }
    products = await response.json();
    render();
  } catch (err) {
    showError(err.message === 'Kunde inte hämta produkter'
      ? err.message
      : 'Kunde inte nå servern');
  }
}

function render() {
  tbody.replaceChildren(...products.map(createRow));
}

function createRow(product) {
  const tr = document.createElement('tr');

  for (const value of [product.name, product.sku, product.price]) {
    const td = document.createElement('td');
    td.textContent = value;
    tr.append(td);
  }

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'delete-btn';
  deleteBtn.setAttribute('aria-label', `Radera ${product.name}`);
  deleteBtn.addEventListener('click', () => deleteProduct(product.id));

  const tdAction = document.createElement('td');
  tdAction.append(deleteBtn);
  tr.append(tdAction);

  return tr;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault(); 
  clearError();

  const body = {
    name: form.name.value,
    sku: form.sku.value,
    price: form.price.value,
    description: form.description.value,
  };

  try {
    const response = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (response.status !== 201) {
      const data = await response.json().catch(() => ({}));
      showError(data.error || 'Kunde inte lägga till produkten');
      return;
    }

    products.push(await response.json());
    render();
    form.reset(); 
  } catch {
    showError('Kunde inte nå servern');
  }
});

async function deleteProduct(id) {
  clearError();

  try {
    const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });

    if (response.status !== 204) {
      showError('Kunde inte radera produkten');
      return;
    }

    products = products.filter((p) => p.id !== id);
    render();
  } catch {
    showError('Kunde inte nå servern');
  }
}

loadProducts();