/* Private lessons sign-up: pick a bundle, give details, agree to the rules,
   then book weekly slots (Google Calendar booking page) and pay (Stripe link).
   Sends to Netlify Forms (form name "private-signup"); see README.md.
   Set window.SIGNUP_PREVIEW = true to skip sending (used for previews). */
(function () {
  'use strict';

  // ---- Fill these in once the accounts are set up (see README.md) ----
  var BOOKING_URL = '';                 // Google Calendar booking page link
  var STRIPE = { 2: '', 3: '', 4: '', 5: '', 6: '' }; // Stripe payment link per lessons-a-week option
  // ----------------------------------------------------------------------

  // $40 a lesson, paid for 4 weeks at a time (lessons a week x 4).
  var BUNDLES = [2, 3, 4, 5, 6].map(function (n) { return { n: n, lessons: n * 4, price: n * 4 * 40 }; });
  var S = { bundle: 2, name: '', email: '', phone: '', agree: false };
  var root;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined) return;
      if (k === 'text') n.textContent = v;
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function bundle() { return BUNDLES.filter(function (b) { return b.n === S.bundle; })[0]; }

  function renderForm() {
    root.innerHTML = '';
    var err = el('p', { class: 'su-err', role: 'alert' });
    var opts = el('div', { class: 'su-opts', role: 'radiogroup', 'aria-label': 'Lessons per week' }, BUNDLES.map(function (b) {
      var on = S.bundle === b.n;
      return el('button', {
        type: 'button', class: 'su-opt', role: 'radio', 'aria-checked': String(on),
        onclick: function () { S.bundle = b.n; renderForm(); }
      }, [el('span', null, [el('b', { text: b.n + ' lessons a week' }), el('small', { text: b.lessons + ' lessons every 4 weeks' })]), el('span', { class: 'mark', 'aria-hidden': 'true', text: on ? '✓' : '' })]);
    }));
    function input(id, label, type, key, auto, help) {
      var i = el('input', { id: id, type: type, autocomplete: auto, value: S[key], oninput: function (e) { S[key] = e.target.value; } });
      return el('div', { class: 'su-field' }, [el('label', { for: id, text: label }), i, help ? el('small', { class: 'su-help', text: help }) : null]);
    }
    var agree = el('input', { type: 'checkbox', id: 'pv-agree', onchange: function (e) { S.agree = e.target.checked; } });
    agree.checked = S.agree;
    var btn = el('button', { type: 'button', class: 'btn', text: 'Continue' });
    btn.addEventListener('click', function () {
      if (S.name.trim().length < 2) { err.textContent = 'Add your name.'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.email.trim())) { err.textContent = 'That email looks incomplete. Check it and try again.'; return; }
      if (!S.agree) { err.textContent = 'Tick the box to agree to the lesson rules.'; return; }
      send(btn, err);
    });

    root.appendChild(el('h2', { class: 'su-title', text: 'How many lessons a week?' }));
    root.appendChild(el('p', { class: 'su-help', text: '$40 a lesson. You pay for 4 weeks at a time.' }));
    root.appendChild(opts);
    root.appendChild(input('pv-name', 'Your name', 'text', 'name', 'name'));
    root.appendChild(input('pv-email', 'Email', 'email', 'email', 'email'));
    root.appendChild(input('pv-phone', 'Phone (optional)', 'tel', 'phone', 'tel', 'With country code.'));
    root.appendChild(el('div', { class: 'su-note' }, [
      el('p', { text: 'Lessons cancelled or rescheduled less than 24 hours before they start are not refunded.' }),
      el('p', { text: 'If something comes up, like a vacation or a new work schedule, either of us can move a weekly slot by agreeing in advance.' }),
      el('p', { text: 'You pay for 4 weeks of lessons at a time. It renews every 4 weeks until you cancel.' })
    ]));
    root.appendChild(el('label', { class: 'su-check' }, [agree, 'I agree to these lesson rules']));
    root.appendChild(err);
    root.appendChild(el('div', { class: 'su-nav' }, [el('span'), btn]));
  }

  function send(btn, err) {
    var b = bundle();
    var data = {
      'form-name': 'private-signup',
      name: S.name.trim(), email: S.email.trim(), phone: S.phone.trim(),
      bundle: b.n + ' a week, ' + b.lessons + ' lessons, $' + b.price + ' every 4 weeks',
      agreed_to_rules: 'yes',
      timezone: (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return ''; } })()
    };
    btn.disabled = true; btn.textContent = 'Sending…';
    if (window.SIGNUP_PREVIEW) { setTimeout(renderNext, 300); return; }
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data).toString() })
      .then(function (r) { if (!r.ok) throw new Error(r.status); renderNext(); })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Continue';
        err.textContent = "That didn't go through. Check your connection and try again.";
      });
  }

  function linkBtn(url, text) {
    if (!url) return el('span', { class: 'btn', 'aria-disabled': 'true', style: 'opacity:.45;cursor:not-allowed', text: text + ' (link coming soon)' });
    return el('a', { class: 'btn', href: url, target: '_blank', rel: 'noopener', text: text });
  }

  function renderNext() {
    var b = bundle();
    root.innerHTML = '';
    root.appendChild(el('h2', { class: 'su-title', tabindex: '-1', text: 'Two more steps, ' + S.name.trim().split(' ')[0] }));
    root.appendChild(el('ol', { class: 'pv-next' }, [
      el('li', null, [
        el('b', { text: 'Pick your weekly times' }),
        el('p', { text: 'Book ' + b.n + ' lessons in the same week. Those days and times become your fixed slots every week.' }),
        linkBtn(BOOKING_URL, 'Pick my times')
      ]),
      el('li', null, [
        el('b', { text: 'Pay for your lessons' }),
        el('p', { text: '$' + b.price + ' for ' + b.lessons + ' lessons (4 weeks). Renews every 4 weeks until you cancel.' }),
        linkBtn(STRIPE[b.n], 'Pay $' + b.price)
      ])
    ]));
    root.appendChild(el('p', { class: 'su-help', text: "You'll get a confirmation email with your Google Meet link. See you in class!" }));
    var h = root.querySelector('.su-title'); if (h) h.focus({ preventScroll: true });
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function boot() { root = document.getElementById('private-signup'); if (root) renderForm(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
