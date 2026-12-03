(function () {
  const form = document.querySelector('[data-checkout-form]');
  if (!form) return;
  const api = window.CraveApi;
  let cart = window.Crave.getCart();
  let catalogReady = false;
  const itemsContainer = document.querySelector('[data-checkout-items]');
  const amountElement = document.querySelector('[data-checkout-total]');
  const notice = document.querySelector('[data-checkout-notice]');

  function renderSummary() {
    if (!cart.length) {
      itemsContainer.innerHTML = '<p class="muted">Your cart is empty. <a href="foods.html">Browse the menu</a>.</p>';
      amountElement.textContent = window.Crave.formatPrice(0);
      form.querySelector('[type="submit"]').disabled = true;
      return;
    }
    itemsContainer.innerHTML = cart.map(function (item) {
      return '<div class="summary-line"><span>' + escapeHtml(item.name) + ' × ' + item.quantity + '</span><strong>' + window.Crave.formatPrice(Number(item.price) * item.quantity) + '</strong></div>';
    }).join('');
    const total = cart.reduce(function (sum, item) { return sum + Number(item.price) * item.quantity; }, 0);
    amountElement.textContent = window.Crave.formatPrice(total);
    form.querySelector('[type="submit"]').disabled = !catalogReady;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const submit = form.querySelector('[type="submit"]');
    const values = new FormData(form);
    const customerName = String(values.get('customerName') || '').trim();
    const deliveryAddress = String(values.get('deliveryAddress') || '').trim();
    if (!customerName || !deliveryAddress || !cart.length) {
      window.Crave.showNotice(notice, 'Complete the required fields and add at least one dish.');
      return;
    }
    submit.disabled = true;
    submit.textContent = 'Placing order…';
    notice.hidden = true;
    try {
      const result = await api.placeOrder({
        customerName: customerName,
        deliveryAddress: deliveryAddress,
        items: cart.map(function (item) { return { foodId: Number(item.id), quantity: item.quantity }; })
      });
      window.Crave.saveCart([]);
      window.Crave.showNotice(notice, 'Order #' + result.id + ' placed successfully.', true);
      form.reset();
      window.setTimeout(function () { window.location.href = 'my-orders.html'; }, 1400);
    } catch (error) {
      window.Crave.showNotice(notice, error.message);
      submit.disabled = false;
      submit.textContent = 'Place order';
    }
  });

  renderSummary();
  if (cart.length) {
    api.getFoods().then(function (foods) {
      cart = cart.map(function (item) {
        const current = foods.find(function (food) { return String(food.id) === String(item.id); });
        return current ? Object.assign({}, item, {
          name: current.name,
          price: current.price,
          available: Boolean(current.available)
        }) : Object.assign({}, item, { available: false });
      });
      window.Crave.saveCart(cart);
      catalogReady = cart.every(function (item) { return item.available; });
      if (!catalogReady) {
        window.Crave.showNotice(notice, 'One or more dishes are no longer available. Review your cart before placing this order.');
      }
      renderSummary();
    }).catch(function (error) {
      window.Crave.showNotice(notice, error.message);
    });
  }
})();
