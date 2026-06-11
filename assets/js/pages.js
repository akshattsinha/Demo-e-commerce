/* ==========================================================================
   LUMIÈRE - Page-Specific Scripts & Page Routing Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Identify the active page by checking container elements
  if (document.getElementById('home-hero-slider')) {
    initHomePage();
  }
  if (document.getElementById('shop-product-grid')) {
    initShopPage();
  }
  if (document.getElementById('product-detail-view')) {
    initProductDetailPage();
  }
  if (document.getElementById('cart-page-view')) {
    initCartPage();
  }
  if (document.getElementById('checkout-page-view')) {
    initCheckoutPage();
  }
  if (document.getElementById('wishlist-page-view')) {
    initWishlistPage();
  }
  if (document.getElementById('dashboard-page-view')) {
    initDashboardPage();
  }
  if (document.getElementById('contact-page-view')) {
    initContactPage();
  }
});

/* ==========================================================================
   1. HOMEPAGE LOGIC
   ========================================================================== */
function initHomePage() {
  // --- Hero Slider ---
  const slides = document.querySelectorAll('.hero-slide');
  let currentSlide = 0;
  
  if (slides.length > 0) {
    const nextSlide = () => {
      slides[currentSlide].classList.remove('active');
      currentSlide = (currentSlide + 1) % slides.length;
      slides[currentSlide].classList.add('active');
    };
    // Auto-slide every 5 seconds
    setInterval(nextSlide, 5000);
  }

  // --- Populating Products Lists ---
  const products = ProductDB.getAll();
  const featuredGrid = document.getElementById('featured-products-grid');
  const bestsellerGrid = document.getElementById('bestseller-products-grid');

  if (featuredGrid) {
    // Render first 4 products
    const featuredItems = products.slice(0, 4);
    featuredGrid.innerHTML = featuredItems.map(p => renderProductCard(p)).join('');
  }

  if (bestsellerGrid) {
    // Render products with high ratings (>= 4.8)
    const bestsellerItems = products.filter(p => p.rating >= 4.8).slice(0, 4);
    bestsellerGrid.innerHTML = bestsellerItems.map(p => renderProductCard(p)).join('');
  }

  // Sync wishlist badges on home cards
  AppState.syncWishlistUI();

  // --- Testimonials Slider ---
  const testimonials = document.querySelectorAll('.testimonial-slide');
  const dots = document.querySelectorAll('.testimonial-dot');
  let activeTestimonial = 0;

  if (testimonials.length > 0) {
    const showTestimonial = (index) => {
      testimonials.forEach(t => t.classList.remove('active'));
      dots.forEach(d => d.classList.remove('active'));

      testimonials[index].classList.add('active');
      dots[index].classList.add('active');
      activeTestimonial = index;
    };

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => showTestimonial(index));
    });

    setInterval(() => {
      const nextIndex = (activeTestimonial + 1) % testimonials.length;
      showTestimonial(nextIndex);
    }, 6000);
  }

  // --- Newsletter Form Submission ---
  const newsletterForm = document.getElementById('home-newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterForm.querySelector('input').value;
      Toast.show("Subscription Success", `Thank you for subscribing with ${email}.`, "success");
      newsletterForm.reset();
    });
  }
}

/* ==========================================================================
   2. SHOP PAGE LOGIC
   ========================================================================== */
