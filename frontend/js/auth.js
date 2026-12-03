(function () {
  const api = window.CraveApi;
  const form = document.querySelector('[data-auth-form]');
  if (!form) return;

  document.querySelectorAll('[data-password-toggle]').forEach(function (button) {
    button.addEventListener('click', function () {
      const input = document.getElementById(button.dataset.passwordToggle);
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      button.textContent = show ? 'Hide' : 'Show';
      button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const notice = document.querySelector('[data-form-notice]');
    const submit = form.querySelector('[type="submit"]');
    const data = new FormData(form);
    const mode = form.dataset.authForm;
    const email = String(data.get('email') || '').trim();
    const password = String(data.get('password') || '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      window.Crave.showNotice(notice, 'Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      window.Crave.showNotice(notice, 'Your password must contain at least 8 characters.');
      return;
    }
    if (mode === 'register') {
      if (!String(data.get('name') || '').trim()) {
        window.Crave.showNotice(notice, 'Enter your full name.');
        return;
      }
      const confirmPassword = String(data.get('confirmPassword') || '');
      if (password !== confirmPassword) {
        window.Crave.showNotice(notice, 'Your passwords do not match.');
        return;
      }
    }

    submit.disabled = true;
    submit.dataset.originalText = submit.textContent;
    submit.textContent = mode === 'login' ? 'Signing in…' : 'Creating account…';
    notice.hidden = true;
    try {
      if (mode === 'register') {
        const result = await api.register({
          name: String(data.get('name') || '').trim(),
          email: email,
          password: password
        });
        window.Crave.showNotice(notice, (result.message || 'Account created.') + ' You can now sign in.', true);
        form.reset();
      } else {
        await api.login({ email: email, password: password });
        const role = api.getRole();
        window.location.href = role === 'ADMIN' ? 'admin/dashboard.html' : 'foods.html';
      }
    } catch (error) {
      window.Crave.showNotice(notice, error.message);
    } finally {
      submit.disabled = false;
      submit.textContent = submit.dataset.originalText;
    }
  });
})();
