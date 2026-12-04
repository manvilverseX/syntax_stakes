(function () {
  'use strict';

  // ---------- CSS ----------
  const css = `
  .bb-root {
    position: fixed;
    bottom: 20px;
    left: 20px;
    z-index: 2147483100;
    width: 130px;
    pointer-events: none;
    font-family: Inter, system-ui, sans-serif;
  }
  .bb-root * { pointer-events: none; }
  .bb-wrap { pointer-events: auto; }
  .bb-bubble {
    position: absolute;
    bottom: 150px;
    left: 0;
    max-width: 240px;
    padding: 10px 14px;
    background: #fff;
    color: #0f1115;
    font-size: 13px;
    line-height: 1.4;
    border-radius: 14px;
    box-shadow: 0 8px 24px rgba(0,0,0,.15), 0 2px 6px rgba(0,0,0,.1);
    opacity: 0;
    transform: translateY(6px);
    transition: opacity .4s, transform .4s;
  }
  .bb-bubble::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 22px;
    border: 8px solid transparent;
    border-top-color: #fff;
  }
  .bb-bubble.bb-show { opacity: 1; transform: translateY(0); }
  .bb-scene {
    perspective: 600px;
    animation: bb-float 3s ease-in-out infinite;
  }
  @keyframes bb-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
  .bb-head {
    width: 92px;
    height: 76px;
    margin: 0 auto;
    border-radius: 24px;
    background: linear-gradient(160deg, #6b7078, #2a2d32);
    border: 4px solid #9aa0a8;
    box-shadow:
      inset 0 2px 4px rgba(255,255,255,.15),
      inset 0 -2px 4px rgba(0,0,0,.3),
      0 6px 18px rgba(0,0,0,.4);
    transform-style: preserve-3d;
    transform: rotateX(var(--rx, 6deg)) rotateY(var(--ry, -12deg)) rotateZ(var(--rz, 0));
    transition: transform .5s;
    position: relative;
  }
  .bb-head::before,
  .bb-head::after {
    content: '';
    position: absolute;
    top: -6px;
    width: 6px;
    height: 6px;
    background: #1a1c1f;
    border-radius: 50%;
    box-shadow: 0 -6px 0 0 #1a1c1f;
  }
  .bb-head::before { left: 20px; }
  .bb-head::after { right: 20px; }
  .bb-ear {
    position: absolute;
    top: 18px;
    width: 16px;
    height: 16px;
    background: #4a4e55;
    border-radius: 50%;
    box-shadow: inset 0 -2px 4px rgba(0,0,0,.4);
  }
  .bb-ear.l { left: -8px; }
  .bb-ear.r { right: -8px; }
  .bb-screen {
    position: absolute;
    inset: 9px;
    border-radius: 16px;
    background: #0b0c0e;
    box-shadow: inset 0 2px 6px rgba(0,0,0,.6), inset 0 -1px 2px rgba(255,255,255,.05);
    transform: translateZ(8px);
    overflow: hidden;
  }
  .bb-eye {
    position: absolute;
    top: 18px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--glow, #ffd54a);
    box-shadow: 0 0 10px var(--glow, #ffd54a);
    transition: all .4s;
  }
  .bb-eye.l { left: 16px; }
  .bb-eye.r { right: 16px; }
  .bb-mouth {
    position: absolute;
    top: 38px;
    left: 50%;
    width: 14px;
    height: 7px;
    margin-left: -7px;
    border-bottom: 3px solid var(--glow, #ffd54a);
    border-radius: 0 0 10px 10px;
    transition: all .4s;
  }
  .bb-body {
    width: 58px;
    height: 40px;
    margin: 6px auto 0;
    border-radius: 14px;
    background: #2f3237;
    position: relative;
  }
  .bb-body::before,
  .bb-body::after {
    content: '';
    position: absolute;
    top: 8px;
    width: 10px;
    height: 22px;
    background: #2f3237;
    border-radius: 6px;
  }
  .bb-body::before { left: -10px; }
  .bb-body::after { right: -10px; }
  .bb-label {
    display: inline-block;
    margin-top: 8px;
    padding: 3px 10px;
    font-size: 11px;
    font-weight: 600;
    color: #fff;
    background: #0f1115;
    border-radius: 999px;
    white-space: nowrap;
  }

  /* Moods */
  .bb-root.bb-happy { --ry: -12deg; --rx: 6deg; --rz: 0; --glow: #ffd54a; }
  .bb-root.bb-happy .bb-eye { height: 14px; border-radius: 50%; top: 18px; }
  .bb-root.bb-happy .bb-mouth { top: 38px; height: 7px; border-bottom: 3px solid var(--glow); border-top: none; border-radius: 0 0 10px 10px; }

  .bb-root.bb-bored { --ry: 28deg; --rx: 12deg; --rz: -10deg; --glow: #ffd54a; }
  .bb-root.bb-bored .bb-eye { height: 6px; top: 22px; border-radius: 0 0 8px 8px; }
  .bb-root.bb-bored .bb-mouth { top: 40px; height: 0; border: none; border-bottom: 2px solid var(--glow); border-radius: 0; }

  .bb-root.bb-missed { --ry: 0; --rx: -10deg; --rz: 0; --glow: #ffd54a; }
  .bb-root.bb-missed .bb-eye {
    background: transparent;
    box-shadow: none;
    height: 22px;
    width: 22px;
    top: 14px;
    left: 13px;
  }
  .bb-root.bb-missed .bb-eye.r { left: auto; right: 13px; }
  .bb-root.bb-missed .bb-eye::before {
    content: '♥';
    position: absolute;
    inset: 0;
    font-size: 22px;
    line-height: 22px;
    color: var(--glow);
    text-shadow: 0 0 8px var(--glow);
  }
  .bb-root.bb-missed .bb-mouth {
    top: 40px;
    width: 10px;
    height: 10px;
    margin-left: -5px;
    border: 3px solid var(--glow);
    border-radius: 50%;
    border-bottom-color: transparent;
    border-left-color: transparent;
  }

  .bb-root.bb-neutral { --ry: -6deg; --rx: 4deg; --rz: 0; }
  .bb-root.bb-neutral .bb-mouth { height: 0; border-radius: 0; top: 40px; }
  .bb-root.bb-sad { --ry: 10deg; --rx: 18deg; --rz: 4deg; --glow: #9fb4ff; }
  .bb-root.bb-sad .bb-eye { height: 9px; top: 22px; border-radius: 8px 8px 0 0; }
  .bb-root.bb-sad .bb-mouth { border-bottom: none; border-top: 3px solid var(--glow); border-radius: 10px 10px 0 0; top: 42px; }
  /* Smaller on ordinary screens so the mascot stops covering page content. */
  @media (max-width: 1440px) { .bb-root { transform: scale(.78); transform-origin: bottom left; } }
  .bb-root.bb-smug { --ry: 22deg; --rx: 6deg; --rz: 9deg; --glow: #ffd54a; }
  .bb-root.bb-smug .bb-eye { height: 8px; top: 24px; border-radius: 0 0 10px 10px; }
  .bb-root.bb-smug .bb-mouth { height: 8px; width: 22px; border-bottom: 3px solid var(--glow); border-top: none; border-radius: 0 0 14px 0; top: 38px; transform: translateX(6px) rotate(-10deg); }
  .bb-root.bb-scared { --ry: 0; --rx: -10deg; --rz: -3deg; --glow: #a3e635; }
  .bb-root.bb-scared .bb-eye { height: 18px; width: 18px; top: 16px; border-radius: 50%; }
  .bb-root.bb-scared .bb-mouth { width: 12px; height: 12px; border: 3px solid var(--glow); border-radius: 50%; left: 50%; transform: translateX(-50%); top: 38px; }
  .bb-root.bb-annoyed { --ry: -32deg; --rx: 0; --rz: 6deg; --glow: #ff6b4a; }
  .bb-root.bb-annoyed .bb-eye {
    height: 5px;
    top: 22px;
    border-radius: 2px;
  }
  .bb-root.bb-annoyed .bb-eye.l { transform: rotate(18deg); }
  .bb-root.bb-annoyed .bb-eye.r { transform: rotate(-18deg); }
  .bb-root.bb-annoyed .bb-mouth {
    top: 42px;
    height: 6px;
    border: none;
    border-top: 3px solid var(--glow);
    border-radius: 10px 10px 0 0;
  }

  /* Animations on .bb-wrap */
  .bb-wrap.bb-bounce { animation: bb-bounce .6s ease; }
  @keyframes bb-bounce { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-18px); } }
  .bb-wrap.bb-sway { animation: bb-sway 1.2s ease-in-out; }
  @keyframes bb-sway { 0%,100% { transform: rotate(0); } 25% { transform: rotate(-6deg); } 75% { transform: rotate(6deg); } }
  .bb-wrap.bb-spin { animation: bb-spin .8s ease; }
  @keyframes bb-spin { to { transform: rotateY(360deg); } }
  .bb-wrap.bb-shake { animation: bb-shake .4s ease; }
  @keyframes bb-shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
  .bb-wrap.bb-dance { animation: bb-dance 1.2s ease-in-out infinite; }
  @keyframes bb-dance {
    0%,100% { transform: translateY(0) rotate(0); }
    25% { transform: translateY(-10px) rotate(-4deg); }
    50% { transform: translateY(0) rotate(0); }
    75% { transform: translateY(-10px) rotate(4deg); }
  }

  /* Reduced motion */
  @media (prefers-reduced-motion: reduce) {
    .bb-scene, .bb-wrap.bb-dance { animation: none !important; }
    .bb-head { transition: none !important; }
    .bb-eye, .bb-mouth { transition: none !important; }
  }

  /* Responsive */
  @media (max-width: 640px) {
    .bb-root { transform: scale(0.8); transform-origin: bottom left; }
  }
  `;

  // ---------- Inject styles ----------
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // ---------- DOM Construction ----------
  function createMascot() {
    const root = document.createElement('div');
    root.className = 'bb-root';
    root.innerHTML = `
      <div class="bb-bubble" aria-live="polite"></div>
      <div class="bb-wrap">
        <div class="bb-scene">
          <div class="bb-head">
            <span class="bb-ear l"></span>
            <span class="bb-ear r"></span>
            <div class="bb-screen">
              <div class="bb-eye l"></div>
              <div class="bb-eye r"></div>
              <div class="bb-mouth"></div>
            </div>
          </div>
          <div class="bb-body"></div>
        </div>
      </div>
      <div class="bb-label"></div>
    `;
    document.body.appendChild(root);
    return {
      root,
      wrap: root.querySelector('.bb-wrap'),
      bubble: root.querySelector('.bb-bubble'),
      label: root.querySelector('.bb-label')
    };
  }

  // ---------- State ----------
  const els = createMascot();
  let currentMood = 'happy';
  let lastSay = 0;
  let pendingPriority = null;
  let pendingTimer = null;
  const lastPicked = new Map();

  // ---------- Helpers ----------
  function setMoodClass(mood) {
    els.root.className = 'bb-root bb-' + mood;
  }

  function updateLabel() {
    const hired = localStorage.getItem('bb_hired') === '1';
    const names = { happy: 'Happy', bored: 'Bored', missed: 'Missed you', annoyed: 'Annoyed', neutral: 'Neutral', sad: 'Sad', scared: 'Scared', smug: 'Smug' };
    els.label.textContent = 'Babu-bot · ' + names[currentMood] + (hired ? ' · 🏅 Employee of the Month' : '');
  }

  function triggerAnim(animClass) {
    const w = els.wrap;
    // Clear every previous mood animation (not just this one) so the new one always plays.
    w.classList.remove('bb-bounce', 'bb-sway', 'bb-spin', 'bb-shake');
    void w.offsetWidth; // reflow
    w.classList.add(animClass);
  }

  // ---------- API ----------
  function setMood(mood, anim) {
    if (!['happy', 'bored', 'missed', 'annoyed', 'neutral', 'sad', 'scared', 'smug'].includes(mood)) return;
    if (window.__bbCaged && mood !== 'scared') return; // Drop 6: stays scared until rescued
    currentMood = mood;
    setMoodClass(mood);
    updateLabel();
    const animMap = { happy: 'bb-bounce', bored: 'bb-sway', missed: 'bb-spin', annoyed: 'bb-shake', neutral: 'bb-bounce', sad: 'bb-sway', scared: 'bb-shake', smug: 'bb-sway' };
    if (anim !== false) triggerAnim(animMap[mood]);
  }

  function getMood() { return currentMood; }

  function pick(key, list) {
    if (!list.length) return '';
    const last = lastPicked.get(key);
    let idx;
    do { idx = Math.floor(Math.random() * list.length); } while (list[idx] === last && list.length > 1);
    lastPicked.set(key, list[idx]);
    return list[idx];
  }

  function say(text, priority) {
    const now = Date.now();
    if (now - lastSay < 2000) {
      if (priority) {
        pendingPriority = text;
        if (!pendingTimer) {
          pendingTimer = setTimeout(() => {
            pendingTimer = null;
            if (pendingPriority) { say(pendingPriority, true); pendingPriority = null; }
          }, 2000 - (now - lastSay));
        }
      }
      return;
    }
    lastSay = now;
    els.bubble.textContent = text;
    els.bubble.classList.add('bb-show');
    // Restart the 3 s fade for every new line, so an old timer can't hide it early.
    clearTimeout(say.hideTimer);
    say.hideTimer = setTimeout(() => els.bubble.classList.remove('bb-show'), 3000);
  }

  // ---------- Init ----------
  setMood('happy', false);
  updateLabel();
  setTimeout(() => say('Namaste! I\'m Babu-bot. I file complaints so you don\'t have to.'), 1200);

  // ---------- Expose (before announcing, so listeners find the API) ----------
  window.babuBot = {
    say,
    setMood,
    getMood,
    pick,
    wrap: els.wrap,
    root: els.root
  };
  window.dispatchEvent(new Event('babubot-ready'));
})();

// Drop 8: load the form roaster on every page that has the mascot.
['/roast.js', '/drops.js'].forEach(function (src) { var r = document.createElement('script'); r.src = src; r.defer = true; document.head.appendChild(r); });