function initShopPage() {
  const grid = document.getElementById('shop-product-grid');
  const urlParams = new URLSearchParams(window.location.search);
  
  // Filter variables
  let currentCategory = urlParams.get('category') || 'all';
  let searchQuery = urlParams.get('q') || '';
  let maxPrice = 90000;
  let currentSort = 'featured';
  let currentPage = 1;
  const itemsPerPage = 6;

  // Set initial input states based on URL query
  const searchInput = document.getElementById('shop-search-input');
  if (searchInput && searchQuery) {
    searchInput.value = searchQuery;
  }

  // Render filter categories counter
  const categoriesList = document.getElementById('shop-categories-list');
  if (categoriesList) {
    const categories = ProductDB.getCategories();
    categoriesList.innerHTML = categories.map(cat => `
      <li class="${cat.id === currentCategory ? 'active' : ''}" data-cat-id="${cat.id}">
        <a href="#">
          ${cat.name} <span class="count">${cat.count}</span>
        </a>
      </li>
    `).join('');

    // Click binders
    categoriesList.querySelectorAll('li').forEach(li => {
      li.addEventListener('click', (e) => {
        e.preventDefault();
        categoriesList.querySelectorAll('li').forEach(item => item.classList.remove('active'));
        li.classList.add('active');
        currentCategory = li.getAttribute('data-cat-id');
        currentPage = 1;
        applyFilters();
      });
    });
  }

  // Price range slider binder
  const priceSlider = document.getElementById('price-range-slider');
  const priceVal = document.getElementById('price-val-display');
  if (priceSlider && priceVal) {
    priceSlider.addEventListener('input', (e) => {
      maxPrice = parseInt(e.target.value);
      priceVal.textContent = `₹${maxPrice.toLocaleString('en-IN')}`;
      currentPage = 1;
      applyFilters();
    });
  }

  // Sort Selector binder
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      currentPage = 1;
      applyFilters();
    });
  }

  // Live search input binder
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      currentPage = 1;
      applyFilters();
    });
  }

  // Desktop side panel and Mobile drawer control
  const filterDrawerBtn = document.getElementById('mobile-filter-trigger');
  const sidebar = document.querySelector('.shop-sidebar');
  if (filterDrawerBtn && sidebar) {
    filterDrawerBtn.addEventListener('click', () => {
      sidebar.classList.toggle('is-open');
    });

    // Close sidebar overlay-like action if clicked outside
    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('is-open') && 
          !sidebar.contains(e.target) && 
          e.target !== filterDrawerBtn && 
          !filterDrawerBtn.contains(e.target)) {
        sidebar.classList.remove('is-open');
      }
    });
  }

  // Master Filter & Render Function
  function applyFilters() {
    grid.innerHTML = `
      <div class="skeleton-image skeleton" style="grid-column: span 3; height: 350px;"></div>
    `;

    setTimeout(() => {
      let filtered = ProductDB.getByCategory(currentCategory);

      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(p => 
          p.title.toLowerCase().includes(query) || 
          p.subtitle.toLowerCase().includes(query)
        );
      }

      // Price filter
      filtered = filtered.filter(p => {
        const activePrice = p.salePrice ? p.salePrice : p.price;
        return activePrice <= maxPrice;
      });

      // Sorting logic
      if (currentSort === 'price-low') {
        filtered.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
      } else if (currentSort === 'price-high') {
        filtered.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
      } else if (currentSort === 'rating') {
        filtered.sort((a, b) => b.rating - a.rating);
      } else if (currentSort === 'alphabetical') {
        filtered.sort((a, b) => a.title.localeCompare(b.title));
      }

      // Results count text
      const countDisplay = document.getElementById('results-count-display');
      if (countDisplay) {
        countDisplay.textContent = `Showing ${filtered.length} products`;
      }

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div style="grid-column: span 3; text-align: center; color: var(--color-text-secondary); padding: 80px 0;">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 16px;">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <h3 style="margin-bottom: 8px;">No Products Found</h3>
            <p>Try adjustments in search queries, categories, or price caps.</p>
          </div>
        `;
        renderPagination(0);
        return;
      }

      // Pagination slice
      const totalPages = Math.ceil(filtered.length / itemsPerPage);
      const startIndex = (currentPage - 1) * itemsPerPage;
      const paginatedItems = filtered.slice(startIndex, startIndex + itemsPerPage);

      grid.innerHTML = paginatedItems.map(p => renderProductCard(p)).join('');
      AppState.syncWishlistUI();
      renderPagination(totalPages);
    }, 300);
  }

  function renderPagination(totalPages) {
    const pagWrapper = document.getElementById('shop-pagination');
    if (!pagWrapper) return;

    if (totalPages <= 1) {
      pagWrapper.innerHTML = '';
      return;
    }

    let itemsHTML = '';
    
    // Previous Button
    itemsHTML += `
      <button class="pagination-item ${currentPage === 1 ? 'disabled' : ''}" id="pag-prev">
        &laquo;
      </button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      itemsHTML += `
        <button class="pagination-item ${currentPage === i ? 'active' : ''}" data-page="${i}">
          ${i}
        </button>
      `;
    }

    // Next Button
    itemsHTML += `
      <button class="pagination-item ${currentPage === totalPages ? 'disabled' : ''}" id="pag-next">
        &raquo;
      </button>
    `;

    pagWrapper.innerHTML = itemsHTML;

    // Listeners binding
    pagWrapper.querySelectorAll('[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentPage = parseInt(btn.getAttribute('data-page'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        applyFilters();
      });
    });

    const prev = pagWrapper.querySelector('#pag-prev');
    if (prev) {
      prev.addEventListener('click', () => {
        if (currentPage > 1) {
          currentPage--;
          window.scrollTo({ top: 0, behavior: 'smooth' });
          applyFilters();
        }
      });
    }

    const next = pagWrapper.querySelector('#pag-next');
    if (next) {
      next.addEventListener('click', () => {
        if (currentPage < totalPages) {
          currentPage++;
          window.scrollTo({ top: 0, behavior: 'smooth' });
          applyFilters();
        }
      });
    }
  }

  // Initial Run
  applyFilters();
}

