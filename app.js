// Products Database
const PRODUCTS = [
  {
    id: 'prod-concreto',
    name: 'Concreto Premezclado',
    category: 'agregados',
    desc: 'Concreto de alta resistencia F\'c 250 Kg/Cm² ideal para losas, columnas y cimentaciones estructurales.',
    price: 1850,
    unit: 'm³',
    image: 'producto_concreto.png'
  },
  {
    id: 'prod-acero',
    name: 'Varilla de Acero 3/8"',
    category: 'estructura',
    desc: 'Varilla corrugada de acero grado 42 para refuerzo de concreto estructural. Alta ductilidad.',
    price: 165,
    unit: 'pieza',
    image: 'producto_acero.png'
  },
  {
    id: 'prod-ladrillo',
    name: 'Ladrillo Rojo Recocido',
    category: 'acabados',
    desc: 'Ladrillo de arcilla horneado de alta durabilidad para muros de carga y divisiones residenciales.',
    price: 7.5,
    unit: 'millar',
    priceVal: 7500, // Adjust price context to millar
    image: 'producto_ladrillos.png'
  },
  {
    id: 'prod-madera',
    name: 'Madera de Cimbra (Pino)',
    category: 'estructura',
    desc: 'Tablones de madera de pino tratados de 1" de espesor para armado de cimbras y moldes de concreto.',
    price: 320,
    unit: 'pieza',
    image: 'producto_madera.png'
  }
];

// Cart State
let cart = [];

// Initialize DOM elements
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  setupFilters();
  setupScrollEffects();
  updateCartUI();
});

