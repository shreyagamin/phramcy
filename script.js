/* script.js
   Interactivity:
   - Placeholder product data
   - Render products
   - Search and category filter
   - Add-to-cart (counter)
   - Product details modal
   - Dark/Light theme toggle
   - Hamburger menu
   - Contact form mock submit
*/

/* ======= Placeholder Data ======= */
/* Uses local data only so the site works offline */
const PRODUCTS = [
    { id: 'p1', name: 'Paracetamol 500mg', category: 'Pain Relief', price: 49, pack: '10 tablets', description: 'Effective pain reliever and fever reducer. Use as directed.' },
    { id: 'p2', name: 'Ibuprofen 200mg', category: 'Pain Relief', price: 89, pack: '15 tablets', description: 'NSAID for pain and inflammation. Take with food.' },
    { id: 'p3', name: 'Insulin Pens', category: 'Diabetes Care', price: 1200, pack: '1 pen', description: 'Rapid-acting insulin pen for diabetes management.' },
    { id: 'p4', name: 'Glucose Test Strips', category: 'Diabetes Care', price: 399, pack: '25 strips', description: 'Accurate strips for home glucose monitoring.' },
    { id: 'p5', name: 'Baby Shampoo', category: 'Baby Care', price: 199, pack: '200 ml', description: 'Gentle tear-free baby shampoo.' },
    { id: 'p6', name: 'Baby Diapers', category: 'Baby Care', price: 599, pack: '20 pcs', description: 'Soft and absorbent diapers for babies.' },
    { id: 'p7', name: 'Vitamin D3', category: 'Vitamins', price: 249, pack: '30 capsules', description: 'Supports bone health and immunity.' },
    { id: 'p8', name: 'Multivitamin Tablets', category: 'Vitamins', price: 349, pack: '30 tablets', description: 'Daily multivitamin for overall wellness.' },
    { id: 'p9', name: 'Hand Sanitizer 250ml', category: 'Personal Care', price: 99, pack: '250 ml', description: 'Alcohol-based sanitizer for quick protection.' },
    { id: 'p10', name: 'Moisturizing Cream', category: 'Personal Care', price: 299, pack: '100 g', description: 'Hydrating cream for dry skin.' }
  ];
  
  /* ======= Cached DOM Elements ======= */
  const productsGrid = document.getElementById('products-grid');
  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');
  const cartCountEl = document.getElementById('cart-count');
  const toast = document.getElementById('toast');
  const productModal = document.getElementById('product-modal');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');
  const themeToggle = document.getElementById('theme-toggle');
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  const catButtons = document.querySelectorAll('.cat-card');
  const searchClearBtn = document.getElementById('search-clear');
  const yearEl = document.getElementById('year');
  const contactForm = document.getElementById('contact-form');
  const contactStatus = document.getElementById('contact-status');
  
  /* ======= State ======= */
  let cart = []; // array of product ids (can store quantities later)
  let currentTheme = localStorage.getItem('pharmhub-theme') || 'light';
  if(currentTheme === 'dark') document.documentElement.classList.add('dark');
  
  updateThemeIcon();
  renderProducts(PRODUCTS);
  updateCartCount();
  yearEl.textContent = new Date().getFullYear();
  
  /* ======= Render products ======= */
  function renderProducts(list = []) {
    productsGrid.innerHTML = '';
    if(list.length === 0){
      productsGrid.innerHTML = `<p style="grid-column:1/-1;color:var(--muted)">No products found.</p>`;
      return;
    }
    list.forEach(product => {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-thumb" aria-hidden="true">${initials(product.name)}</div>
        <div class="product-info">
          <h4>${product.name}</h4>
          <p>${product.pack} • <span class="muted">${product.category}</span></p>
          <div class="price">₹ ${product.price.toFixed(0)}</div>
        </div>
        <div class="card-actions">
          <button class="btn-ghost" data-id="${product.id}" data-action="details">Details</button>
          <button class="btn-primary" data-id="${product.id}" data-action="add">Add to Cart</button>
        </div>
      `;
      productsGrid.appendChild(card);
    });
  
    // Attach event listeners for the dynamic buttons
    productsGrid.querySelectorAll('button[data-action]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const action = e.currentTarget.getAttribute('data-action');
        if(action === 'add') addToCart(id);
        if(action === 'details') showDetails(id);
      });
    });
  }
  
  /* Helper to build initials as placeholder "image" */
  function initials(text){
    const parts = text.split(' ');
    if(parts.length === 1) return parts[0].slice(0,2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  
  /* ======= Search & Filters ======= */
  function filterProducts() {
    const q = searchInput.value.trim().toLowerCase();
    const cat = categoryFilter.value;
    let filtered = PRODUCTS.filter(p => {
      const inSearch = p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
      const inCat = cat ? p.category === cat : true;
      return inSearch && inCat;
    });
    renderProducts(filtered);
  }
  
  searchInput.addEventListener('input', () => filterProducts());
  categoryFilter.addEventListener('change', () => filterProducts());
  searchClearBtn.addEventListener('click', () => {
    searchInput.value = '';
    categoryFilter.value = '';
    filterProducts();
  });
  
  /* Category button quick-filter */
  catButtons.forEach(b => {
    b.addEventListener('click', () => {
      const cat = b.dataset.cat;
      categoryFilter.value = cat;
      // show match-only products and scroll to featured
      filterProducts();
      document.getElementById('featured').scrollIntoView({behavior:'smooth', block:'start'});
    });
  });
  
  /* ======= Cart (basic) ======= */
  function addToCart(productId){
    cart.push(productId);
    updateCartCount();
    showToast('Added to cart');
  }
  
  function updateCartCount(){
    cartCountEl.textContent = cart.length;
    // small pop animation
    cartCountEl.animate([{ transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 260 });
  }
  
  /* ======= Modal details ======= */
  function showDetails(id){
    const p = PRODUCTS.find(x => x.id === id);
    if(!p) return;
    productModal.setAttribute('aria-hidden','false');
    modalBody.innerHTML = `
      <div style="flex:1">
        <div class="modal-thumb">${initials(p.name)}</div>
      </div>
      <div style="flex:2">
        <h3>${p.name}</h3>
        <p style="color:var(--muted)">${p.category} • ${p.pack}</p>
        <p style="margin-top:0.8rem">${p.description}</p>
        <p style="font-weight:700;margin-top:0.6rem">Price: ₹ ${p.price}</p>
        <div style="margin-top:0.8rem;display:flex;gap:0.6rem;">
          <button class="btn-primary" id="modal-add" data-id="${p.id}">Add to Cart</button>
          <button class="btn-ghost" id="modal-close-ghost">Close</button>
        </div>
      </div>
    `;
  
    // Attach modal buttons
    document.getElementById('modal-add').addEventListener('click', (e) => {
      addToCart(e.currentTarget.getAttribute('data-id'));
      closeModal();
    });
    document.getElementById('modal-close-ghost').addEventListener('click', closeModal);
    // trap focus lightly (for accessibility)
    modalClose.focus();
  }
  
  function closeModal(){
    productModal.setAttribute('aria-hidden','true');
  }
  
  /* Modal close events */
  modalClose.addEventListener('click', closeModal);
  productModal.addEventListener('click', (e) => {
    if(e.target === productModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape') closeModal();
  });
  
  /* ======= Theme toggle ======= */
  themeToggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    updateThemeIcon();
    localStorage.setItem('pharmhub-theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  });
  
  function updateThemeIcon(){
    const icon = themeToggle.querySelector('i');
    if(document.documentElement.classList.contains('dark')){
      icon.className = 'fas fa-sun';
    } else {
      icon.className = 'fas fa-moon';
    }
  }
  
  /* ======= Hamburger / Mobile nav ======= */
  hamburger.addEventListener('click', () => {
    nav.classList.toggle('open');
    // simple slide down/up
    if(nav.style.display === 'block'){
      nav.style.display = '';
    } else {
      nav.style.display = 'block';
    }
  });
  
  /* Close mobile nav when link clicked */
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    if(window.innerWidth <= 720){ nav.style.display = ''; }
  }));
  
  /* ======= Toast utility ======= */
  let toastTimer = null;
  function showToast(message = '', ms = 1600){
    if(toastTimer) clearTimeout(toastTimer);
    toast.textContent = message;
    toast.style.display = 'block';
    toast.animate([{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 220 });
    toastTimer = setTimeout(() => {
      toast.style.display = 'none';
    }, ms);
  }
  
  /* ======= Contact form (mock) ======= */
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const message = document.getElementById('contact-message').value.trim();
    if(!name || !email || !message){
      contactStatus.textContent = 'Please fill all fields.';
      contactStatus.style.color = 'crimson';
      return;
    }
    // Mock submit - show success message and clear
    contactStatus.textContent = 'Sending...';
    contactStatus.style.color = 'var(--muted)';
    setTimeout(() => {
      contactStatus.textContent = 'Thanks! Your message has been received. We will respond soon.';
      contactStatus.style.color = 'green';
      contactForm.reset();
    }, 800);
  });
  
  /* ======= Accessibility small improvements ======= */
  searchInput.setAttribute('aria-label', 'Search medicines');
  categoryFilter.setAttribute('aria-label', 'Filter by category');
  
  /* ======= Initial filter render to show all products ======= */
  filterProducts();
  // Dark/Light Mode Toggle
const toggleBtn = document.getElementById("theme-toggle");
const body = document.body;

toggleBtn.addEventListener("click", () => {
  body.classList.toggle("dark-mode");

  // Optional: Change icon
  if (body.classList.contains("dark-mode")) {
    toggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
  } else {
    toggleBtn.innerHTML = '<i class="fas fa-moon"></i>';
  }
});