/* ==========================================================================
   3. PRODUCT DETAIL PAGE LOGIC
   ========================================================================== */
function initProductDetailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  const product = ProductDB.getById(productId);
  if (!product) {
    // Redirect if no product found
    window.location.href = 'shop.html';
    return;
  }

  // Store in Recently Viewed
  AppState.addToRecentlyViewed(product.id);

  // --- Populate Gallery ---
  const mainGallery = document.getElementById('details-main-img');
  const thumbsGallery = document.getElementById('details-thumbs-row');
  
  if (mainGallery) {
    mainGallery.innerHTML = `<img src="${product.images[0]}" alt="${product.title}" id="detail-active-photo">`;
    setupZoomEffect();
  }

  if (thumbsGallery) {
    thumbsGallery.innerHTML = product.images.map((img, index) => `
      <div class="details-gallery-thumb ${index === 0 ? 'active' : ''}" data-index="${index}">
        <img src="${img}" alt="Thumbnail ${index}">
      </div>
    `).join('');

    thumbsGallery.querySelectorAll('.details-gallery-thumb').forEach(thumb => {
      thumb.addEventListener('click', () => {
        thumbsGallery.querySelectorAll('.details-gallery-thumb').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        const index = parseInt(thumb.getAttribute('data-index'));
        document.getElementById('detail-active-photo').src = product.images[index];
      });
    });
  }

  // --- Populate Meta Info ---
  document.getElementById('details-title').textContent = product.title;
  document.getElementById('details-category').textContent = product.categoryLabel;
  document.getElementById('details-desc').textContent = product.description;

  const starsBlock = document.getElementById('details-stars-block');
  if (starsBlock) {
    starsBlock.innerHTML = renderStars(product.rating);
  }
  
  const ratingText = document.getElementById('details-rating-val');
  if (ratingText) {
    ratingText.textContent = `${product.rating} / 5 (${product.reviewsCount} reviews)`;
  }

  const priceBox = document.getElementById('details-price-box');
  if (priceBox) {
    if (product.salePrice) {
      priceBox.innerHTML = `
        <span class="sale">₹${product.salePrice.toLocaleString('en-IN')}</span>
        <span class="old">₹${product.price.toLocaleString('en-IN')}</span>
        <span style="font-size: 0.85rem; font-weight: 600; color: var(--color-success); border: 1px solid var(--color-success); padding: 2px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 1px; margin-left: 8px;">Sale</span>
      `;
    } else {
      priceBox.innerHTML = `<span>₹${product.price.toLocaleString('en-IN')}</span>`;
    }
  }

  const stockBadge = document.getElementById('details-stock-badge');
  if (stockBadge) {
    stockBadge.textContent = product.inventory;
    if (product.inventory === 'In Stock') {
      stockBadge.style.color = 'var(--color-success)';
    } else if (product.inventory === 'Low Stock') {
      stockBadge.style.color = 'var(--color-warning)';
    } else {
      stockBadge.style.color = 'var(--color-danger)';
    }
  }

  // --- Colors Selection Options ---
  const colorsRow = document.getElementById('details-colors-row');
  let selectedColor = product.colors[0];

  if (colorsRow) {
    colorsRow.innerHTML = product.colors.map((col, index) => `
      <button class="details-color-btn ${index === 0 ? 'active' : ''}" style="background-color: ${col};" data-color="${col}" title="${product.colorNames[index]}"></button>
    `).join('');

    colorsRow.querySelectorAll('.details-color-btn').forEach((btn, index) => {
      btn.addEventListener('click', () => {
        colorsRow.querySelectorAll('.details-color-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedColor = btn.getAttribute('data-color');
        
        // Swap main picture if color thumbnail is within bounds
        const imgIndex = index < product.images.length ? index : 0;
        document.getElementById('detail-active-photo').src = product.images[imgIndex];
        
        // Update active thumbnail border
        if (thumbsGallery) {
          thumbsGallery.querySelectorAll('.details-gallery-thumb').forEach(t => t.classList.remove('active'));
          const targetThumb = thumbsGallery.querySelector(`[data-index="${imgIndex}"]`);
          if (targetThumb) targetThumb.classList.add('active');
        }
      });
    });
  }

  // --- Quantity Selector Actions ---
  let selectedQty = 1;
  const qtyVal = document.getElementById('details-qty-val');
  const qtyMinus = document.getElementById('details-qty-minus');
  const qtyPlus = document.getElementById('details-qty-plus');

  if (qtyMinus && qtyPlus && qtyVal) {
    qtyMinus.addEventListener('click', () => {
      if (selectedQty > 1) {
        selectedQty--;
        qtyVal.textContent = selectedQty;
      }
    });
    qtyPlus.addEventListener('click', () => {
      selectedQty++;
      qtyVal.textContent = selectedQty;
    });
  }

  // --- Wishlist Toggle Binder ---
  const wishlistBtn = document.getElementById('details-wishlist-toggle');
  if (wishlistBtn) {
    wishlistBtn.setAttribute('data-product-id', product.id);
    
    // Sync initially
    if (AppState.isInWishlist(product.id)) {
      wishlistBtn.classList.add('is-wishlisted');
      wishlistBtn.querySelector('svg').style.fill = 'currentColor';
    }

    wishlistBtn.addEventListener('click', () => {
      AppState.toggleWishlist(product.id);
      if (AppState.isInWishlist(product.id)) {
        wishlistBtn.classList.add('is-wishlisted');
      } else {
        wishlistBtn.classList.remove('is-wishlisted');
      }
    });
  }

  // --- Add To Cart Binder ---
  const cartBtn = document.getElementById('details-add-cart-btn');
  if (cartBtn) {
    cartBtn.addEventListener('click', () => {
      AppState.addToCart(product.id, selectedQty, selectedColor);
    });
  }

  const buyBtn = document.getElementById('details-buy-btn');
  if (buyBtn) {
    buyBtn.addEventListener('click', () => {
      AppState.addToCart(product.id, selectedQty, selectedColor, true); // silent add
      window.location.href = 'checkout.html';
    });
  }

  // --- Populate Spec Table ---
  const specTable = document.getElementById('details-spec-table');
  if (specTable) {
    specTable.innerHTML = Object.entries(product.specifications).map(([key, val]) => `
      <tr>
        <td class="label">${key}</td>
        <td>${val}</td>
      </tr>
    `).join('');
  }

  // --- Tab Selectors Binder ---
  const tabBtns = document.querySelectorAll('.product-tab-btn');
  const tabPanels = document.querySelectorAll('.product-tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(t => t.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const target = btn.getAttribute('data-tab');
      document.getElementById(`tab-panel-${target}`).classList.add('active');
    });
  });

  // --- Populate Related Products ---
  const relatedGrid = document.getElementById('related-products-grid');
  if (relatedGrid) {
    const related = ProductDB.getByCategory(product.category)
      .filter(p => p.id !== product.id)
      .slice(0, 4);
    
    if (related.length === 0) {
      document.querySelector('.section-padding[style*="border-top"]').style.display = 'none'; // hide related if empty
    } else {
      relatedGrid.innerHTML = related.map(p => renderProductCard(p)).join('');
      AppState.syncWishlistUI();
    }
  }

  // Gallery zoom mouse event (disabled on mobile touch devices)
  function setupZoomEffect() {
    if (window.innerWidth <= 768) return;
    
    const mainPhoto = document.getElementById('detail-active-photo');
    if (!mainPhoto) return;

    mainGallery.addEventListener('mousemove', (e) => {
      const rect = mainGallery.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const originX = (x / rect.width) * 100;
      const originY = (y / rect.height) * 100;

      mainPhoto.style.transformOrigin = `${originX}% ${originY}%`;
      mainPhoto.style.transform = 'scale(1.8)';
    });

    mainGallery.addEventListener('mouseleave', () => {
      mainPhoto.style.transformOrigin = 'center';
      mainPhoto.style.transform = 'scale(1)';
    });
  }
}

