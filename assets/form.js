/* Group class sign-up form. Six steps, one question each.
   Sends to Netlify Forms (form name "group-signup"); see README.md.
   Set window.SIGNUP_PREVIEW = true to skip sending (used for previews). */
(function () {
  'use strict';

  var PREPLY = 'https://preply.com/en/tutor/8201841';
  var CLOSES = 'February 1';

  // Her teaching windows in Skopje time. Classes are 60 min, so "end" is when the last class finishes.
  // Days: 1 = Monday ... 6 = Saturday.
  var BLOCKS = [
    { id: 'weekday-1', days: [1, 2, 3, 4, 5], start: 10, end: 13 },
    { id: 'weekday-2', days: [1, 2, 3, 4, 5], start: 13, end: 17 },
    { id: 'weekday-3', days: [1, 2, 3, 4], start: 17, end: 22 },
    { id: 'saturday', days: [6], start: 13, end: 19 }
  ];
  // Reference week: Monday 15 February 2027. Skopje is UTC+1 in February.
  var REF = { y: 2027, m: 1, d: 15, offset: 1 };

  var COUNTRIES = ['US','CA','AU','GB','NZ','MK','DE','CH','AT','SE','NO','DK','NL','BE','FR','IT','ES','PT','IE','LU','FI','PL','CZ','SK','HU','SI','HR','RS','BA','ME','AL','XK','BG','GR','RO','TR','CY','MT','IS','EE','LV','LT','UA','IL','AE','QA','SA','SG','JP','KR','CN','HK','TW','TH','VN','MY','ID','PH','IN','ZA','BR','AR','CL','MX','CO','PE'];
  var DIAL = { US:'+1', CA:'+1', AU:'+61', GB:'+44', NZ:'+64', MK:'+389', DE:'+49', CH:'+41', AT:'+43', SE:'+46', NO:'+47', DK:'+45', NL:'+31', BE:'+32', FR:'+33', IT:'+39', ES:'+34', PT:'+351', IE:'+353', LU:'+352', FI:'+358', PL:'+48', CZ:'+420', SK:'+421', HU:'+36', SI:'+386', HR:'+385', RS:'+381', BA:'+387', ME:'+382', AL:'+355', XK:'+383', BG:'+359', GR:'+30', RO:'+40', TR:'+90', CY:'+357', MT:'+356', IS:'+354', EE:'+372', LV:'+371', LT:'+370', UA:'+380', IL:'+972', AE:'+971', QA:'+974', SA:'+966', SG:'+65', JP:'+81', KR:'+82', CN:'+86', HK:'+852', TW:'+886', TH:'+66', VN:'+84', MY:'+60', ID:'+62', PH:'+63', IN:'+91', ZA:'+27', BR:'+55', AR:'+54', CL:'+56', MX:'+52', CO:'+57', PE:'+51' };
  var CA_ZONES = ['Toronto','Vancouver','Edmonton','Winnipeg','Halifax','Regina','St_Johns','Montreal','Moncton','Whitehorse','Yellowknife','Iqaluit','Glace_Bay','Goose_Bay','Swift_Current','Dawson_Creek','Fort_Nelson','Cambridge_Bay','Rankin_Inlet','Atikokan','Creston','Inuvik'];
  var US_ZONES = ['New_York','Chicago','Denver','Los_Angeles','Phoenix','Anchorage','Detroit','Boise','Juneau','Sitka','Nome','Adak','Menominee','Metlakatla','Yakutat','Indiana','Kentucky','North_Dakota'];
  var ZONE_COUNTRY = { 'Europe/London':'GB', 'Pacific/Auckland':'NZ', 'Europe/Skopje':'MK', 'Europe/Berlin':'DE', 'Europe/Zurich':'CH', 'Europe/Vienna':'AT', 'Europe/Stockholm':'SE', 'Europe/Oslo':'NO', 'Europe/Copenhagen':'DK', 'Europe/Amsterdam':'NL', 'Europe/Brussels':'BE', 'Europe/Paris':'FR', 'Europe/Rome':'IT', 'Europe/Madrid':'ES', 'Europe/Lisbon':'PT', 'Europe/Dublin':'IE', 'Europe/Belgrade':'RS', 'Europe/Sofia':'BG', 'Europe/Athens':'GR', 'Europe/Istanbul':'TR', 'Asia/Dubai':'AE', 'Asia/Singapore':'SG', 'Asia/Tokyo':'JP', 'Asia/Ho_Chi_Minh':'VN', 'Asia/Bangkok':'TH', 'Pacific/Honolulu':'US' };

  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  /* ---------- helpers ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function detectZone() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; }
  }
  function allZones() {
    try { if (Intl.supportedValuesOf) return Intl.supportedValuesOf('timeZone'); } catch (e) {}
    return ['America/New_York','America/Chicago','America/Denver','America/Los_Angeles','America/Toronto','America/Vancouver','Europe/London','Europe/Berlin','Europe/Skopje','Australia/Sydney','Australia/Melbourne','Australia/Brisbane','Australia/Adelaide','Australia/Perth','Pacific/Auckland'];
  }
  function guessCountry(zone) {
    if (/^Australia\//.test(zone)) return 'AU';
    var city = zone.split('/').slice(1).join('/');
    if (/^America\//.test(zone)) {
      if (CA_ZONES.some(function (c) { return city.indexOf(c) === 0; })) return 'CA';
      if (US_ZONES.some(function (c) { return city.indexOf(c) === 0; })) return 'US';
    }
    if (ZONE_COUNTRY[zone]) return ZONE_COUNTRY[zone];
    var lang = (navigator.language || '').split('-')[1];
    if (lang && COUNTRIES.indexOf(lang.toUpperCase()) > -1) return lang.toUpperCase();
    return '';
  }
  function countryName(code) {
    if (code === 'OTHER') return 'Somewhere else';
    try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(code); } catch (e) { return code; }
  }
  function parts(date, zone) {
    var out = {};
    new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
      .formatToParts(date).forEach(function (p) { out[p.type] = p.value; });
    return out;
  }
  function timeText(p) {
    return p.hour + (p.minute === '00' ? '' : ':' + p.minute) + ' ' + p.dayPeriod.toLowerCase();
  }
  function dayRange(list) {
    var sorted = list.slice().sort(function (a, b) { return a - b; });
    if (sorted.length === 1) return { 0: 'Sundays', 1: 'Mondays', 2: 'Tuesdays', 3: 'Wednesdays', 4: 'Thursdays', 5: 'Fridays', 6: 'Saturdays' }[sorted[0]];
    var consecutive = sorted.every(function (d, i) { return i === 0 || d === sorted[i - 1] + 1; });
    if (consecutive) return DAYS[sorted[0]] + ' to ' + DAYS[sorted[sorted.length - 1]];
    return sorted.map(function (d) { return DAYS[d]; }).join(', ');
  }
  // Turn one of her Skopje blocks into the visitor's local days and hours.
  function localBlock(b, zone) {
    var first = b.days[0];
    var startUTC = new Date(Date.UTC(REF.y, REF.m, REF.d + (first - 1), b.start - REF.offset));
    var endUTC = new Date(Date.UTC(REF.y, REF.m, REF.d + (first - 1), b.end - REF.offset));
    var ps = parts(startUTC, zone), pe = parts(endUTC, zone);
    var shift = parseInt(ps.day, 10) - (REF.d + (first - 1));
    var days = b.days.map(function (d) { return (d + shift + 7) % 7; });
    var nextDay = ps.day !== pe.day ? ' (next day)' : '';
    return { days: dayRange(days), hours: timeText(ps) + ' to ' + timeText(pe) + nextDay };
  }
  function skopjeLabel(b) {
    return dayRange(b.days) + ' ' + b.start + ':00-' + b.end + ':00';
  }

  /* ---------- state ---------- */
  var zone = detectZone();
  var S = {
    level: '', plan: '', country: guessCountry(zone), zone: zone,
    blocks: [], noneWork: false, name: '', email: '', phone: '', whatsapp: true, notes: ''
  };
  var step = 0;
  var TOTAL = 6;
  var root;

  function isAdvanced() { return S.level === 'conversational'; }

  /* ---------- steps ---------- */
  function choice(group, value, title, sub, multi) {
    var on = multi ? S[group].indexOf(value) > -1 : S[group] === value;
    var b = el('button', {
      type: 'button', class: 'su-opt',
      role: multi ? null : 'radio',
      'aria-checked': multi ? null : String(on),
      'aria-pressed': multi ? String(on) : null,
      onclick: function () {
        if (multi) {
          var i = S[group].indexOf(value);
          if (i > -1) S[group].splice(i, 1); else S[group].push(value);
          S.noneWork = false;
        } else {
          if (group === 'level' && S.level !== value) S.plan = '';
          S[group] = value;
        }
        render();
      }
    }, [el('span', null, [el('b', { text: title }), sub ? el('small', { text: sub }) : null]), el('span', { class: 'mark', 'aria-hidden': 'true', text: on ? '✓' : '' })]);
    ['role', 'aria-checked', 'aria-pressed'].forEach(function (a) { if (b.getAttribute(a) === 'null') b.removeAttribute(a); });
    return b;
  }
  function field(id, label, input, help) {
    return el('div', { class: 'su-field' }, [el('label', { for: id, text: label }), input, help ? el('small', { class: 'su-help', text: help }) : null]);
  }

  var STEPS = [
    {
      title: function () { return 'How much Macedonian do you know?'; },
      body: function () {
        return [el('div', { class: 'su-opts', role: 'radiogroup', 'aria-label': 'Your level' }, [
          choice('level', 'beginner', 'Complete beginner', "I'm starting from zero"),
          choice('level', 'few-words', 'A few words', 'Greetings, maybe the alphabet'),
          choice('level', 'conversational', 'Simple conversations', 'I can introduce myself and chat')
        ])];
      },
      ok: function () { return S.level ? '' : 'Pick the one closest to you.'; }
    },
    {
      title: function () { return isAdvanced() ? 'The February group starts from zero' : 'How many classes a week?'; },
      body: function () {
        if (isAdvanced()) {
          return [
            el('p', { class: 'su-help', text: "It would be too easy for you. Choose one:" }),
            el('div', { class: 'su-opts', role: 'radiogroup', 'aria-label': 'What you want' }, [
              choice('plan', 'private', 'Private lessons with me', '1-on-1, at your level'),
              choice('plan', 'later-group', 'A later group at my level', "I'll let you know when one opens")
            ]),
            S.plan === 'private' ? el('p', { class: 'su-note', html: 'You can book straight away on <a href="' + PREPLY + '" target="_blank" rel="noopener">my booking page</a>, or finish this form and I’ll message you.' }) : null
          ];
        }
        return [el('div', { class: 'su-opts', role: 'radiogroup', 'aria-label': 'Classes per week' }, [
          choice('plan', '2-a-week', '2 classes a week', '$180 every 4 weeks · $22.50 a class'),
          choice('plan', '3-a-week', '3 classes a week', '$240 every 4 weeks · $20 a class, save $2.50 a class')
        ]), el('p', { class: 'su-help', text: "You pay nothing today." })];
      },
      ok: function () { return S.plan ? '' : 'Pick one to continue.'; }
    },
    {
      title: function () { return 'Where are you?'; },
      body: function () {
        var sel = el('select', { id: 'su-country', onchange: function (e) { S.country = e.target.value; } },
          [el('option', { value: '', text: 'Choose your country' })].concat(
            COUNTRIES.map(function (c) { return { c: c, n: countryName(c) }; })
              .sort(function (a, b) { return a.n.localeCompare(b.n); })
              .concat([{ c: 'OTHER', n: countryName('OTHER') }])
              .map(function (o) { var op = el('option', { value: o.c, text: o.n }); if (o.c === S.country) op.selected = true; return op; })));
        var zsel = el('select', { id: 'su-zone', onchange: function (e) { S.zone = e.target.value; S.blocks = []; } },
          allZones().map(function (z) { var op = el('option', { value: z, text: z.replace(/_/g, ' ') }); if (z === S.zone) op.selected = true; return op; }));
        return [
          field('su-country', 'Country', sel),
          field('su-zone', 'Time zone', zsel, 'Filled in for you. Change it only if it\u2019s wrong.')
        ];
      },
      ok: function () { return S.country ? '' : 'Choose your country.'; }
    },
    {
      title: function () { return 'When are you free?'; },
      body: function () {
        var opts = BLOCKS.map(function (b) {
          var l = localBlock(b, S.zone);
          return choice('blocks', b.id, l.days, l.hours, true);
        });
        var none = el('button', {
          type: 'button', class: 'su-opt', 'aria-pressed': String(S.noneWork),
          onclick: function () { S.noneWork = !S.noneWork; if (S.noneWork) S.blocks = []; render(); }
        }, [el('span', null, [el('b', { text: 'None of these work for me' }), el('small', { text: "Tell me in the last step" })]), el('span', { class: 'mark', 'aria-hidden': 'true', text: S.noneWork ? '✓' : '' })]);
        return [
          el('p', { class: 'su-help', text: 'Tick every time that could work. Then the group picks a time that works for everyone.' }),
          el('p', { class: 'su-tz' }, [S.zone.replace(/_/g, ' ') + ' · ', el('button', { type: 'button', text: 'Change', onclick: function () { go(2); } })]),
          el('div', { class: 'su-opts' }, opts.concat([none]))
        ];
      },
      ok: function () { return S.blocks.length || S.noneWork ? '' : 'Pick at least one, or "None of these work for me".'; }
    },
    {
      title: function () { return 'How do I reach you?'; },
      body: function () {
        var dial = DIAL[S.country] || '+';
        if (!S.phone) S.phone = dial + ' ';
        return [
          field('su-name', 'Your name', el('input', { id: 'su-name', type: 'text', autocomplete: 'name', value: S.name, oninput: function (e) { S.name = e.target.value; } })),
          field('su-email', 'Email', el('input', { id: 'su-email', type: 'email', autocomplete: 'email', inputmode: 'email', value: S.email, oninput: function (e) { S.email = e.target.value.trim(); } })),
          field('su-phone', 'Phone', el('input', { id: 'su-phone', type: 'tel', autocomplete: 'tel', inputmode: 'tel', value: S.phone, oninput: function (e) { S.phone = e.target.value; } }), 'With country code. For class reminders.'),
          el('label', { class: 'su-check' }, [(function () { var c = el('input', { type: 'checkbox', id: 'su-wa', onchange: function (e) { S.whatsapp = e.target.checked; } }); c.checked = S.whatsapp; return c; })(), "I'm on WhatsApp"])
        ];
      },
      ok: function () {
        if (S.name.trim().length < 2) return 'Add your name.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.email)) return 'That email looks incomplete. Check it and try again.';
        if (S.phone.replace(/\D/g, '').length < 7) return 'Add your phone number, starting with your country code.';
        return '';
      }
    },
    {
      title: function () { return 'Anything you want me to know?'; },
      body: function () {
        var chosen = S.noneWork ? 'None of the times listed' : BLOCKS.filter(function (b) { return S.blocks.indexOf(b.id) > -1; })
          .map(function (b) { var l = localBlock(b, S.zone); return l.days + ', ' + l.hours; }).join('; ');
        var rows = [
          ['Level', { beginner: 'Complete beginner', 'few-words': 'A few words', conversational: 'Simple conversations' }[S.level]],
          ['Plan', { '2-a-week': '2 classes a week, $180 / 4 weeks', '3-a-week': '3 classes a week, $240 / 4 weeks', private: 'Private lessons', 'later-group': 'A later group at my level' }[S.plan]],
          ['Times', chosen],
          ['Contact', S.name + ' · ' + S.email + ' · ' + S.phone.trim()]
        ];
        return [
          field('su-notes', 'Optional', el('textarea', { id: 'su-notes', placeholder: "For example: my partner's family is from Bitola and I want to talk to her grandma.", oninput: function (e) { S.notes = e.target.value; } }, [S.notes])),
          el('div', { class: 'su-sum' }, rows.map(function (r) { return el('div', null, [el('span', { text: r[0] }), el('span', { text: r[1] || '' })]); })),
          el('p', { class: 'su-note', text: isAdvanced() ? 'Saving your spot puts you on my list. Nothing to pay today.' : 'By saving your spot, you confirm you want to start classes in February. Nothing to pay today.' })
        ];
      },
      ok: function () { return ''; }
    }
  ];

  /* ---------- send ---------- */
  function payload() {
    var chosen = BLOCKS.filter(function (b) { return S.blocks.indexOf(b.id) > -1; });
    var params = new URLSearchParams(location.search);
    return {
      'form-name': 'group-signup',
      name: S.name.trim(),
      email: S.email,
      phone: S.phone.trim(),
      whatsapp: S.whatsapp ? 'yes' : 'no',
      level: S.level,
      plan: S.plan,
      country: countryName(S.country),
      timezone: S.zone,
      times_their_time: S.noneWork ? 'none of these' : chosen.map(function (b) { var l = localBlock(b, S.zone); return l.days + ' ' + l.hours; }).join(' | '),
      times_skopje: S.noneWork ? 'none of these' : chosen.map(skopjeLabel).join(' | '),
      notes: S.notes.trim(),
      came_from: params.get('from') || (location.pathname.indexOf('join') > -1 ? 'join link' : 'homepage')
    };
  }
  function send(btn, err) {
    btn.disabled = true; btn.textContent = 'Sending…';
    if (window.SIGNUP_PREVIEW) { setTimeout(function () { step = TOTAL; render(); }, 400); return; }
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(payload()).toString() })
      .then(function (r) { if (!r.ok) throw new Error(r.status); step = TOTAL; render(); })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Save my spot';
        err.textContent = "That didn't go through. Check your connection and try again. If it keeps failing, message me on TikTok @macedonianwithaleksandra.";
      });
  }

  /* ---------- render ---------- */
  function go(n) { step = n; render(); var h = root.querySelector('.su-title'); if (h) h.focus({ preventScroll: true }); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  function render() {
    root.innerHTML = '';
    if (step >= TOTAL) {
      var first = S.name.trim().split(' ')[0];
      var msg = isAdvanced()
        ? (S.plan === 'private' ? "I'll message you about private lessons in the next day or two." : "I'll let you know as soon as a group at your level opens.")
        : "Next, the group picks a time that works for everyone. I'll message you by " + CLOSES + " with the time and your payment link. Nothing to pay until then.";
      root.appendChild(el('div', { class: 'su-done stack' }, [
        el('div', { class: 'big', 'aria-hidden': 'true', text: 'Ѓ' }),
        el('h2', { class: 'su-title', tabindex: '-1', text: "You're on the list" + (first ? ', ' + first : '') + '!' }),
        el('p', { text: msg }),
        el('p', { class: 'su-help', text: 'Па се гледаме! (pa se gledame, see you soon)' })
      ]));
      return;
    }
    var s = STEPS[step];
    var err = el('p', { class: 'su-err', role: 'alert' });
    var last = step === TOTAL - 1;
    var next = el('button', { type: 'button', class: 'btn', text: last ? 'Save my spot' : 'Next' });
    next.addEventListener('click', function () {
      var problem = s.ok();
      if (problem) { err.textContent = problem; return; }
      if (last) send(next, err); else go(step + 1);
    });
    var prog = el('div', { class: 'su-prog', 'aria-hidden': 'true' });
    for (var i = 0; i < TOTAL; i++) prog.appendChild(el('i', { class: i <= step ? 'on' : '' }));
    root.appendChild(el('span', { class: 'su-step', text: 'Step ' + (step + 1) + ' of ' + TOTAL }));
    root.appendChild(prog);
    root.appendChild(el('h2', { class: 'su-title', tabindex: '-1', text: s.title() }));
    s.body().forEach(function (n) { if (n) root.appendChild(n); });
    root.appendChild(err);
    root.appendChild(el('div', { class: 'su-nav' }, [
      step > 0 ? el('button', { type: 'button', class: 'su-back', text: 'Back', onclick: function () { go(step - 1); } }) : el('span'),
      next
    ]));
  }

  function boot() { root = document.getElementById('signup'); if (root) render(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
