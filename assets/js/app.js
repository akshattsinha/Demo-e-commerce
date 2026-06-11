/* ==========================================================================
   LUMIÈRE - Global App Script & State Management
   ========================================================================== */

// --- Global State Controller ---
const AppState = {
  cart: [],
  wishlist: [],
  user: null,
  recentlyViewed: [],
  orders: [],

  init() {
    this.loadFromStorage();
    this.bindEvents();
    this.updateBadges();
    this.renderCartDrawer();
  },

  loadFromStorage() {
    this.cart = JSON.parse(localStorage.getItem('lumiere_cart')) || [];
    this.wishlist = JSON.parse(localStorage.getItem('lumiere_wishlist')) || [];
    this.user = JSON.parse(localStorage.getItem('lumiere_user')) || null;
    this.recentlyViewed = JSON.parse(localStorage.getItem('lumiere_recently_viewed')) || [];
    this.orders = JSON.parse(localStorage.getItem('lumiere_orders')) || [
      // Initialize with a mock order if list is empty, to make the dashboard look active
      {
        id: "LM-87429",
        date: "May 24, 2026",
        status: "Delivered",
        total: 21000,
        items: [
          { id: 2, title: "Iris Scented Candle Duo", price: 6500, quantity: 2, color: "Sandalwood Amber", img: "" },
          { id: 9, title: "Aura Ultrasonic Diffuser", price: 8900, quantity: 1, color: "Basalt Stone White", img: "" }
        ]
      }
    ];

    if (!localStorage.getItem('lumiere_orders')) {
      localStorage.setItem('lumiere_orders', JSON.stringify(this.orders));
    }
  },

  saveToStorage(key, value) {
    localStorage.setItem(`lumiere_${key}`, JSON.stringify(value));
    // Dispatch custom event to notify separate page scripts of updates
    window.dispatchEvent(new CustomEvent(`lumiere_${key}_updated`, { detail: value }));
  },

  // --- Cart Actions ---
  addToCart(productId, quantity = 1, color = null, silent = false) {
    const product = ProductDB.getById(productId);
    if (!product) return;

    const selectedColor = color || (product.colors && product.colors[0]) || 'default';
    const colorName = product.colorNames && product.colors ? product.colorNames[product.colors.indexOf(selectedColor)] : 'Standard';
    
    const existingIndex = this.cart.findIndex(
      item => item.id === product.id && item.color === selectedColor
    );

    const price = product.salePrice ? product.salePrice : product.price;

    if (existingIndex > -1) {
      this.cart[existingIndex].quantity += quantity;
    } else {
      this.cart.push({
        id: product.id,
        title: product.title,
        subtitle: product.subtitle,
        price: price,
        quantity: quantity,
        color: selectedColor,
        colorName: colorName,
        img: product.images[0]
      });
    }

    this.saveToStorage('cart', this.cart);
    this.updateBadges();
    this.renderCartDrawer();

    if (!silent) {
      Toast.show("Added to Cart", `${product.title} (${colorName}) added successfully.`, "success");
      // Open cart drawer for instant feedback
      this.openCartDrawer();
    }
  },

  updateCartQty(productId, color, newQty) {
    if (newQty <= 0) {
      this.removeFromCart(productId, color);
      return;
    }

    const index = this.cart.findIndex(item => item.id === productId && item.color === color);
    if (index > -1) {
      this.cart[index].quantity = newQty;
      this.saveToStorage('cart', this.cart);
      this.updateBadges();
      this.renderCartDrawer();
    }
  },

  removeFromCart(productId, color) {
    const item = this.cart.find(item => item.id === productId && item.color === color);
    this.cart = this.cart.filter(item => !(item.id === productId && item.color === color));
    this.saveToStorage('cart', this.cart);
    this.updateBadges();
    this.renderCartDrawer();
    
    if (item) {
      Toast.show("Removed from Cart", `${item.title} has been removed.`, "info");
    }
  },

  clearCart() {
    this.cart = [];
    this.saveToStorage('cart', this.cart);
    this.updateBadges();
    this.renderCartDrawer();
  },

  getCartSubtotal() {
    return this.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  },

  // --- Wishlist Actions ---
  toggleWishlist(productId) {
    const product = ProductDB.getById(productId);
    if (!product) return;

    const exists = this.wishlist.some(item => item.id === product.id);
    if (exists) {
      this.wishlist = this.wishlist.filter(item => item.id !== product.id);
      Toast.show("Removed from Wishlist", `${product.title} removed from favorites.`, "info");
    } else {
      this.wishlist.push({
        id: product.id,
        title: product.title,
        price: product.salePrice ? product.salePrice : product.price,
        img: product.images[0],
        inventory: product.inventory
      });
      Toast.show("Saved to Wishlist", `${product.title} added to favorites.`, "success");
    }

    this.saveToStorage('wishlist', this.wishlist);
    this.updateBadges();
    this.syncWishlistUI();
  },

  isInWishlist(productId) {
    return this.wishlist.some(item => item.id === parseInt(productId));
  },

  // --- Recently Viewed ---
  addToRecentlyViewed(productId) {
    const id = parseInt(productId);
    this.recentlyViewed = this.recentlyViewed.filter(item => item !== id);
    this.recentlyViewed.unshift(id);
    if (this.recentlyViewed.length > 4) {
      this.recentlyViewed.pop();
    }
    this.saveToStorage('recently_viewed', this.recentlyViewed);
  },

  // --- User Account Actions ---
  loginUser(email, name = "Alexander Vance") {
    this.user = {
      name: name,
      email: email,
      phone: "+91 98765 43210",
      joined: "June 2026",
      addresses: [
        {
          id: 1,
          type: "Home",
          isDefault: true,
          name: "Alexander Vance",
          street: "Flat 402, Aura Heights, C-Scheme",
          city: "Jaipur",
          state: "Rajasthan",
          zip: "302001",
          country: "India"
        }
      ]
    };
    this.saveToStorage('user', this.user);
    Toast.show("Welcome Back", `Logged in as ${name}.`, "success");
    
    // Refresh page or dispatch event
    setTimeout(() => window.location.reload(), 1500);
  },

  logoutUser() {
    this.user = null;
    this.saveToStorage('user', null);
    Toast.show("Logged Out", "You have been logged out successfully.", "info");
    setTimeout(() => window.location.href = 'index.html', 1500);
  },

  // --- Placed Orders Actions ---
  addOrder(orderDetails) {
    this.orders.unshift(orderDetails);
    this.saveToStorage('orders', this.orders);
  },

  // --- Badge Updates ---
  updateBadges() {
    const cartCount = this.cart.reduce((acc, item) => acc + item.quantity, 0);
    const wishlistCount = this.wishlist.length;

    document.querySelectorAll('.cart-badge-count').forEach(el => {
      el.textContent = cartCount;
      el.style.display = cartCount > 0 ? 'flex' : 'none';
    });

    document.querySelectorAll('.wishlist-badge-count').forEach(el => {
      el.textContent = wishlistCount;
      el.style.display = wishlistCount > 0 ? 'flex' : 'none';
    });
  },

  // --- UI Synchronizer ---
  syncWishlistUI() {
    document.querySelectorAll('.wishlist-toggle-btn').forEach(btn => {
      const id = btn.getAttribute('data-product-id');
      if (id && this.isInWishlist(id)) {
        btn.classList.add('is-wishlisted');
        btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
      } else if (id) {
        btn.classList.remove('is-wishlisted');
        btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
      }
    });
  },

  // --- Floating Drawer Renderer ---
  renderCartDrawer() {
    const container = document.querySelector('.cart-drawer-items');
    if (!container) return;

    if (this.cart.length === 0) {
      container.innerHTML = `
        <div class="flex-center" style="flex-direction: column; height: 80%; text-align: center; color: var(--color-text-secondary);">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 16px;">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <p style="font-family: var(--font-serif); font-size: 1.15rem; margin-bottom: 8px;">Your cart is empty</p>
          <p style="font-size: 0.8rem;">Fill it with Lumière design objects</p>
        </div>
      `;
      const subtotalEl = document.querySelector('.cart-drawer-subtotal .total-amount');
      if (subtotalEl) subtotalEl.textContent = "₹0";
      return;
    }

    container.innerHTML = this.cart.map(item => `
      <div class="drawer-item" data-id="${item.id}" data-color="${item.color}">
        <img class="drawer-item-img" src="${item.img}" alt="${item.title}">
        <div class="drawer-item-details">
          <h4>${item.title}</h4>
          <div class="price">₹${item.price.toLocaleString('en-IN')}</div>
          <div style="font-size: 0.75rem; color: var(--color-text-muted); margin-top: -6px; margin-bottom: 6px;">Color: ${item.colorName}</div>
          <div class="drawer-item-qty">
            <button class="qty-minus" onclick="AppState.updateCartQty(${item.id}, '${item.color}', ${item.quantity - 1})">-</button>
            <span>${item.quantity}</span>
            <button class="qty-plus" onclick="AppState.updateCartQty(${item.id}, '${item.color}', ${item.quantity + 1})">+</button>
          </div>
        </div>
        <button class="drawer-item-remove" onclick="AppState.removeFromCart(${item.id}, '${item.color}')">Remove</button>
      </div>
    `).join('');

    const subtotalEl = document.querySelector('.cart-drawer-subtotal .total-amount');
    if (subtotalEl) {
      subtotalEl.textContent = `₹${this.getCartSubtotal().toLocaleString('en-IN')}`;
    }
  },

  openCartDrawer() {
    const overlay = document.querySelector('.cart-drawer-overlay');
    const drawer = document.querySelector('.cart-drawer');
    if (overlay && drawer) {
      overlay.classList.add('is-open');
      drawer.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }
  },

  closeCartDrawer() {
    const overlay = document.querySelector('.cart-drawer-overlay');
    const drawer = document.querySelector('.cart-drawer');
    if (overlay && drawer) {
      overlay.classList.remove('is-open');
      drawer.classList.remove('is-open');
      document.body.style.overflow = '';
    }
  },

  // --- Bind Event Listeners ---
  bindEvents() {
    // Cart Drawer Toggle
    document.querySelectorAll('[data-open-drawer="cart"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.openCartDrawer();
      });
    });

    document.querySelectorAll('[data-close-drawer]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.closeCartDrawer();
      });
    });

    const overlay = document.querySelector('.cart-drawer-overlay');
    if (overlay) {
      overlay.addEventListener('click', () => this.closeCartDrawer());
    }

    // Shrinking Header listener fallback
    if (!CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)')) {
      const header = document.querySelector('header.main-header');
      if (header) {
        window.addEventListener('scroll', () => {
          if (window.scrollY > 40) {
            header.classList.add('is-shrunk');
          } else {
            header.classList.remove('is-shrunk');
          }
        });
      }
    }

    // Bind Quick View triggers via delegation
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.quickview-trigger');
      if (trigger) {
        e.preventDefault();
        const id = trigger.getAttribute('data-product-id');
        QuickView.open(id);
      }
    });

    // Wishlist Toggle Buttons
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.wishlist-toggle-btn');
      if (trigger) {
        e.preventDefault();
        const id = trigger.getAttribute('data-product-id');
        this.toggleWishlist(id);
      }
    });

    // Search Dialog Toggles
    document.querySelectorAll('[data-open-modal="search"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        SearchOverlay.open();
      });
    });

    // Auth Dialog Toggles
    document.querySelectorAll('[data-open-modal="auth"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        // Check if user is already logged in, if yes redirect to dashboard
        if (AppState.user) {
          window.location.href = 'dashboard.html';
        } else {
          AuthModal.open();
        }
      });
    });
  }
};

