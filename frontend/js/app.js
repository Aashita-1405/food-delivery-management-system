(function () {
  const cartKey = 'crave.cart';
  const api = window.CraveApi;

  function navLink(href, label, active) {
    return '<a href="' + href + '"' + (active ? ' class="active"' : '') + '>' + label + '</a>';
  }

  function renderHeader() {
    const header = document.querySelector('[data-site-header]');
    if (!header) return;
    const page = window.location.pathname.split('/').pop() || 'index.html';
    const isAdmin = window.location.pathname.indexOf('/admin/') !== -1;
    const signedIn = api.isSignedIn();
    const role = api.getRole();
    const links = isAdmin
      ? navLink('dashboard.html', 'Dashboard', page === 'dashboard.html') +
        navLink('foods.html', 'Foods', page === 'foods.html') +
        navLink('orders.html', 'Orders', page === 'orders.html')
      : navLink('index.html', 'Home', page === 'index.html') +
        navLink('foods.html', 'Menu', page === 'foods.html') +
        (signedIn && role === 'CUSTOMER' ? navLink('my-orders.html', 'My orders', page === 'my-orders.html') : '');
    const cartCount = getCart().reduce(function (sum, item) { return sum + item.quantity; }, 0);
    header.innerHTML = '<div class="container nav">' +
      '<a class="brand" href="' + (isAdmin ? '../index.html' : 'index.html') + '" aria-label="Crave home"><span class="brand-mark">C</span>CRAVE</a>' +
      '<button class="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false">☰</button>' +
      '<nav class="nav-links" aria-label="Main navigation">' + links +
      (signedIn && role === 'ADMIN' && !isAdmin ? navLink('admin/dashboard.html', 'Admin', false) : '') +
      '</nav><div class="nav-actions">' +
      (signedIn
        ? '<a class="button button--outline" href="' + (isAdmin ? '../cart.html' : 'cart.html') + '">Cart <span data-cart-count>' + cartCount + '</span></a><button class="button button--quiet" type="button" data-logout>Sign out</button>'
        : '<a class="button button--outline" href="' + (isAdmin ? '../login.html' : 'login.html') + '">Sign in</a><a class="button" href="' + (isAdmin ? '../foods.html' : 'foods.html') + '">Explore menu</a>') +
      '</div></div>';

    const menuButton = header.querySelector('.menu-toggle');
    menuButton.addEventListener('click', function () {
      const nav = header.querySelector('.nav-links');
      const open = nav.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded', String(open));
    });
    const logoutButton = header.querySelector('[data-logout]');
    if (logoutButton) logoutButton.addEventListener('click', async function () {
      logoutButton.disabled = true;
      try {
        await api.logout();
      } catch (error) {
        console.error('Logout request failed.', error);
        window.alert(error.message);
      }
      window.location.href = isAdmin ? '../index.html' : 'index.html';
    });
  }

  function renderFooter() {
    const footer = document.querySelector('[data-site-footer]');
    if (!footer) return;
    const prefix = window.location.pathname.indexOf('/admin/') !== -1 ? '../' : '';
    footer.innerHTML = '<div class="container footer-row"><div><a class="brand" href="' + prefix + 'index.html"><span class="brand-mark">C</span>CRAVE</a><p>Good food, brought a little closer.</p></div>' +
      '<div class="footer-links"><a href="' + prefix + 'foods.html">Explore menu</a><a href="' + prefix + 'cart.html">Your cart</a><a href="' + prefix + 'my-orders.html">Order history</a></div></div>';
  }

  function getCart() {
    try {
      const items = JSON.parse(localStorage.getItem(cartKey) || '[]');
      return Array.isArray(items) ? items : [];
    } catch (error) {
      console.error('Unable to read the saved cart.', error);
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(cartKey, JSON.stringify(items));
    window.dispatchEvent(new Event('crave:cart-change'));
  }

  function addToCart(food) {
    const items = getCart();
    const existing = items.find(function (item) { return String(item.id) === String(food.id); });
    if (existing) existing.quantity += 1;
    else items.push({ id: food.id, name: food.name, description: food.description, price: food.price, quantity: 1 });
    saveCart(items);
  }

  function formatPrice(value) {
    const amount = Number(value);
    return Number.isFinite(amount) ? amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—';
  }

  function showNotice(container, message, success) {
    if (!container) return;
    container.hidden = false;
    container.textContent = message;
    container.classList.toggle('notice--success', Boolean(success));
  }

  function updateCartCount() {
    const count = getCart().reduce(function (sum, item) { return sum + item.quantity; }, 0);
    document.querySelectorAll('[data-cart-count]').forEach(function (element) {
      element.textContent = String(count);
    });
  }

  renderHeader();
  renderFooter();
  updateCartCount();
  window.addEventListener('crave:auth-change', renderHeader);
  window.addEventListener('crave:cart-change', updateCartCount);
  window.Crave = {
    getCart: getCart,
    saveCart: saveCart,
    addToCart: addToCart,
    formatPrice: formatPrice,
    showNotice: showNotice
  };
})();