// Render Catalog Products
function renderProducts(categoryFilter = 'all') {
  const grid = document.getElementById('products-grid');
  grid.innerHTML = '';

  const filtered = categoryFilter === 'all' 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === categoryFilter);

  filtered.forEach(p => {
    const displayPrice = p.id === 'prod-ladrillo' ? p.priceVal : p.price;
    const card = document.createElement('div');
    card.className = 'product-card glass';
    card.innerHTML = `
      <div class="product-image">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <span class="product-category">${p.category.toUpperCase()}</span>
      </div>
      <div class="product-details">
        <div>
          <h4>${p.name}</h4>
          <p class="product-desc">${p.desc}</p>
        </div>
        <div class="product-footer">
          <div class="product-price">
            $${displayPrice.toLocaleString('es-MX')} <span>/ ${p.unit}</span>
          </div>
          <button class="add-to-quote" onclick="addToCart('${p.id}')" title="Agregar a la cotización">
            <i class="fas fa-plus"></i>
          </button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Setup Category Filter Buttons
function setupFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProducts(btn.dataset.filter);
    });
  });
}

// Scroll effects
function setupScrollEffects() {
  const header = document.querySelector('header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

// Add Item to Quoter
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  updateCartUI();

  // Visual highlight indicator
  const badge = document.querySelector('.cart-badge');
  badge.classList.remove('pulse-animation');
  void badge.offsetWidth; // trigger reflow
  badge.classList.add('pulse-animation');

  showQuoteToast();
}

// Floating "go to quote" prompt (reappears each time a product is added)
function showQuoteToast() {
  document.getElementById('quote-toast').classList.add('show');
}

function hideQuoteToast() {
  document.getElementById('quote-toast').classList.remove('show');
}

// Hide the prompt automatically once the user reaches the quoter section
document.addEventListener('DOMContentLoaded', () => {
  const quoter = document.getElementById('cotizador');
  new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) hideQuoteToast();
  }, { threshold: 0.2 }).observe(quoter);
});

// Update Cart Count and Totals
function updateCartUI() {
  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  document.getElementById('cart-count').textContent = totalItems;
  document.getElementById('toast-count').textContent = totalItems;
  if (totalItems === 0) document.getElementById('quote-toast').classList.remove('show');

  const quotePanel = document.getElementById('quote-items-panel');
  
  if (cart.length === 0) {
    quotePanel.innerHTML = `
      <div class="quote-title">
        <h3>Tu Panel de Cotización</h3>
      </div>
      <div class="empty-quote-msg">
        <i class="fas fa-calculator fa-3x" style="color: var(--primary); margin-bottom: 1rem;"></i>
        <p>No tienes productos agregados a la cotización.</p>
        <p style="font-size: 0.85rem; margin-top: 0.5rem;">Haz clic en el botón "+" de los productos del catálogo.</p>
      </div>
    `;
    updateSummary(0);
    return;
  }

  quotePanel.innerHTML = `
    <div class="quote-title">
      <h3>Tu Panel de Cotización</h3>
      <span style="font-size: 0.9rem; color: var(--text-muted);">${totalItems} producto(s)</span>
    </div>
  `;

  let subtotal = 0;

  cart.forEach(item => {
    const itemPrice = item.id === 'prod-ladrillo' ? item.priceVal : item.price;
    const itemTotal = itemPrice * item.qty;
    subtotal += itemTotal;

    const row = document.createElement('div');
    row.className = 'quote-item-row';
    row.innerHTML = `
      <img src="${item.image}" alt="${item.name}">
      <div class="quote-item-info">
        <h5>${item.name}</h5>
        <span>Medida: 1 ${item.unit}</span>
      </div>
      <div class="quantity-control">
        <button class="qty-btn" onclick="adjustQty('${item.id}', -1)">-</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" onclick="adjustQty('${item.id}', 1)">+</button>
      </div>
      <div class="quote-item-total">$${itemTotal.toLocaleString('es-MX')}</div>
      <button class="remove-item" onclick="removeFromCart('${item.id}')"><i class="fas fa-trash-alt"></i></button>
    `;
    quotePanel.appendChild(row);
  });

  updateSummary(subtotal);
}

// Adjust Item Quantities
function adjustQty(productId, amount) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  item.qty += amount;
  if (item.qty <= 0) {
    removeFromCart(productId);
  } else {
    updateCartUI();
  }
}

// Remove Item from Quoter
function removeFromCart(productId) {
  cart = cart.filter(i => i.id !== productId);
  updateCartUI();
}

// Update Quoting summary board
function updateSummary(subtotal) {
  const tax = subtotal * 0.16; // IVA
  const total = subtotal + tax;

  document.getElementById('summary-subtotal').textContent = `$${subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
  document.getElementById('summary-iva').textContent = `$${tax.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
  document.getElementById('summary-total').textContent = `$${total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
}

// Send quote request by email
function sendQuoteRequest() {
  if (cart.length === 0) {
    alert('Por favor agrega al menos un producto a la cotización.');
    return;
  }

  let subtotal = 0;
  const lines = cart.map(item => {
    const itemPrice = item.id === 'prod-ladrillo' ? item.priceVal : item.price;
    const itemTotal = itemPrice * item.qty;
    subtotal += itemTotal;
    return `- ${item.name}: ${item.qty} ${item.unit} ($${itemTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })})`;
  });
  const tax = subtotal * 0.16;
  const fmt = n => `$${n.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;

  const body = [
    'Hola, me gustaría solicitar una cotización formal de los siguientes materiales:',
    '',
    ...lines,
    '',
    `Subtotal: ${fmt(subtotal)}`,
    `IVA (16%): ${fmt(tax)}`,
    `Total estimado: ${fmt(subtotal + tax)}`,
    '',
    'Nombre:',
    'Teléfono:',
    'Ubicación de la obra:'
  ].join('\n');

  const subject = 'Solicitud de cotización - Froject Constructora';
  window.location.href = `mailto:frojectconstruccion@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}


// ===== PDF Quote with client data =====
function openPdfForm() {
  if (cart.length === 0) {
    alert('Por favor agrega al menos un producto a la cotización.');
    return;
  }
  document.getElementById('pdf-modal').showModal();
}

function closePdfForm() {
  document.getElementById('pdf-modal').close();
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function buildPrintQuote(client) {
  const fmt = n => `$${n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const folio = `COT-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  const dateStr = now.toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' });

  let subtotal = 0;
  const rows = cart.map(item => {
    const unitPrice = item.id === 'prod-ladrillo' ? item.priceVal : item.price;
    const total = unitPrice * item.qty;
    subtotal += total;
    return `
      <tr>
        <td>${escapeHTML(item.name)}</td>
        <td class="num">${item.qty}</td>
        <td>${escapeHTML(item.unit)}</td>
        <td class="num">${fmt(unitPrice)}</td>
        <td class="num">${fmt(total)}</td>
      </tr>`;
  }).join('');
  const tax = subtotal * 0.16;

  document.getElementById('print-quote').innerHTML = `
    <div class="pq-header">
      <div class="pq-company">
        <h1>Froject Constructora</h1>
        <p>Ing. Froylan Lozada García · Gerente de Operaciones</p>
        <p>Priv. Esmeralda 56, Col. San Miguel Contla, Santa Cruz, Tlaxcala, CP. 90640</p>
        <p>Cel. 775 182 6461 · frojectconstruccion@gmail.com</p>
      </div>
      <div class="pq-meta">
        <h2>COTIZACIÓN</h2>
        <p><strong>Folio:</strong> ${folio}</p>
        <p><strong>Fecha:</strong> ${dateStr}</p>
      </div>
    </div>

    <div class="pq-section-title">Datos del Cliente</div>
    <div class="pq-client">
      <p class="pq-full"><strong>Nombre:</strong> ${escapeHTML(client.name)}</p>
      <p class="pq-full"><strong>Dirección:</strong> ${escapeHTML(client.address)}</p>
      <p><strong>Celular:</strong> ${escapeHTML(client.phone)}</p>
      <p><strong>Correo:</strong> ${escapeHTML(client.email)}</p>
    </div>

    <div class="pq-section-title">Materiales Cotizados</div>
    <table class="pq-table">
      <thead>
        <tr>
          <th>Producto</th>
          <th class="num">Cantidad</th>
          <th>Unidad</th>
          <th class="num">Precio Unitario</th>
          <th class="num">Importe</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <table class="pq-totals">
      <tr><td>Subtotal</td><td class="num">${fmt(subtotal)}</td></tr>
      <tr><td>IVA (16%)</td><td class="num">${fmt(tax)}</td></tr>
      <tr><td>Envío a obra</td><td class="num">Gratuito</td></tr>
      <tr class="pq-grand"><td>Total Estimado</td><td class="num">${fmt(subtotal + tax)}</td></tr>
    </table>

    <div class="pq-notes">
      Esta cotización es informativa y los precios están sujetos a cambio sin previo aviso.
      Para confirmar disponibilidad y programar la entrega, comuníquese al 775 182 6461
      o escriba a frojectconstruccion@gmail.com.
    </div>
  `;

  return folio;
}

document.addEventListener('DOMContentLoaded', () => {
  const pdfForm = document.getElementById('pdf-form');
  const originalTitle = document.title;

  pdfForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const client = {
      name: document.getElementById('pdf-name').value.trim(),
      address: document.getElementById('pdf-address').value.trim(),
      phone: document.getElementById('pdf-phone').value.trim(),
      email: document.getElementById('pdf-email').value.trim()
    };

    const folio = buildPrintQuote(client);
    closePdfForm();

    // Suggested PDF file name when saving
    document.title = `Cotizacion ${folio} - ${client.name}`;
    setTimeout(() => window.print(), 100);
  });

  window.addEventListener('afterprint', () => {
    document.title = originalTitle;
  });
});
