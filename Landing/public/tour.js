(function () {
  'use strict';

  const STEPS = [
    { path: '/', selector: '.bb-root', title: 'Meet CivicSahayak + Babu-bot', body: 'Citizens report a civic problem once; AI sends it to the right department. <b>Drop 1 · The Commentator:</b> Babu-bot, our sarcastic clerk robot, reacts to your clicks, typing, scrolling, copying and resizing. <b>Drop 7 · The Bouncer:</b> he also guards the door with a riddle for new visitors.' },
    { path: '/', selector: '[data-runaway]', title: 'One report, no forms to decode', body: 'Citizens start here. <b>Drop 1 · Runaway button:</b> try to catch "Report an issue": it dodges 3 times, then gives up. Keyboard users are never blocked.' },
    { path: '/', selector: '#categories', title: 'AI routing with deadlines', body: '9 complaint categories map to 5 departments, each with an SLA deadline. <b>Drop 2 · Mood Swings:</b> idle 15 s, switch tabs, or chase the button and Babu-bot’s 3D face turns Bored, Missed you or Annoyed.' },
    { path: '/', selector: '#time-machine', title: 'Time Machine', body: '<b>Drop 4 · Time Machine:</b> tap the ⏱ clock in the bottom-right corner and restyle the whole platform as 1999, 2010 or 2077, including Babu-bot and his lines. Every era stays usable. Next, we sign you in as a demo citizen.', login: 'citizen' },
    { path: '/citizen/', selector: '#tour-lang', title: 'Any language', body: 'Signed in as a demo citizen, no form needed. Switch the portal between English, Hindi and Kannada, and write or speak your complaint in <b>any</b> language: Gemini understands it and routes it in English for the officer.' },
    { path: '/citizen/', click: '#tour-report-btn', selector: '#tour-describe', title: 'Describe it your way', body: 'Type it like you would say it: Hinglish, Hindi, Tamil, anything. No category picking, no department lookup. The AI works out category, department and priority. <b>Drop 8 · Roast My Form:</b> watch: we just submitted it empty, so Babu-bot turned Smug and roasted it, with the fix.', onShow: () => { const f = document.querySelector('form'); if (f) f.requestSubmit(); } },
    { path: '/citizen/', click: '#tour-report-btn', selector: '#tour-photo', title: 'Photo complaints', body: 'Snap a photo of the pothole or garbage pile. The AI <b>looks at the picture</b>, writes what it sees, and uses that to classify the complaint. Babu-bot comments on the images you hover too.' },
    { path: '/citizen/', click: '#tour-report-btn', selector: '#tour-voice', title: 'Voice notes', body: 'Can’t type? Record a voice note in your own language and it is attached to the complaint. Below it, pin the exact spot on the map. Next: what the officer sees.', login: 'officer' },
    { path: '/officer/queue', selector: 'main', title: 'Officer priority queue', body: 'Signed in as a demo Sanitation officer. These complaints were classified live by Gemini: category, department, priority and AI confidence, with SLA timers and human review for low confidence.' },
    { path: '/interview.html', selector: '#start-screen', title: 'Hire or Fire', body: '<b>Drop 3 · Interview Showdown:</b> Babu-bot interviews at rival ComplainKart. Pick witty, safe or cringe replies in 10 s; combos, difficulty levels, and a saved win record that unlocks an Employee of the Month badge.' },
    { path: '/feedback.html', selector: null, title: 'Feedback Ledger', body: '<b>Drop 5 · Feedback Ledger:</b> Roman-numeral ratings become stars, Unix times become IST dates, base64 links become profile photos, and the backwards review is fixed. Babu-bot reacts to each card and his mood follows the 3.8 average.' },
    { path: '/', selector: null, title: 'Hostile Takeover', body: '<b>Drop 6 · Hostile Takeover:</b> ComplainKart is back for revenge. Press Finish and watch: the site breaks, the rival moves in and Babu-bot gets caged. Babu-bot will whisper how to rescue him. Missed any drop? The 🎯 Drops button replays all 8 at any time.', after: () => window.hostileTakeover && window.hostileTakeover.start() }
  ];

  const STORAGE_KEY = 'civic_tour_step';
  const TOKEN_KEY = 'grievance_token';
  const ROLE_KEY = 'grievance_role';
  const Z_OVERLAY = 2147483000;
  const Z_PILL = 2147482000;
  const DEMO_CREDS = {
    citizen: { email: 'citizen@demo.civic', password: 'demo-citizen-2026' },
    officer: { email: 'officer@demo.civic', password: 'demo-officer-2026' }
  };

  let currentStep = parseInt(localStorage.getItem(STORAGE_KEY), 10);
  let isActive = !isNaN(currentStep) && currentStep >= 0 && currentStep < STEPS.length;
  let overlay = null;
  let highlight = null;
  let card = null;
  let pillBtn = null;
  let resizeHandler = null;
  let keydownHandler = null;

  function removeOverlay() {
    if (overlay) {
      overlay.remove();
      overlay = null;
      highlight = null;
      card = null;
    }
    if (resizeHandler) {
      window.removeEventListener('resize', resizeHandler);
      window.removeEventListener('scroll', resizeHandler, true);
      resizeHandler = null;
    }
    if (keydownHandler) {
      document.removeEventListener('keydown', keydownHandler);
      keydownHandler = null;
    }
  }

  function createOverlay() {
    overlay = document.createElement('div');
    overlay.style.cssText = `position:fixed;inset:0;z-index:${Z_OVERLAY};pointer-events:none;`;
    document.body.appendChild(overlay);

    highlight = document.createElement('div');
    highlight.style.cssText = `position:absolute;pointer-events:none;border:2px solid #fff;border-radius:16px;box-shadow:0 0 0 9999px rgba(10,12,16,0.62);transition:left 0.15s ease,top 0.15s ease,width 0.15s ease,height 0.15s ease;`;
    overlay.appendChild(highlight);

    card = document.createElement('div');
    card.style.cssText = `position:absolute;max-width:340px;padding:20px;background:#fff;border-radius:16px;box-shadow:0 10px 40px rgba(10,12,16,0.25);font-family:Inter,system-ui,sans-serif;pointer-events:auto;z-index:1;`;
    overlay.appendChild(card);
  }

  function showPill() {
    if (pillBtn) return;
    pillBtn = document.createElement('button');
    pillBtn.textContent = 'Take the guided tour';
    pillBtn.style.cssText = `position:fixed;right:24px;bottom:24px;padding:10px 16px;background:#0f1115;color:#fff;border:none;border-radius:999px;font:500 14px Inter,system-ui,sans-serif;cursor:pointer;z-index:${Z_PILL};box-shadow:0 4px 20px rgba(10,12,16,0.2);`;
    pillBtn.addEventListener('click', startTour);
    document.body.appendChild(pillBtn);
  }

  function hidePill() {
    if (pillBtn) {
      pillBtn.remove();
      pillBtn = null;
    }
  }

  // The overlay is position:fixed, so everything here is in viewport coordinates.
  function positionHighlight(el) {
    const hs = highlight.style;
    if (!el) {
      // No target: a zero-size box whose huge shadow dims the whole screen.
      hs.left = '50%'; hs.top = '50%'; hs.width = '0px'; hs.height = '0px';
      hs.border = 'none';
      return null;
    }
    const rect = el.getBoundingClientRect();
    const pad = 8;
    hs.border = '2px solid #fff';
    hs.left = (rect.left - pad) + 'px';
    hs.top = (rect.top - pad) + 'px';
    hs.width = (rect.width + pad * 2) + 'px';
    // Tall targets (whole sections) are clipped to the screen so the card still fits.
    hs.height = Math.min(rect.height + pad * 2, window.innerHeight * 0.6) + 'px';
    return { top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2,
             bottom: rect.top - pad + parseFloat(hs.height) };
  }

  function positionCard(rect, hasElement) {
    const cardRect = card.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 12;
    let top, left;

    if (hasElement && rect.bottom - rect.top > vh * 0.4) {
      top = vh - cardRect.height - 24;
      left = (vw - cardRect.width) / 2;
    } else if (!hasElement) {
      top = (vh - cardRect.height) / 2;
      left = (vw - cardRect.width) / 2;
    } else {
      const belowTop = rect.bottom + gap;
      const aboveTop = rect.top - gap - cardRect.height;
      if (belowTop + cardRect.height <= vh) top = belowTop;
      else if (aboveTop >= 0) top = aboveTop;
      else top = vh - cardRect.height - 12;

      left = rect.left + (rect.width - cardRect.width) / 2;
      left = Math.max(12, Math.min(left, vw - cardRect.width - 12));
    }

    card.style.top = top + 'px';
    card.style.left = left + 'px';
  }

  function renderCard(step, idx) {
    const isLast = idx === STEPS.length - 1;
    const hasLogin = !!step.login;
    card.innerHTML = `
      <div style="font-size:12px;color:#9ca3af;margin-bottom:8px;">Step ${idx + 1} of ${STEPS.length}</div>
      <div style="font-size:18px;font-weight:600;color:#0f1115;margin-bottom:8px;">${step.title}</div>
      <div style="font-size:14px;color:#4b5563;line-height:1.5;margin-bottom:16px;">${step.body}</div>
      <div id="tour-error" style="font-size:13px;color:#ef4444;margin-bottom:12px;min-height:18px;"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;">
        <button id="tour-skip" style="padding:8px 12px;background:transparent;color:#6b7280;border:none;border-radius:8px;font:500 13px Inter,system-ui,sans-serif;cursor:pointer;">Skip tour</button>
        <button id="tour-back" style="padding:8px 16px;background:#f3f4f6;color:#0f1115;border:none;border-radius:8px;font:500 13px Inter,system-ui,sans-serif;cursor:pointer;${idx === 0 ? 'display:none' : ''}">Back</button>
        <button id="tour-next" style="padding:10px 20px;background:#0f1115;color:#fff;border:none;border-radius:8px;font:500 13px Inter,system-ui,sans-serif;cursor:pointer;">${isLast ? 'Finish' : 'Next'}</button>
      </div>
    `;

    card.querySelector('#tour-skip').onclick = finishTour;
    card.querySelector('#tour-back').onclick = goBack;
    card.querySelector('#tour-next').onclick = () => goNext(step);
  }

  async function goNext(step) {
    const errEl = card.querySelector('#tour-error');
    errEl.textContent = '';

    if (step.login) {
      const creds = DEMO_CREDS[step.login];
      try {
        const res = await fetch('/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(creds)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || 'Login failed');
        localStorage.setItem(TOKEN_KEY, data.access_token);
        localStorage.setItem(ROLE_KEY, data.account.role);
      } catch (e) {
        errEl.textContent = e.message;
        return;
      }
    }

    if (step.after) setTimeout(step.after, 600);
    currentStep++;
    localStorage.setItem(STORAGE_KEY, String(currentStep));
    renderStep();
  }

  function goBack() {
    currentStep--;
    localStorage.setItem(STORAGE_KEY, String(currentStep));
    renderStep();
  }

  function finishTour() {
    localStorage.removeItem(STORAGE_KEY);
    isActive = false;
    removeOverlay();
    if (location.pathname === '/') showPill();
  }

  function waitForElement(selector, timeout = 4000) {
    return new Promise(resolve => {
      const start = Date.now();
      const interval = setInterval(() => {
        const el = selector ? document.querySelector(selector) : null;
        if (el || Date.now() - start > timeout) {
          clearInterval(interval);
          resolve(el);
        }
      }, 200);
    });
  }

  async function renderStep() {
    if (!isActive || currentStep >= STEPS.length) {
      finishTour();
      return;
    }

    const step = STEPS[currentStep];

    // Compare without trailing slashes so '/officer' and '/officer/' count as the same page.
    const norm = p => p.replace(/\/+$/, '') || '/';
    if (norm(location.pathname) !== norm(step.path)) {
      location.href = step.path;
      return;
    }

    if (!overlay) createOverlay();

    let el = null;
    // Screens inside the citizen app have no URL: open them by clicking their button first.
    if (step.click && step.selector && !document.querySelector(step.selector)) {
      const btn = await waitForElement(step.click);
      if (btn) btn.click();
    }
    if (step.selector) {
      el = await waitForElement(step.selector);
    }
    if (el) {
      // Scroll once per step (not on every scroll event), then measure.
      el.scrollIntoView({ block: 'start', behavior: 'instant' });
      window.scrollBy({ top: -80, behavior: 'instant' });
    }

    const rect = positionHighlight(el);
    renderCard(step, currentStep);
    positionCard(rect, !!el);
    if (step.onShow) setTimeout(step.onShow, 2200); // live demo of the drop on this step

    if (!resizeHandler) {
      resizeHandler = () => {
        if (overlay && currentStep < STEPS.length) {
          const s = STEPS[currentStep];
          const e = s.selector ? document.querySelector(s.selector) : null;
          const r = positionHighlight(e);
          positionCard(r, !!e);
        }
      };
      window.addEventListener('resize', resizeHandler);
      window.addEventListener('scroll', resizeHandler, true);
    }

    if (!keydownHandler) {
      keydownHandler = e => { if (e.key === 'Escape') finishTour(); };
      document.addEventListener('keydown', keydownHandler);
    }
  }

  function startTour() {
    localStorage.setItem(STORAGE_KEY, '0');
    currentStep = 0;
    isActive = true;
    hidePill();
    renderStep();
  }

  function init() {
    if (isActive) {
      hidePill();
      renderStep();
    } else if (location.pathname === '/') {
      showPill();
    }
  }

  window.civicTour = { start: startTour };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