/* ==========================================================================
   4. CART PAGE LOGIC
   ========================================================================== */
function initCartPage() {
  const tableBody = document.getElementById('cart-table-body');
  const cartSummaryCard = document.getElementById('cart-summary-card');
  
  let discountPercent = 0;
  let activeCoupon = "";

  function renderCartPageItems() {
    if (AppState.cart.length === 0) {
      document.getElementById('cart-page-view').innerHTML = `
        <div class="wishlist-empty-state">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <h3>Your Shopping Cart is Empty</h3>
          <p>Explore our high-end lifestyle curation and find your next object.</p>
          <a href="shop.html" class="btn btn-primary">Start Shopping</a>
        </div>
      `;
      return;
    }

    if (tableBody) {
      tableBody.innerHTML = AppState.cart.map(item => `
        <tr data-id="${item.id}" data-color="${item.color}">
          <td>
            <div class="cart-item-product">
              <img class="cart-item-img" src="${item.img}" alt="${item.title}">
              <div class="cart-item-title">
                <h4>${item.title}</h4>
                <p>Color: ${item.colorName}</p>
              </div>
            </div>
          </td>
          <td>₹${item.price.toLocaleString('en-IN')}</td>
          <td>
            <div class="cart-qty">
              <button onclick="updateCartPageItem(${item.id}, '${item.color}', ${item.quantity - 1})">-</button>
              <span>${item.quantity}</span>
              <button onclick="updateCartPageItem(${item.id}, '${item.color}', ${item.quantity + 1})">+</button>
            </div>
          </td>
          <td>₹${(item.price * item.quantity).toLocaleString('en-IN')}</td>
          <td style="text-align: right;">
            <button class="cart-remove-btn" onclick="AppState.removeFromCart(${item.id}, '${item.color}')">
              Remove
            </button>
          </td>
        </tr>
      `).join('');
    }

    updateCartPageSummary();
  }

  function updateCartPageSummary() {
    if (!cartSummaryCard) return;

    const subtotal = AppState.getCartSubtotal();
    const shipping = subtotal > 30000 || subtotal === 0 ? 0 : 500;
    const tax = Math.round(subtotal * 0.18);
    const discount = Math.round(subtotal * discountPercent);
    const total = subtotal + shipping + tax - discount;

    cartSummaryCard.innerHTML = `
      <h3>Order Summary</h3>
      <div class="summary-row">
        <span>Subtotal</span>
        <span>₹${subtotal.toLocaleString('en-IN')}</span>
      </div>
      <div class="summary-row">
        <span>Estimated GST (18%)</span>
        <span>₹${tax.toLocaleString('en-IN')}</span>
      </div>
      <div class="summary-row">
        <span>Shipping</span>
        <span>${shipping === 0 ? 'FREE' : `₹${shipping.toLocaleString('en-IN')}`}</span>
      </div>
      ${discountPercent > 0 ? `
        <div class="summary-row" style="color: var(--color-success); font-weight: 500;">
          <span>Discount (${activeCoupon} - ${discountPercent*100}%)</span>
          <span>-₹${discount.toLocaleString('en-IN')}</span>
        </div>
      ` : ''}
      <div class="summary-row total">
        <span>Total Amount</span>
        <span>₹${total.toLocaleString('en-IN')}</span>
      </div>
      
      <div class="checkout-section-widget" style="margin-top: 32px; border-top: 1px solid var(--color-border); padding-top: 24px;">
        <div class="details-option-label" style="margin-bottom: 12px;">Promo Code</div>
        <div class="coupon-section">
          <input type="text" id="coupon-field" placeholder="WELCOME10" value="${activeCoupon}">
          <button class="btn btn-secondary" id="coupon-apply-btn" style="padding: 10px 20px;">Apply</button>
        </div>
      </div>

      <a href="checkout.html" class="btn btn-primary" style="margin-top: 16px; display: flex;">Proceed to Checkout</a>
    `;

    // Rebind coupon button inside the dynamic card
    document.getElementById('coupon-apply-btn').addEventListener('click', () => {
      const code = document.getElementById('coupon-field').value.trim().toUpperCase();
      if (code === 'WELCOME10') {
        discountPercent = 0.10;
        activeCoupon = 'WELCOME10';
        Toast.show("Promo Applied", "10% Welcome Discount applied.", "success");
      } else if (code === 'LUMIERE') {
        discountPercent = 0.15;
        activeCoupon = 'LUMIERE';
        Toast.show("Promo Applied", "15% Special Discount applied.", "success");
      } else if (code === '') {
        discountPercent = 0;
        activeCoupon = '';
      } else {
        Toast.show("Invalid Code", "Please enter a valid coupon code.", "danger");
      }
      updateCartPageSummary();
    });
  }

  // Global scope helper for row items
  window.updateCartPageItem = (id, color, qty) => {
    AppState.updateCartQty(id, color, qty);
    renderCartPageItems();
  };

  // Listen for storage changes to sync
  window.addEventListener('lumiere_cart_updated', () => {
    renderCartPageItems();
  });

  renderCartPageItems();
}

