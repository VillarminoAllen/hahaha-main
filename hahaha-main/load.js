/* ─────────────────────────────────────────
   SPLASH REDIRECT
   Fades out after 3.5s then goes to auth
───────────────────────────────────────── */
setTimeout(() => {
  document.getElementById('splash').classList.add('fade-out');
  setTimeout(() => {
    window.location.href = 'auth.html';
  }, 800);
}, 3500);

