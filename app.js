// tress.scalablestudio.online: picks the portrait film on narrow screens and sends the tester form.
// The server (ss-forms /api/tester) enforces every rule; the checks here only give quick feedback.
'use strict';
(function () {
  var v = document.getElementById('promo');
  if (v && window.matchMedia('(max-width: 860px) and (orientation: portrait)').matches) {
    v.poster = v.dataset.portraitPoster;
    v.src = v.dataset.portrait;
  }

  var form = document.getElementById('tester-form');
  if (!form) return;
  var err = document.getElementById('form-error'), thanks = document.getElementById('form-thanks');
  var domain = form.dataset.domain, btn = form.querySelector('button[type=submit]');

  function show(msg, field) {
    err.textContent = msg; err.hidden = false;
    form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    var el = field && form.querySelector('[name="' + field + '"]');
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
  }
  function gmailProblem(email) {
    var m = /^([^@\s]+)@([^@\s]+)$/.exec(email);
    if (!m || m[2] !== domain) return 'Please use a Gmail address ending in @' + domain + '.';
    if (m[1].indexOf('+') !== -1) return 'Please use your plain Gmail address, without a + tag.';
    var letters = m[1].replace(/\./g, '');
    if (!/^[a-z0-9](?:[a-z0-9.]*[a-z0-9])?$/.test(m[1]) || m[1].indexOf('..') !== -1 || letters.length < 6 || letters.length > 30)
      return 'That does not look like a Gmail address. Please check it and try again.';
    return '';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    var d = new FormData(form), get = function (k) { return String(d.get(k) || '').trim(); };
    var data = { name: get('name'), email: get('email').toLowerCase(), device: get('device'), note: get('note'),
      age: form.elements.age.checked ? 'on' : '', consent: form.elements.consent.checked ? 'on' : '', website: get('website') };
    if (!data.name) return show('Please add your name.', 'name');
    var bad = gmailProblem(data.email); if (bad) return show(bad, 'email');
    if (!data.device) return show('Please choose the phone you would test on.', 'device');
    if (!data.age) return show('Testers must be ' + form.dataset.minAge + ' or older.', 'age');
    if (!data.consent) return show('Please tick the box about how we keep your details.', 'consent');
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (j) {
        if (j && j.ok) { form.hidden = true; thanks.hidden = false; thanks.focus(); return; }
        show((j && j.error) || 'Your application could not be sent just now. Please try again in a little while.', j && j.field);
      })
      .catch(function () { show('Your application could not be sent just now. Please check your connection and try again.'); })
      .then(function () { btn.disabled = false; btn.textContent = 'Send my application'; });
  });
})();