/* ==========================================================================
   5. CHECKOUT PAGE LOGIC
   ========================================================================== */
function initCheckoutPage() {
  const checkoutSummaryList = document.getElementById('checkout-items-list');
  const summarySummary = document.getElementById('checkout-summary-breakdown');

  // Set default values from logged in user if exists
  if (AppState.user) {
    document.getElementById('c-name').value = AppState.user.name;
    document.getElementById('c-email').value = AppState.user.email;
    document.getElementById('c-phone').value = AppState.user.phone;
    
    if (AppState.user.addresses && AppState.user.addresses.length > 0) {
      const addr = AppState.user.addresses[0];
      document.getElementById('c-street').value = addr.street;
      document.getElementById('c-city').value = addr.city;
      document.getElementById('c-state').value = addr.state;
      document.getElementById('c-zip').value = addr.zip;
    }
  }

  function renderCheckoutSummary() {
    if (AppState.cart.length === 0) {
      window.location.href = 'cart.html';
      return;
    }

    if (checkoutSummaryList) {
      checkoutSummaryList.innerHTML = AppState.cart.map(item => `
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <img src="${item.img}" style="width: 44px; height: 44px; border-radius: 4px; object-fit: cover;" alt="">
            <div>
              <div style="font-size: 0.85rem; font-weight: 600;">${item.title}</div>
              <div style="font-size: 0.75rem; color: var(--color-text-muted);">Qty: ${item.quantity} • ${item.colorName}</div>
            </div>
          </div>
          <div style="font-size: 0.85rem; font-weight: 600;">₹${(item.price * item.quantity).toLocaleString('en-IN')}</div>
        </div>
      `).join('');
    }

    if (summarySummary) {
      const subtotal = AppState.getCartSubtotal();
      const shipping = subtotal > 30000 ? 0 : 500;
      const tax = Math.round(subtotal * 0.18);
      const total = subtotal + shipping + tax;

      summarySummary.innerHTML = `
        <div class="summary-row">
          <span>Subtotal</span>
          <span>₹${subtotal.toLocaleString('en-IN')}</span>
        </div>
        <div class="summary-row">
          <span>Estimated GST (18%)</span>
          <span>₹${tax.toLocaleString('en-IN')}</span>
        </div>
        <div class="summary-row">
          <span>Shipping</span>
          <span>${shipping === 0 ? 'FREE' : `₹${shipping.toLocaleString('en-IN')}`}</span>
        </div>
        <div class="summary-row total">
          <span>Total Order Cost</span>
          <span>₹${total.toLocaleString('en-IN')}</span>
        </div>
      `;
    }
  }

  // --- Payment Method Selection ---
  const paymentCards = document.querySelectorAll('.payment-method-card');
  const creditCardFields = document.getElementById('credit-card-fields');

  paymentCards.forEach(card => {
    card.addEventListener('click', () => {
      paymentCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      const method = card.getAttribute('data-method');
      if (method === 'card') {
        creditCardFields.style.display = 'block';
      } else {
        creditCardFields.style.display = 'none';
      }
    });
  });

  // --- Credit Card Dynamic Formatting & Vis ---
  const ccNumInput = document.getElementById('cc-number');
  const ccNameInput = document.getElementById('cc-name');
  const ccExpiryInput = document.getElementById('cc-expiry');

  const visNumber = document.getElementById('vis-card-number');
  const visName = document.getElementById('vis-card-name');
  const visExpiry = document.getElementById('vis-card-expiry');

  if (ccNumInput) {
    ccNumInput.addEventListener('input', (e) => {
      // Allow only numbers and space automatically
      let val = e.target.value.replace(/\D/g, '');
      let formatted = val.match(/.{1,4}/g)?.join(' ') || '';
      e.target.value = formatted.substring(0, 19);
      
      visNumber.textContent = e.target.value || '•••• •••• •••• ••••';
    });
  }

  if (ccNameInput) {
    ccNameInput.addEventListener('input', (e) => {
      visName.textContent = e.target.value.toUpperCase() || 'ALEXANDER VANCE';
    });
  }

  if (ccExpiryInput) {
    ccExpiryInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '');
      if (val.length >= 2) {
        val = val.substring(0, 2) + '/' + val.substring(2, 4);
      }
      e.target.value = val.substring(0, 5);
      visExpiry.textContent = e.target.value || 'MM/YY';
    });
  }

  // --- Billing Address Checkbox Toggle ---
  const sameAddressCheck = document.getElementById('same-address');
  const billingFields = document.getElementById('billing-address-fields');

  if (sameAddressCheck && billingFields) {
    sameAddressCheck.addEventListener('change', (e) => {
      if (e.target.checked) {
        billingFields.style.display = 'none';
      } else {
        billingFields.style.display = 'block';
      }
    });
  }

  // --- Place Order Submit Interceptor ---
  const checkoutForm = document.getElementById('checkout-form');
  const successDialog = document.querySelector('dialog.success-dialog');
  
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Save order details to local history
      const orderNum = `LM-${Math.floor(10000 + Math.random() * 90000)}`;
      const today = new Date();
      const dateStr = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      
      const subtotal = AppState.getCartSubtotal();
      const shipping = subtotal > 30000 ? 0 : 500;
      const tax = Math.round(subtotal * 0.18);
      const total = subtotal + shipping + tax;

      const newOrder = {
        id: orderNum,
        date: dateStr,
        status: "Processing Payment",
        total: total,
        items: AppState.cart.map(item => ({
          id: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          color: item.colorName,
          img: item.img
        }))
      };

      AppState.addOrder(newOrder);

      // Populate Success Dialog elements
      document.getElementById('success-order-id').textContent = orderNum;
      
      // Clear Cart
      AppState.clearCart();

      // Show dialog
      if (successDialog) {
        // Handle close redirecting to dashboard
        successDialog.querySelector('button').addEventListener('click', () => {
          window.location.href = 'dashboard.html';
        });
        successDialog.showModal();
      }
    });
  }

  renderCheckoutSummary();
}

