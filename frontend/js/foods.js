(function () {
  const grid = document.querySelector('[data-food-grid]');
  if (!grid) return;
  const api = window.CraveApi;
  const search = document.querySelector('[data-food-search]');
  const notice = document.querySelector('[data-food-notice]');
  let foods = [];
  const photos = [
    'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80'
  ];

  function render(list) {
    if (!list.length) {
      grid.innerHTML = '<div class="food-empty">No dishes match your search.</div>';
      return;
    }
    grid.innerHTML = list.map(function (food) {
      const available = Boolean(food.available);
      const photo = photos[Math.abs(Number(food.id) || 0) % photos.length];
      return '<article class="food-card"><div class="food-visual"><img src="' + photo + '" alt="" loading="lazy">' +
        '<span class="availability ' + (available ? '' : 'availability--off') + '">' + (available ? 'Available' : 'Currently unavailable') + '</span></div>' +
        '<div class="food-content"><div class="food-title-row"><h3>' + escapeHtml(food.name) + '</h3><span class="food-price">' + window.Crave.formatPrice(food.price) + '</span></div>' +
        '<p>' + escapeHtml(food.description || 'Made fresh for your order.') + '</p>' +
        '<button class="button" type="button" data-add-food="' + escapeHtml(food.id) + '"' + (available ? '' : ' disabled') + '>' +
        (available ? 'Add to cart' : 'Unavailable') + '</button></div></article>';
    }).join('');
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function filter() {
    const term = (search ? search.value : '').trim().toLowerCase();
    render(foods.filter(function (food) {
      return (String(food.name || '') + ' ' + String(food.description || '')).toLowerCase().includes(term);
    }));
  }

  grid.addEventListener('click', function (event) {
    const button = event.target.closest('[data-add-food]');
    if (!button) return;
    const food = foods.find(function (item) { return String(item.id) === button.dataset.addFood; });
    if (!food || !food.available) return;
    window.Crave.addToCart(food);
    const original = button.textContent;
    button.textContent = 'Added to cart';
    window.setTimeout(function () { button.textContent = original; }, 1000);
  });

  if (search) search.addEventListener('input', filter);
  api.getFoods().then(function (result) {
    foods = Array.isArray(result) ? result : [];
    render(foods);
  }).catch(function (error) {
    grid.innerHTML = '<div class="food-empty">' + escapeHtml(error.message) + ' <a href="login.html"><strong>Sign in</strong></a> to browse the menu.</div>';
  });
})();
