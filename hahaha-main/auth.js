function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(function(t, i) {
    t.classList.toggle('active', (tab === 'login' && i === 0) || (tab === 'signup' && i === 1));
  });
  document.getElementById('form-login').classList.toggle('active', tab === 'login');
  document.getElementById('form-signup').classList.toggle('active', tab === 'signup');
}

function togglePass(inputId, eyeId) {
  var input = document.getElementById(inputId);
  var eye   = document.getElementById(eyeId);
  var isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';

  eye.innerHTML = isHidden
    ? '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>'
    : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
}

function showToast(msg, isError) {
  var t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('show', 'error', 'success');
  t.classList.add(isError ? 'error' : 'success');
  t.classList.add('show');
  setTimeout(function() { t.classList.remove('show'); }, 3000);
}

// ── Authentication Check ──
(function() {
  var user = EcoDB.getCurrentUser();
  if (user) {
    window.location.replace('dashboard.html');
  }
})();

function handleLogin() {
  var email = document.getElementById('login-email').value.trim();
  var pass  = document.getElementById('login-pass').value;

  if (!email || !pass) return showToast('Please fill in all fields.', true);

  var user = EcoDB.login(email, pass);
  if (!user) return showToast('Invalid email or password.', true);

  localStorage.setItem('userName', user.first_name);
  showToast('Logged in successfully! 🎉', false);

  setTimeout(function() {
    window.location.href = 'dashboard.html';
  }, 1000);
}

function handleSignup() {
  var fname   = document.getElementById('su-fname').value.trim();
  var lname   = document.getElementById('su-lname').value.trim();
  var email   = document.getElementById('su-email').value.trim();
  var pass    = document.getElementById('su-pass').value;
  var confirm = document.getElementById('su-confirm').value;
  var terms   = document.getElementById('terms').checked;
  var btn     = document.getElementById('signup-btn');

  if (!fname || !lname || !email || !pass || !confirm)
    return showToast('Please fill in all fields.', true);
  if (!/\S+@\S+\.\S+/.test(email))
    return showToast('Enter a valid email.', true);
  if (pass.length < 8)
    return showToast('Password must be at least 8 characters.', true);
  if (pass !== confirm)
    return showToast('Passwords do not match.', true);
  if (!terms)
    return showToast('Please accept the Terms of Service.', true);

  var existing = EcoDB.getUsers().find(function(u) {
    return u.email.toLowerCase() === email.toLowerCase();
  });
  if (existing) return showToast('An account with this email already exists.', true);

  // Register immediately — no setTimeout wrapper
  var ids = EcoDB._getNextId();
  var newUser = {
    id: ids.user++,
    first_name: fname,
    last_name: lname,
    email: email,
    password: pass,
    role: 'Seller',
    district: '',
    status: 'Active',
    joined: new Date().toISOString().split('T')[0],
  };

  var users = EcoDB.getUsers();
  users.push(newUser);
  EcoDB.saveUsers(users);
  EcoDB._saveNextId(ids);

  // Reset button immediately
  btn.disabled = false;
  btn.textContent = 'Create Account';

  showToast('Account created successfully! 🌱', false);

  // Switch to login after toast is visible
  setTimeout(function() {
    switchTab('login');
    document.getElementById('su-fname').value   = '';
    document.getElementById('su-lname').value   = '';
    document.getElementById('su-email').value   = '';
    document.getElementById('su-pass').value    = '';
    document.getElementById('su-confirm').value = '';
    document.getElementById('terms').checked    = false;
    document.getElementById('login-email').value = email;
  }, 1000);
}