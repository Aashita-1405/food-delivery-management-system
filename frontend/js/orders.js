(function () {
  const container = document.querySelector('[data-order-list]');
  if (!container) return;
  const api = window.CraveApi;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  api.getMyOrders().then(function (orders) {
    if (!Array.isArray(orders) || !orders.length) {
      container.innerHTML = '<div class="empty-state"><h3>No orders yet</h3><p class="muted">Your future favorites will show up here.</p><a class="button" href="foods.html">Explore the menu</a></div>';
      return;
    }
    container.innerHTML = orders.map(function (order) {
      const items = (order.items || []).map(function (item) {
        return '<div class="order-item-line"><span>' + escapeHtml(item.foodName) + ' × ' + item.quantity + '</span><span>' + window.Crave.formatPrice(item.subtotal) + '</span></div>';
      }).join('');
      return '<article class="order-card"><div class="order-head"><div><h3>Order #' + escapeHtml(order.id) + '</h3><p class="muted small">' + escapeHtml(order.deliveryAddress) + '</p></div><span class="status">' + escapeHtml(order.status) + '</span></div>' +
        '<div class="order-items">' + items + '</div><div class="order-foot"><span>Total</span><span>' + window.Crave.formatPrice(order.totalAmount) + '</span></div></article>';
    }).join('');
  }).catch(function (error) {
    container.innerHTML = '<div class="notice">' + escapeHtml(error.message) + ' <a href="login.html"><strong>Sign in</strong></a> to view your orders.</div>';
  });
})();
