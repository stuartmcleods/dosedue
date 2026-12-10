// DoseDue marketing site: header shadow, scroll reveal, waitlist forms.
(function () {
  var header = document.querySelector('.header');
  var onScroll = function () { header && header.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var y = document.querySelector('[data-year]'); if (y) y.textContent = new Date().getFullYear();

  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  document.querySelectorAll('form[data-waitlist]').forEach(function (form) {
    var msg = form.parentNode.querySelector('.form-msg');
    var btn = form.querySelector('button');
    var say = function (text, ok) { msg.textContent = text; msg.className = 'form-msg ' + (ok ? 'ok' : 'err'); };
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var data = Object.fromEntries(new FormData(form));
      data.email = (data.email || '').trim();
      if (!EMAIL.test(data.email)) { say('Please enter a valid email address.', false); return; }
      if (window.DD_PREVIEW) { form.reset(); say('Preview only: on dosedue.com this adds you to the waitlist.', true); return; }
      btn.disabled = true; var label = btn.textContent; btn.textContent = 'Joining…';
      fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok) { form.reset(); say("You're on the list. We'll email you when DoseDue is live.", true); }
          else { say(res.j.error || 'Something went wrong. Please try again.', false); }
        })
        .catch(function () { say('Could not connect. Please try again in a moment.', false); })
        .finally(function () { btn.disabled = false; btn.textContent = label; });
    });
  });
})();