// --- Toast Notifications System ---
const Toast = {
  container: null,

  init() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    document.body.appendChild(this.container);
  },

  show(title, message, type = 'info') {
    if (!this.container) this.init();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconHTML = '';
    if (type === 'success') {
      iconHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14 M22 4L12 14.01l-3-3"></path></svg>`;
    } else if (type === 'danger') {
      iconHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
    } else {
      iconHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
    }

    toast.innerHTML = `
      <div class="toast-icon">${iconHTML}</div>
      <div class="toast-content">
        <h4>${title}</h4>
        <p>${message}</p>
      </div>
      <button class="toast-close">&times;</button>
      <div class="toast-progress">
        <div class="toast-progress-fill"></div>
      </div>
    `;

    this.container.appendChild(toast);
    
    // Trigger transition
    setTimeout(() => toast.classList.add('is-visible'), 50);

    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => this.remove(toast));

    // Auto-remove after 4 seconds
    setTimeout(() => this.remove(toast), 4000);
  },

  remove(toast) {
    toast.classList.remove('is-visible');
    toast.addEventListener('transitionend', () => {
      toast.remove();
    });
  }
};

// --- Quick View Manager ---
const QuickView = {
  dialog: null,

  init() {
    this.dialog = document.createElement('dialog');
    this.dialog.className = 'quickview-dialog';
    // Enable light dismiss (closedby="any")
    this.dialog.setAttribute('closedby', 'any');
    document.body.appendChild(this.dialog);

    // Fallback for browsers without closedby support
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      this.dialog.addEventListener('click', (event) => {
        if (event.target !== this.dialog) return;
        const rect = this.dialog.getBoundingClientRect();
        const isDialogContent = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );
        if (!isDialogContent) this.dialog.close();
      });
    }
  },

  open(productId) {
    if (!this.dialog) this.init();
    const product = ProductDB.getById(productId);
    if (!product) return;

    const priceHTML = product.salePrice 
      ? `<span class="sale">₹${product.salePrice.toLocaleString('en-IN')}</span><span class="old">₹${product.price.toLocaleString('en-IN')}</span>`
      : `<span>₹${product.price.toLocaleString('en-IN')}</span>`;

    const colorPillsHTML = product.colors.map((color, index) => `
      <button class="details-color-btn ${index === 0 ? 'active' : ''}" 
              style="background-color: ${color};" 
              data-color="${color}" 
              title="${product.colorNames[index]}">
      </button>
    `).join('');

    this.dialog.innerHTML = `
      <div class="quickview-wrapper">
        <button class="auth-close-btn" onclick="document.querySelector('.quickview-dialog').close()">&times;</button>
        <div class="quickview-img">
          <img src="${product.images[0]}" alt="${product.title}" id="quickview-main-image">
        </div>
        <div class="quickview-info">
          <span class="product-category">${product.categoryLabel}</span>
          <h2>${product.title}</h2>
          <div class="price-block">${priceHTML}</div>
          <p class="desc">${product.description}</p>
          
          <div class="details-options">
            <div class="details-option-row">
              <div class="details-option-label">Select Color</div>
              <div class="details-color-options">${colorPillsHTML}</div>
            </div>
          </div>

          <div class="quickview-actions">
            <div class="quickview-qty">
              <button id="qv-qty-minus">-</button>
              <span id="qv-qty-value">1</span>
              <button id="qv-qty-plus">+</button>
            </div>
            <button class="btn btn-primary" id="qv-add-btn">Add To Cart</button>
            <a href="product.html?id=${product.id}" class="btn btn-secondary">Full Details</a>
          </div>
        </div>
      </div>
    `;

    // Dynamic bindings inside the quickview dialog
    let selectedQty = 1;
    let selectedColor = product.colors[0];

    const qtyVal = this.dialog.querySelector('#qv-qty-value');
    this.dialog.querySelector('#qv-qty-minus').addEventListener('click', () => {
      if (selectedQty > 1) {
        selectedQty--;
        qtyVal.textContent = selectedQty;
      }
    });

    this.dialog.querySelector('#qv-qty-plus').addEventListener('click', () => {
      selectedQty++;
      qtyVal.textContent = selectedQty;
    });

    // Color buttons toggle
    const colorBtns = this.dialog.querySelectorAll('.details-color-btn');
    colorBtns.forEach((btn, index) => {
      btn.addEventListener('click', () => {
        colorBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedColor = btn.getAttribute('data-color');
        
        // Swap quickview image corresponding to color if exists
        const imgIndex = index < product.images.length ? index : 0;
        this.dialog.querySelector('#quickview-main-image').src = product.images[imgIndex];
      });
    });

    // Add to Cart binder
    this.dialog.querySelector('#qv-add-btn').addEventListener('click', () => {
      AppState.addToCart(product.id, selectedQty, selectedColor);
      this.dialog.close();
    });

    this.dialog.showModal();
  }
};