/* ==========================================================================
   6. WISHLIST PAGE LOGIC
   ========================================================================== */
function initWishlistPage() {
  const container = document.getElementById('wishlist-grid');

  function renderWishlist() {
    if (!container) return;

    if (AppState.wishlist.length === 0) {
      container.innerHTML = `
        <div class="wishlist-empty-state" style="grid-column: span 4;">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
          <h3>Your Wishlist is Empty</h3>
          <p>Tap the heart icon on any design items to save them here for later.</p>
          <a href="shop.html" class="btn btn-primary">Discover Products</a>
        </div>
      `;
      return;
    }

    container.innerHTML = AppState.wishlist.map(item => `
      <div class="product-card" data-id="${item.id}">
        <div class="product-img-wrapper">
          <img src="${item.img}" alt="${item.title}">
          <button class="wishlist-toggle-btn is-wishlisted" data-product-id="${item.id}">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </button>
        </div>
        <div class="product-details">
          <h3 class="product-title" style="font-size: 1rem;"><a href="product.html?id=${item.id}">${item.title}</a></h3>
          <div class="product-price" style="margin-bottom: 12px;">₹${item.price.toLocaleString('en-IN')}</div>
          <button class="btn btn-secondary" style="width: 100%;" onclick="AppState.addToCart(${item.id})">Add To Cart</button>
        </div>
      </div>
    `).join('');
  }

  // Refresh view on updates
  window.addEventListener('lumiere_wishlist_updated', () => {
    renderWishlist();
  });

  renderWishlist();
}

