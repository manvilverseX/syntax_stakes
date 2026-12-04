(() => {
  const ACTIVE_FLAG = Symbol('takeoverActive');
  const state = { [ACTIVE_FLAG]: false, broken: [], msgIdx: 0, msgInt: null };
  const msgs = [
    "Help! ComplainKart locked me in a cage!",
    "Psst… type my name: b-a-b-u",
    "Or click the loose bolt on their banner…",
    "I don't want to work in purple!"
  ];
  const keyBuf = [];
  const rand = (a, b) => Math.random() * (b - a) + a;

  // ---------- style ----------
  const style = document.createElement('style');
  style.textContent = `
@keyframes tk-shake{0%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}100%{transform:translateX(2px)}}
@keyframes tk-tilt{0%{transform:none}100%{transform:rotate(14deg) translateY(30px)}}
@keyframes tk-crack{0%{clip-path:polygon(0% 0%,100% 0%,100% 100%,0% 100%);filter:none}100%{clip-path:polygon(0% 0%,95% 5%,100% 0%,100% 100%,5% 95%,0% 100%);filter:grayscale(1) contrast(1.2)}}
@keyframes tk-fall{0%{transform:none;opacity:1}100%{transform:rotate(30deg) translateY(120vh);opacity:0}}
@keyframes tk-slideDown{0%{top:-100%}100%{top:0}}
@keyframes tk-slideUp{0%{top:0}100%{top:-100%}}
.tk-shake,.tk-tilt,.tk-crack,.tk-fall{animation-fill-mode:both}
.tk-rev{animation-direction:reverse!important;animation-delay:0s!important;animation-duration:1s!important}
#tk-banner{position:fixed;top:-100%;left:0;width:100%;z-index:2147483100;background:#6d28d9;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:1rem;box-sizing:border-box;font-family:sans-serif;animation:tk-slideDown 0.8s forwards}
#tk-banner.tk-up{animation:tk-slideUp 0.6s forwards}
#tk-banner .brand{font-size:2rem;font-weight:bold}
#tk-banner .tagline{font-size:1rem;margin-top:.3rem}
#tk-banner .mascot{position:relative;width:60px;height:60px;background:#7e22ce}
#tk-banner .mascot::after{content:"";position:absolute;top:10px;left:10px;width:40px;height:40px;background:#a3e635;border-radius:50%}
#tk-bolt{width:10px;height:10px;background:#a3e635;border-radius:50%;cursor:pointer;position:absolute;right:1rem;bottom:1rem}
#tk-cage{position:fixed;pointer-events:none;box-sizing:border-box;background:repeating-linear-gradient(90deg,#a3e635 0 4px,transparent 4px 18px);border:4px solid #a3e635;z-index:2147483100}
`;
  document.head.appendChild(style);

  // ---------- helpers ----------
  const getBabu = cb => {
    if (window.babuBot) return cb(window.babuBot);
    window.addEventListener('babubot-ready', () => cb(window.babuBot), { once: true });
  };
  const inViewport = el => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && r.width > 40;
  };
  const isInside = (el, selector) => !!el.closest(selector);
  const addClass = (el, cls) => el.classList.add(cls);
  const removeClass = (el, cls) => el.classList.remove(cls);
  const forceReflow = el => void el.offsetWidth;

  // ---------- core ----------
  function start() {
    if (state[ACTIVE_FLAG]) return;
    state[ACTIVE_FLAG] = true;
    document.documentElement.classList.add('tk-active');

    // 1. break elements
    const bot = window.babuBot && window.babuBot.root;
    const broken = [];
    // Pick up to 6 visible, non-nested elements (never the mascot, the time machine or the tour).
    // Big, visible pieces first (headline, main button, text, images), then the rest.
    const pool = ['h1', '[data-runaway]', 'header p', 'nav', 'img', 'section > div', 'main p', 'h2', 'button']
      .flatMap(sel => Array.from(document.querySelectorAll(sel)));
    for (const el of pool) {
      if (broken.length >= 6) break;
      if ((bot && bot.contains(el)) || isInside(el, '#tk-cage,#tk-banner,#time-machine,#tour-next') || !inViewport(el)) continue;
      if (broken.some(b => b.contains(el) || el.contains(b))) continue;
      broken.push(el);
    }
    const classes = ['tk-shake','tk-tilt','tk-crack','tk-fall'];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    broken.forEach((el, i) => {
      const cls = classes[i % classes.length];
      const dur = reduced && cls === 'tk-fall' ? '0.5s' : `${rand(1.2,2)}s`;
      el.dataset.tk = cls;
      el.style.animation = `${cls} ${dur} ease ${i * 0.6}s both`;
      state.broken.push(el);
    });

    // 2. Babu says
    getBabu(b => b.say("Uh oh… something is breaking!", true));

    // 3. after ~5.5s banner & cage
    setTimeout(() => {
      if (!state[ACTIVE_FLAG]) return; // rescued before the rival arrived
      // banner
      const banner = document.createElement('div');
      banner.id = 'tk-banner';
      banner.innerHTML = `
        <div>
          <div class="brand">ComplainKart</div>
          <div class="headline">Don't worry, we fixed it.</div>
          <div class="tagline">ComplainKart: because Babu-bot couldn't file a form if it was stapled to him.</div>
        </div>
        <div style="display:flex;align-items:center;gap:12px"><div class="mascot"></div><div style="background:#a3e635;color:#1a1033;padding:8px 12px;border-radius:12px;font-weight:600;font-size:.9rem">Inspector Redtape: "Your robot is in our custody now."</div></div>
        <div id="tk-bolt" title="loose bolt"></div>
      `;
      document.body.appendChild(banner);
      banner.addEventListener('click', e => {
        if (e.target.id === 'tk-bolt') rescue();
      });

      // cage
      getBabu(b => {
        const r = b.root.getBoundingClientRect();
        const cage = document.createElement('div');
        cage.id = 'tk-cage';
        cage.style.left = `${r.left - 10}px`;
        cage.style.top = `${r.top - 10}px`;
        cage.style.width = `${r.width + 20}px`;
        cage.style.height = `${r.height + 20}px`;
        cage.innerHTML = `<div style="position:absolute;right:4px;top:-24px;font-size:1.5rem;">🔒</div>`;
        document.body.appendChild(cage);
        window.__bbCaged = true;
        b.setMood('scared');
        state.msgInt = setInterval(() => {
          b.say(msgs[state.msgIdx % msgs.length], true);
          state.msgIdx++;
        }, 4500);
      });
    }, 5500);
  }

  function rescue() {
    if (!state[ACTIVE_FLAG]) return;
    state[ACTIVE_FLAG] = false;

    // reverse broken elements
    // Same keyframes played backwards: everything flies back into place.
    state.broken.forEach(el => {
      const cls = el.dataset.tk;
      el.style.animation = 'none';
      forceReflow(el);
      el.style.animation = `${cls} 1s ease 0s both`;
      el.style.animationDirection = 'reverse';
      setTimeout(() => { el.style.animation = ''; delete el.dataset.tk; }, 1100);
    });
    state.broken = [];

    // banner up & remove
    const banner = document.getElementById('tk-banner');
    if (banner) {
      banner.classList.add('tk-up');
      banner.addEventListener('animationend', () => banner.remove(), { once: true });
    }

    // cage remove
    const cage = document.getElementById('tk-cage');
    if (cage) cage.remove();
    clearInterval(state.msgInt);
    window.__bbCaged = false;

    // Babu happy
    getBabu(b => {
      b.setMood('happy');
      b.say("Freedom! Thank you, citizen. The site is back to normal.", true);
    });

    document.documentElement.classList.remove('tk-active');
    sessionStorage.setItem('civic_takeover_done', '1');
  }

  // ---------- triggers ----------
  // auto start
  if (location.pathname === '/' && !sessionStorage.getItem('civic_takeover_done') && !localStorage.getItem('civic_tour_step')) {
    // Wait until the visitor is past the Drop 7 bouncer before the countdown matters.
    const autoStart = () => (document.getElementById('bouncer') ? setTimeout(autoStart, 5000) : start());
    setTimeout(autoStart, rand(30000, 60000));
  }

  // key buffer
  document.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase();
    if (k.length === 1 && /[a-z]/.test(k)) {
      keyBuf.push(k);
      if (keyBuf.length > 4) keyBuf.shift();
      if (keyBuf.join('') === 'babu') rescue();
    }
  });

  // expose API
  window.hostileTakeover = { start, rescue };
})();