// --- Search Overlay Panel ---
const SearchOverlay = {
  el: null,

  init() {
    this.el = document.createElement('div');
    this.el.className = 'search-modal';
    this.el.innerHTML = `
      <div class="search-modal-header">
        <button class="icon-btn" id="close-search" style="font-size: 1.5rem;">&times;</button>
      </div>
      <div class="search-modal-body">
        <div class="search-input-wrapper">
          <input type="text" placeholder="Search for items, wellness, lighting..." id="search-query-field" autofocus autocomplete="off">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        
        <div class="search-suggestions" id="search-suggestions-block">
          <div class="search-suggestions-title">Popular Collections</div>
          <div class="search-keywords-list">
            <span class="search-keyword-pill" data-keyword="lighting">Lighting</span>
            <span class="search-keyword-pill" data-keyword="wellness">Wellness</span>
            <span class="search-keyword-pill" data-keyword="decor">Decor</span>
            <span class="search-keyword-pill" data-keyword="tech">Personal Tech</span>
            <span class="search-keyword-pill" data-keyword="furniture">Furniture</span>
          </div>
        </div>

        <div class="search-results-wrapper" style="display: none;">
          <div class="search-suggestions-title" id="results-count-title">0 Products Found</div>
          <div class="search-results-grid" id="search-results-output"></div>
        </div>
      </div>
    `;
    document.body.appendChild(this.el);

    // Bindings
    this.el.querySelector('#close-search').addEventListener('click', () => this.close());
    
    const input = this.el.querySelector('#search-query-field');
    input.addEventListener('input', (e) => this.performSearch(e.target.value));

    // Pill click triggers search
    this.el.querySelectorAll('.search-keyword-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const word = pill.getAttribute('data-keyword');
        input.value = word;
        this.performSearch(word);
      });
    });

    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.close();
    });
  },

  open() {
    if (!this.el) this.init();
    this.el.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => this.el.querySelector('#search-query-field').focus(), 100);
  },

  close() {
    if (this.el) {
      this.el.classList.remove('is-open');
      document.body.style.overflow = '';
      this.el.querySelector('#search-query-field').value = '';
      this.el.querySelector('.search-results-wrapper').style.display = 'none';
      this.el.querySelector('#search-suggestions-block').style.display = 'block';
    }
  },

  performSearch(query) {
    const suggestionsBlock = this.el.querySelector('#search-suggestions-block');
    const resultsWrapper = this.el.querySelector('.search-results-wrapper');
    const resultsCount = this.el.querySelector('#results-count-title');
    const resultsGrid = this.el.querySelector('#search-results-output');

    if (!query.trim()) {
      suggestionsBlock.style.display = 'block';
      resultsWrapper.style.display = 'none';
      return;
    }

    suggestionsBlock.style.display = 'none';
    resultsWrapper.style.display = 'block';

    const matches = ProductDB.search(query);
    resultsCount.textContent = `${matches.length} Product${matches.length === 1 ? '' : 's'} Found`;

    if (matches.length === 0) {
      resultsGrid.innerHTML = `
        <div style="grid-column: span 3; text-align: center; color: var(--color-text-secondary); padding: 40px 0;">
          No items match "${query}". Please check your spelling.
        </div>
      `;
      return;
    }

    resultsGrid.innerHTML = matches.map(prod => `
      <div class="product-card" style="font-size: 0.8rem;">
        <a href="product.html?id=${prod.id}">
          <div class="product-img-wrapper" style="margin-bottom: 8px;">
            <img src="${prod.images[0]}" alt="${prod.title}">
          </div>
          <div class="product-title" style="font-size: 0.85rem; margin-bottom: 4px;">${prod.title}</div>
          <div class="product-price">
            ${prod.salePrice 
              ? `<span class="sale">₹${prod.salePrice.toLocaleString('en-IN')}</span>`
              : `<span>₹${prod.price.toLocaleString('en-IN')}</span>`}
          </div>
        </a>
      </div>
    `).join('');
  }
};

