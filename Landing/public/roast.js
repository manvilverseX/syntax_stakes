// Drop 8 · Roast My Form: every validation error is a roast AND a fix, delivered by Babu-bot.
(function () {
  'use strict';
  var COMPLIMENTS = [
    "Chef's kiss. That's a complaint an officer can actually act on.",
    'Flawless paperwork. The clerk in me is weeping with joy.',
    'Clear, complete, correct. You should be running this department.'
  ];
  var lastCompliment = -1;

  function isTracking(el) {
    var hint = ((el.placeholder || '') + ' ' + (el.name || '') + ' ' + (el.id || '')).toLowerCase();
    return hint.indexOf('grv') >= 0 || hint.indexOf('tracking') >= 0;
  }
  function isEmail(el) {
    return el.type === 'email' || /email/i.test((el.name || '') + (el.id || '') + (el.autocomplete || ''));
  }

  // Returns the roast for the FIRST rule this field breaks, or null if it is fine.
  function check(el) {
    var v = (el.value || '').trim();
    var required = el.required || el.getAttribute('aria-required') === 'true' || el.tagName === 'TEXTAREA';
    if (!v) return required
      ? 'Empty? Bold strategy. The pothole won’t describe itself. Type at least one sentence.'
      : null;
    if (isEmail(el) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))
      return 'That’s not an email, that’s a cry for help. Try name@example.com.';
    if (el.type === 'tel' && v.replace(/\D/g, '').length !== 10)
      return 'That phone number has fewer digits than our roads have potholes. Use 10 digits, like 9876543210.';
    if (isTracking(el) && !/^GRV-\d{5}$/i.test(v))
      return 'That’s not a tracking ID, that’s a password to nowhere. It looks like GRV-40577.';
    if (el.type === 'password' && v.length < 8)
      return 'A password shorter than a chai order? Use at least 8 characters.';
    var min = el.tagName === 'TEXTAREA' ? Math.max(15, el.minLength || 0) : (el.minLength > 0 ? el.minLength : 0);
    if (min && v.length < min)
      return '“' + v.slice(0, 20) + '”? Even a tweet tries harder. Add where, what and since when (' + min + '+ characters).';
    var max = el.maxLength > 0 ? el.maxLength : (el.tagName === 'TEXTAREA' ? 2000 : 0);
    if (max && v.length > max)
      return 'This is a complaint, not a novel. Keep it under ' + max + ' characters.';
    if (el.type === 'number') {
      var n = Number(v), lo = el.min !== '' ? Number(el.min) : -Infinity, hi = el.max !== '' ? Number(el.max) : Infinity;
      if (isNaN(n) || n < lo || n > hi)
        return v + '? That number is as out of range as our bus timings. Pick between ' + el.min + ' and ' + el.max + '.';
    }
    if (el.type === 'date') {
      var today = new Date(); today.setHours(0, 0, 0, 0);
      if (new Date(v) < today) return 'That date is in the past. Even our Time Machine can’t fix things retroactively. Pick today or later.';
    }
    return null;
  }

  function fields(form) {
    return Array.prototype.filter.call(form.querySelectorAll('input, textarea'), function (el) {
      return !el.disabled && el.offsetParent !== null && ['hidden', 'file', 'checkbox', 'radio', 'submit', 'button'].indexOf(el.type) < 0;
    });
  }

  function mark(el, bad) {
    el.style.outline = bad ? '2px solid #ef4444' : '';
    el.style.outlineOffset = bad ? '2px' : '';
    if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }

  // Capture phase on window runs before React's own submit handler, so a roast can stop a bad submit.
  window.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.tagName !== 'FORM') return;
    var bot = window.babuBot;
    var list = fields(form), firstBad = null, roast = null;
    list.forEach(function (el) {
      var r = check(el);
      mark(el, !!r);
      if (r && !firstBad) { firstBad = el; roast = r; }
    });
    if (firstBad) {
      e.preventDefault();
      e.stopImmediatePropagation();
      firstBad.focus();
      if (bot) { bot.setMood('smug'); bot.say(roast, true); }
    } else if (bot && list.length) {
      var i; do { i = Math.floor(Math.random() * COMPLIMENTS.length); } while (i === lastCompliment && COMPLIMENTS.length > 1);
      lastCompliment = i;
      bot.setMood('happy');
      bot.say(COMPLIMENTS[i], true);
    }
  }, true);

  // Fixing a field clears its red outline; once nothing is wrong, the smugness fades.
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute('aria-invalid') === 'true' && !check(el)) {
      mark(el, false);
      var form = el.form;
      if (form && !form.querySelector('[aria-invalid="true"]') && window.babuBot && window.babuBot.getMood() === 'smug') {
        window.babuBot.setMood('happy');
      }
    }
  }, true);

  // Our roasts replace the browser's own pop-up validation.
  function quietForms() { Array.prototype.forEach.call(document.forms, function (f) { f.noValidate = true; }); }
  quietForms();
  new MutationObserver(quietForms).observe(document.documentElement, { childList: true, subtree: true });
})();
