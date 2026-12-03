(function () {
  const list = document.querySelector('[data-cart-list]');
  if (!list) return;
  const summary = document.querySelector('[data-cart-summary]');
  const api = window.CraveApi;
  let cart = window.Crave.getCart();
  let catalog = [];

  function refreshPrices() {
    api.getFoods().then(function (foods) {
      catalog = foods;
      cart = cart.map(function (item) {
        const current = catalog.find(function (food) { return String(food.id) === String(item.id); });
        return current ? Object.assign({}, item, { price: current.price, name: current.name, available: current.available }) : item;
      });
      window.Crave.saveCart(cart);
      render();
    }).catch(function (error) {
      render();
      window.Crave.showNotice(document.querySelector('[data-cart-notice]'), error.message + ' Saved cart prices may be out of date.');
    });
  }

  function render() {
    if (!cart.length) {
      list.innerHTML = '<div class="empty-state"><h3>Your cart is ready for something delicious.</h3><p class="muted">Add a dish from the menu to get started.</p><a class="button" href="foods.html">Browse menu</a></div>';
      summary.hidden = true;
      return;
    }
    summary.hidden = false;
    list.innerHTML = cart.map(function (item) {
      const total = Number(item.price) * item.quantity;
      return '<article class="cart-item"><div class="cart-thumb"><img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=260&q=75" alt="" loading="lazy"></div>' +
        '<div><h3>' + escapeHtml(item.name) + '</h3><p>' + window.Crave.formatPrice(item.price) + ' each' +
        (item.available === false ? ' · currently unavailable' : '') + '</p></div>' +
        '<div class="cart-item-end"><strong>' + window.Crave.formatPrice(total) + '</strong><div class="quantity"><button type="button" aria-label="Decrease quantity" data-quantity="-1" data-id="' + escapeHtml(item.id) + '">−</button><span>' + item.quantity + '</span><button type="button" aria-label="Increase quantity" data-quantity="1" data-id="' + escapeHtml(item.id) + '">+</button></div><button class="remove-link" type="button" data-remove="' + escapeHtml(item.id) + '">Remove</button></div></article>';
    }).join('');
    const amount = cart.reduce(function (sum, item) { return sum + Number(item.price) * item.quantity; }, 0);
    document.querySelector('[data-cart-total]').textContent = window.Crave.formatPrice(amount);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  list.addEventListener('click', function (event) {
    const change = event.target.closest('[data-quantity]');
    const remove = event.target.closest('[data-remove]');
    if (change) {
      const item = cart.find(function (row) { return String(row.id) === change.dataset.id; });
      if (!item) return;
      item.quantity += Number(change.dataset.quantity);
      if (item.quantity < 1) cart = cart.filter(function (row) { return row !== item; });
    } else if (remove) {
      cart = cart.filter(function (item) { return String(item.id) !== remove.dataset.remove; });
    } else return;
    window.Crave.saveCart(cart);
    render();
  });

  refreshPrices();
  render();
})();