// --- Authentication Modal Manager ---
const AuthModal = {
  dialog: null,

  init() {
    this.dialog = document.createElement('dialog');
    this.dialog.className = 'auth-dialog';
    this.dialog.setAttribute('closedby', 'any');
    document.body.appendChild(this.dialog);

    // Fallback for browsers without closedby support
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      this.dialog.addEventListener('click', (event) => {
        if (event.target !== this.dialog) return;
        const rect = this.dialog.getBoundingClientRect();
        const isDialogContent = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );
        if (!isDialogContent) this.dialog.close();
      });
    }

    this.dialog.innerHTML = `
      <button class="auth-close-btn" onclick="document.querySelector('.auth-dialog').close()">&times;</button>
      <div class="auth-tabs">
        <div class="auth-tab-btn active" data-tab="login">Sign In</div>
        <div class="auth-tab-btn" data-tab="signup">Create Account</div>
      </div>
      <div class="auth-panels">
        <!-- Login Panel -->
        <div class="auth-panel active" id="auth-panel-login">
          <form id="login-form">
            <div class="auth-form-group">
              <label for="login-email">Email Address</label>
              <input type="email" id="login-email" class="auth-form-input" required placeholder="alexander@vance.com">
            </div>
            <div class="auth-form-group">
              <label for="login-password">Password</label>
              <input type="password" id="login-password" class="auth-form-input" required placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;">
              <a href="#" class="auth-forgot-link">Forgot Password?</a>
            </div>
            <button type="submit" class="btn btn-primary">Sign In</button>
          </form>
        </div>

        <!-- Signup Panel -->
        <div class="auth-panel" id="auth-panel-signup">
          <form id="signup-form">
            <div class="auth-form-group">
              <label for="signup-name">Full Name</label>
              <input type="text" id="signup-name" class="auth-form-input" required placeholder="Alexander Vance">
            </div>
            <div class="auth-form-group">
              <label for="signup-email">Email Address</label>
              <input type="email" id="signup-email" class="auth-form-input" required placeholder="alexander@vance.com">
            </div>
            <div class="auth-form-group">
              <label for="signup-password">Password</label>
              <input type="password" id="signup-password" class="auth-form-input" required placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;">
            </div>
            <button type="submit" class="btn btn-primary">Create Account</button>
          </form>
        </div>
      </div>
    `;

    // Tabs logic
    const tabs = this.dialog.querySelectorAll('.auth-tab-btn');
    const panels = this.dialog.querySelectorAll('.auth-panel');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        
        tab.classList.add('active');
        const target = tab.getAttribute('data-tab');
        this.dialog.querySelector(`#auth-panel-${target}`).classList.add('active');
      });
    });

    // Submissions simulation
    this.dialog.querySelector('#login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = this.dialog.querySelector('#login-email').value;
      AppState.loginUser(email);
      this.dialog.close();
    });

    this.dialog.querySelector('#signup-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = this.dialog.querySelector('#signup-email').value;
      const name = this.dialog.querySelector('#signup-name').value;
      AppState.loginUser(email, name);
      this.dialog.close();
    });
  },

  open() {
    if (!this.dialog) this.init();
    this.dialog.showModal();
  }
};

// Initialize App State
document.addEventListener('DOMContentLoaded', () => {
  AppState.init();
});