/* ==========================================================================
   7. USER DASHBOARD LOGIC
   ========================================================================== */
function initDashboardPage() {
  const menuItems = document.querySelectorAll('.dashboard-menu-item');
  const panels = document.querySelectorAll('.dashboard-content-panel');

  // Tabbing logic
  menuItems.forEach(item => {
    item.addEventListener('click', () => {
      menuItems.forEach(i => i.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));

      item.classList.add('active');
      const target = item.getAttribute('data-tab');
      document.getElementById(`panel-${target}`).classList.add('active');
    });
  });

  // --- Populate User Profile ---
  if (AppState.user) {
    document.getElementById('prof-name').textContent = AppState.user.name;
    document.getElementById('prof-email').textContent = AppState.user.email;
    document.getElementById('prof-phone').textContent = AppState.user.phone;
    document.getElementById('prof-joined').textContent = AppState.user.joined;

    // Prefill form settings
    document.getElementById('form-name').value = AppState.user.name;
    document.getElementById('form-email').value = AppState.user.email;
    document.getElementById('form-phone').value = AppState.user.phone;
  }

  // Bind settings update form
  const settingsForm = document.getElementById('dashboard-settings-form');
  if (settingsForm) {
    settingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const newName = document.getElementById('form-name').value;
      const newEmail = document.getElementById('form-email').value;
      const newPhone = document.getElementById('form-phone').value;

      AppState.user.name = newName;
      AppState.user.email = newEmail;
      AppState.user.phone = newPhone;
      AppState.saveToStorage('user', AppState.user);

      // Re-populate details
      document.getElementById('prof-name').textContent = newName;
      document.getElementById('prof-email').textContent = newEmail;
      document.getElementById('prof-phone').textContent = newPhone;

      Toast.show("Settings Saved", "Profile details updated successfully.", "success");
    });
  }

  // --- Populate Orders ---
  const ordersContainer = document.getElementById('dashboard-orders-container');
  if (ordersContainer) {
    if (AppState.orders.length === 0) {
      ordersContainer.innerHTML = `
        <div style="text-align: center; color: var(--color-text-secondary); padding: 40px 0;">
          <p>No orders placed yet.</p>
        </div>
      `;
    } else {
      ordersContainer.innerHTML = AppState.orders.map(order => `
        <div class="order-card">
          <div class="order-card-header">
            <div class="order-card-header-col">
              <span class="label">Order ID</span>
              <span class="val">${order.id}</span>
            </div>
            <div class="order-card-header-col">
              <span class="label">Date Placed</span>
              <span class="val">${order.date}</span>
            </div>
            <div class="order-card-header-col">
              <span class="label">Total Cost</span>
              <span class="val">₹${order.total.toLocaleString('en-IN')}</span>
            </div>
            <div class="order-card-header-col" style="text-align: right;">
              <span class="label">Delivery Status</span>
              <span class="val" style="color: ${order.status === 'Delivered' ? 'var(--color-success)' : 'var(--color-warning)'};">${order.status}</span>
            </div>
          </div>
          <div class="order-card-body">
            ${order.items.map(item => `
              <div class="order-product-row">
                <div class="order-product-info">
                  <img class="order-product-img" src="${item.img || ProductDB.getById(item.id)?.images[0]}" alt="${item.title}">
                  <div class="order-product-name">
                    <h5>${item.title}</h5>
                    <p>Color: ${item.color} • Quantity: ${item.quantity}</p>
                  </div>
                </div>
                <div class="order-product-price">₹${item.price.toLocaleString('en-IN')}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('');
    }
  }

  // --- Populate Addresses ---
  const addressContainer = document.getElementById('dashboard-address-grid');
  if (addressContainer && AppState.user && AppState.user.addresses) {
    addressContainer.innerHTML = AppState.user.addresses.map(addr => `
      <div class="address-card ${addr.isDefault ? 'default' : ''}">
        ${addr.isDefault ? '<span class="address-badge">Default</span>' : ''}
        <h4>${addr.name} (${addr.type})</h4>
        <p>
          ${addr.street}<br>
          ${addr.city}, ${addr.state} - ${addr.zip}<br>
          ${addr.country}
        </p>
        <div class="address-actions">
          <button>Edit Address</button>
          <button style="color: var(--color-danger);">Delete</button>
        </div>
      </div>
    `).join('') + `
      <div class="address-card flex-center" style="border-style: dashed; border-width: 2px; color: var(--color-text-muted); cursor: pointer; min-height: 180px;">
        <div style="text-align: center;">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom: 8px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          <div>Add New Address</div>
        </div>
      </div>
    `;
  }

  // Bind Logout
  document.getElementById('dashboard-logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    AppState.logoutUser();
  });
}

