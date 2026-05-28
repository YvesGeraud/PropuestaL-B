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

  // Dialog / Modal Elements
  const checkoutModal = document.getElementById('checkout-modal');
  const closeBtn = document.querySelector('.close-modal');
  const paymentForm = document.getElementById('payment-form');

  closeBtn.addEventListener('click', () => checkoutModal.close());

  // Input listeners for real-time Card Preview
  const cardNumberInput = document.getElementById('card-number');
  const cardHolderInput = document.getElementById('card-name');
  const cardExpiryInput = document.getElementById('card-expiry');

  cardNumberInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let matches = value.match(/\d{4,16}/g);
    let match = (matches && matches[0]) || '';
    let parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      e.target.value = parts.join(' ');
    } else {
      e.target.value = value;
    }
    
    document.querySelector('.card-num').textContent = e.target.value || '•••• •••• •••• ••••';
  });

  cardHolderInput.addEventListener('input', (e) => {
    document.querySelector('.card-holder').textContent = e.target.value || 'NOMBRE COMPLETO';
  });

  cardExpiryInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (value.length >= 2) {
      e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
    } else {
      e.target.value = value;
    }
    document.querySelector('.card-exp').textContent = e.target.value || 'MM/AA';
  });

  // Handle Payment Method Selection
  const methodCards = document.querySelectorAll('.payment-method-card');
  methodCards.forEach(card => {
    card.addEventListener('click', () => {
      methodCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      const method = card.dataset.method;
      
      const cardDetails = document.getElementById('card-details-fields');
      const bankDetails = document.getElementById('bank-transfer-fields');

      if (method === 'card') {
        cardDetails.style.display = 'block';
        bankDetails.style.display = 'none';
      } else {
        cardDetails.style.display = 'none';
        bankDetails.style.display = 'block';
      }
    });
  });

  // Handle Order/Quote Submission
  paymentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Simple visual validation & success feedback
    const btn = paymentForm.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Procesando Transacción...';
    btn.disabled = true;

    setTimeout(() => {
      alert('¡Cotización y Pago Recibidos con Éxito!\nUn asesor de L&B Ingeniería se pondrá en contacto contigo para coordinar la entrega.');
      cart = [];
      updateCartUI();
      checkoutModal.close();
      btn.innerHTML = originalText;
      btn.disabled = false;
      paymentForm.reset();
      
      // Reset card preview
      document.querySelector('.card-num').textContent = '•••• •••• •••• ••••';
      document.querySelector('.card-holder').textContent = 'NOMBRE COMPLETO';
      document.querySelector('.card-exp').textContent = 'MM/AA';
    }, 2000);
  });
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
}

// Update Cart Count and Totals
function updateCartUI() {
  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  document.getElementById('cart-count').textContent = totalItems;
  document.getElementById('badge-count').textContent = totalItems;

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
  
  // Update checkout modal totals as well
  document.getElementById('modal-total-amt').textContent = `$${total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
}

// Checkout Modal Trigger
function triggerCheckout() {
  if (cart.length === 0) {
    alert('Por favor agrega al menos un producto a la cotización.');
    return;
  }
  document.getElementById('checkout-modal').showModal();
}
