(function () {
  const api = window.CraveApi;
  const role = api.getRole();
  if (role !== 'ADMIN') {
    window.location.replace('../login.html');
    return;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function displayError(selector, error) {
    const target = document.querySelector(selector);
    if (target) window.Crave.showNotice(target, error.message || String(error));
  }

  const dashboard = document.querySelector('[data-admin-dashboard]');
  if (dashboard) {
    Promise.all([api.getFoods(), api.getOrders()]).then(function (results) {
      document.querySelector('[data-stat-foods]').textContent = String(results[0].length);
      document.querySelector('[data-stat-orders]').textContent = String(results[1].length);
      document.querySelector('[data-stat-available]').textContent = String(results[0].filter(function (food) { return food.available; }).length);
    }).catch(function (error) {
      displayError('[data-admin-notice]', error);
    });
  }

  const foodForm = document.querySelector('[data-admin-food-form]');
  const foodTable = document.querySelector('[data-admin-food-table]');
  let editingFoodId = null;
  let loadedFoods = [];

  function renderFoods(foods) {
    loadedFoods = foods;
    if (!foodTable) return;
    const body = foodTable.querySelector('tbody');
    if (!foods.length) {
      body.innerHTML = '<tr><td colspan="5" class="muted">No foods have been added.</td></tr>';
      return;
    }
    body.innerHTML = foods.map(function (food) {
      return '<tr><td><strong>' + escapeHtml(food.name) + '</strong><br><span class="muted small">' + escapeHtml(food.description) + '</span></td><td>' + window.Crave.formatPrice(food.price) + '</td><td>' + (food.available ? 'Available' : 'Unavailable') + '</td><td>' + escapeHtml(food.id) + '</td><td><div class="table-actions"><button type="button" data-edit-food="' + escapeHtml(food.id) + '">Edit</button><button type="button" data-delete-food="' + escapeHtml(food.id) + '">Delete</button></div></td></tr>';
    }).join('');
  }

  function loadFoods() {
    if (!foodTable) return Promise.resolve();
    return api.getFoods().then(renderFoods).catch(function (error) {
      displayError('[data-admin-food-notice]', error);
    });
  }

  if (foodForm) {
    foodForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      const submit = foodForm.querySelector('[type="submit"]');
      const values = new FormData(foodForm);
      const price = Number(values.get('price'));
      if (!Number.isFinite(price) || price <= 0) {
        displayError('[data-admin-food-notice]', new Error('Enter a price greater than zero.'));
        return;
      }
      const payload = {
        name: String(values.get('name') || '').trim(),
        description: String(values.get('description') || '').trim(),
        price: price,
        available: values.get('available') === 'on'
      };
      if (!payload.name || !payload.description) {
        displayError('[data-admin-food-notice]', new Error('Name and description are required.'));
        return;
      }
      submit.disabled = true;
      try {
        if (editingFoodId) await api.updateFood(editingFoodId, payload);
        else await api.createFood(payload);
        foodForm.reset();
        editingFoodId = null;
        submit.textContent = 'Add food';
        window.Crave.showNotice(document.querySelector('[data-admin-food-notice]'), 'Food saved.', true);
        await loadFoods();
      } catch (error) {
        displayError('[data-admin-food-notice]', error);
      } finally {
        submit.disabled = false;
      }
    });
  }

  if (foodTable) {
    foodTable.addEventListener('click', async function (event) {
      const edit = event.target.closest('[data-edit-food]');
      const remove = event.target.closest('[data-delete-food]');
      if (edit) {
        const food = loadedFoods.find(function (item) { return String(item.id) === edit.dataset.editFood; });
        if (!food) return;
        editingFoodId = food.id;
        foodForm.elements.name.value = food.name || '';
        foodForm.elements.description.value = food.description || '';
        foodForm.elements.price.value = food.price;
        foodForm.elements.available.checked = Boolean(food.available);
        foodForm.querySelector('[type="submit"]').textContent = 'Save changes';
        foodForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (remove && window.confirm('Delete this food from the catalog? This cannot be undone.')) {
        try {
          await api.deleteFood(remove.dataset.deleteFood);
          await loadFoods();
          window.Crave.showNotice(document.querySelector('[data-admin-food-notice]'), 'Food deleted.', true);
        } catch (error) {
          displayError('[data-admin-food-notice]', error);
        }
      }
    });
  }
  loadFoods();

  const adminOrders = document.querySelector('[data-admin-orders]');
  if (adminOrders) {
    const detail = document.querySelector('[data-order-detail]');
    api.getOrders().then(function (orders) {
      const body = adminOrders.querySelector('tbody');
      if (!orders.length) {
        body.innerHTML = '<tr><td colspan="5" class="muted">No orders have been placed.</td></tr>';
        return;
      }
      body.innerHTML = orders.map(function (order) {
        return '<tr><td>#' + escapeHtml(order.id) + '</td><td>' + escapeHtml(order.customerName) + '</td><td>' + escapeHtml(order.status) + '</td><td>' + window.Crave.formatPrice(order.totalAmount) + '</td><td><button class="button button--outline" type="button" data-view-order="' + escapeHtml(order.id) + '">Details</button></td></tr>';
      }).join('');
    }).catch(function (error) {
      displayError('[data-admin-orders-notice]', error);
    });
    adminOrders.addEventListener('click', async function (event) {
      const button = event.target.closest('[data-view-order]');
      if (!button) return;
      try {
        const order = await api.getOrder(button.dataset.viewOrder);
        detail.hidden = false;
        detail.innerHTML = '<div class="panel"><div class="order-head"><div><h3>Order #' + escapeHtml(order.id) + '</h3><p class="muted">' + escapeHtml(order.customerName) + ' · ' + escapeHtml(order.deliveryAddress) + '</p></div><span class="status">' + escapeHtml(order.status) + '</span></div>' +
          '<div class="order-items">' + (order.items || []).map(function (item) {
            return '<div class="order-item-line"><span>' + escapeHtml(item.foodName) + ' × ' + item.quantity + '</span><span>' + window.Crave.formatPrice(item.subtotal) + '</span></div>';
          }).join('') + '</div><div class="order-foot"><span>Total</span><span>' + window.Crave.formatPrice(order.totalAmount) + '</span></div></div>';
        detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch (error) {
        displayError('[data-admin-orders-notice]', error);
      }
    });
  }
})();