/* ==========================================================================
   8. CONTACT PAGE LOGIC
   ========================================================================== */
function initContactPage() {
  // --- FAQ Accordions ---
  const faqItems = document.querySelectorAll('.faq-item');
  
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    const answerEl = item.querySelector('.faq-answer');

    questionBtn.addEventListener('click', () => {
      const isActive = item.classList.contains('is-active');

      // Close all other accordions
      faqItems.forEach(i => {
        i.classList.remove('is-active');
        i.querySelector('.faq-answer').style.maxHeight = null;
      });

      if (!isActive) {
        item.classList.add('is-active');
        answerEl.style.maxHeight = answerEl.scrollHeight + "px";
      }
    });
  });

  // --- Contact Form submission ---
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('c-name').value;
      Toast.show("Message Received", `Thank you ${name}. Our concierge team will reach out within 24 hours.`, "success");
      contactForm.reset();
    });
  }
}

/* ==========================================================================
   SHARED HELPERS
   ========================================================================== */
function renderProductCard(p) {
  const activePrice = p.salePrice ? p.salePrice : p.price;
  const oldPriceHTML = p.salePrice ? `<span class="old-price">₹${p.price.toLocaleString('en-IN')}</span>` : '';
  const priceHTML = p.salePrice 
    ? `<span class="sale-price">₹${p.salePrice.toLocaleString('en-IN')}</span> ${oldPriceHTML}`
    : `<span>₹${p.price.toLocaleString('en-IN')}</span>`;

  const badgeHTML = p.badge 
    ? `<span class="product-badge badge-${p.badge}">${p.badgeLabel}</span>`
    : '';

  return `
    <div class="product-card" data-id="${p.id}">
      <div class="product-img-wrapper">
        ${badgeHTML}
        <a href="product.html?id=${p.id}">
          <img src="${p.images[0]}" alt="${p.title}">
        </a>
        <div class="product-actions">
          <button class="product-action-btn wishlist-toggle-btn" data-product-id="${p.id}" title="Add to Wishlist">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
          </button>
          <button class="product-action-btn quickview-trigger" data-product-id="${p.id}" title="Quick View">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </button>
        </div>
      </div>
      <div class="product-details">
        <span class="product-category">${p.categoryLabel}</span>
        <h3 class="product-title">
          <a href="product.html?id=${p.id}">${p.title}</a>
        </h3>
        <div class="product-rating">
          ${renderStars(p.rating)}
          <span class="rating-count">(${p.reviewsCount})</span>
        </div>
        <div class="product-price" style="margin-top: auto;">${priceHTML}</div>
      </div>
    </div>
  `;
}

function renderStars(rating) {
  let stars = '';
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;

  for (let i = 0; i < 5; i++) {
    if (i < full) {
      stars += `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;
    } else if (i === full && half) {
      stars += `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27z"/></svg>`; // Simplification for half star
    } else {
      stars += `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;
    }
  }
  return stars;
}
