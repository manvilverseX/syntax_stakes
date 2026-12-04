(() => {
  'use strict';

  // Elements
  const $ = (id) => document.getElementById(id);
  const recordEl = $('record');
  const diffSel = $('difficulty');
  const confMeter = $('conf-meter');
  const confBar = $('conf-bar');
  const confNum = $('conf-num');
  const patMeter = $('pat-meter');
  const patBar = $('pat-bar');
  const patNum = $('pat-num');
  const babu = $('babu');
  const babuMood = $('babu-mood');
  const questionEl = $('question');
  const retortEl = $('retort');
  const repliesEl = $('replies');
  const timerBar = $('timer-bar');
  const timerNum = $('timer-num');
  const comboEl = $('combo');
  const startScreen = $('start-screen');
  const winScreen = $('win-screen');
  const loseScreen = $('lose-screen');
  const startBtn = $('start-btn');
  const rematchBtns = document.querySelectorAll('.rematch');

  // State
  let confidence = 100;
  let patience = 100;
  let roundIdx = 0;
  let wittyStreak = 0;
  let timerId = null;
  let timeLeft = 0;
  let totalTime = 0;
  let currentQuestion = null;
  let questionsPool = [];
  let difficulty = diffSel.value;
  const DIFF = {
    easy: { time: 14, cringe: 15, timeout: 10 },
    normal: { time: 10, cringe: 20, timeout: 15 },
    hard: { time: 7, cringe: 25, timeout: 20 }
  };

  // LocalStorage
  const record = JSON.parse(localStorage.getItem('bb_record') || '{"w":0,"l":0}');
  function saveRecord() { localStorage.setItem('bb_record', JSON.stringify(record)); }
  function updateRecordDisplay() { recordEl.textContent = `Record: W ${record.w} · L ${record.l}`; }

  // Shuffle (Fisher-Yates)
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // Meters
  function updateMeters() {
    confBar.style.width = `${confidence}%`;
    confNum.textContent = confidence;
    patBar.style.width = `${patience}%`;
    patNum.textContent = patience;
  }

  // Mood
  const MOODS = {
    confident: { class: 'mood-confident', text: 'Confident' },
    nervous: { class: 'mood-nervous', text: 'Nervous' },
    panicking: { class: 'mood-panicking', text: 'Panicking' }
  };
  let currentMood = 'confident';
  function setMood(mood) {
    if (mood === currentMood) return;
    currentMood = mood;
    babu.className = ''; // reset
    babu.classList.add(MOODS[mood].class, 'bounce');
    babuMood.textContent = MOODS[mood].text;
    // replay bounce
    requestAnimationFrame(() => {
      babu.classList.remove('bounce');
      requestAnimationFrame(() => babu.classList.add('bounce'));
    });
  }
  function updateMood() {
    if (confidence > 60) setMood('confident');
    else if (confidence > 30) setMood('nervous');
    else setMood('panicking');
  }

  // Shake + flash helper
  function shakeFlash(el) {
    el.classList.remove('shake', 'flash');
    void el.offsetWidth; // reflow
    el.classList.add('shake', 'flash');
  }

  // Typewriter
  function typewriter(text, cb) {
    questionEl.textContent = '';
    let i = 0;
    function step() {
      if (i < text.length) {
        questionEl.textContent += text[i++];
        setTimeout(step, 28);
      } else if (cb) cb();
    }
    step();
  }

  // Timer
  function startTimer() {
    timeLeft = totalTime;
    timerBar.style.width = '100%';
    timerNum.textContent = timeLeft;
    clearInterval(timerId);
    timerId = setInterval(() => {
      timeLeft -= 0.1;
      if (timeLeft <= 0) {
        clearInterval(timerId);
        handleTimeout();
      } else {
        timerBar.style.width = `${(timeLeft / totalTime) * 100}%`;
        timerNum.textContent = Math.ceil(timeLeft);
      }
    }, 100);
  }

  // Start round
  function startRound() {
    retortEl.textContent = '';
    comboEl.classList.remove('show');
    repliesEl.innerHTML = '';
    if (questionsPool.length === 0) {
      questionsPool = shuffle([...window.INTERVIEW_QUESTIONS]);
    }
    currentQuestion = questionsPool.pop();
    roundIdx++;
    const replies = shuffle([...currentQuestion.replies]);
    typewriter(currentQuestion.question, () => {
      replies.forEach((r, i) => {
        const btn = document.createElement('button');
        btn.className = 'reply';
        btn.textContent = `${i + 1}. ${r.text}`;
        btn.dataset.type = r.type;
        btn.addEventListener('click', () => handleAnswer(r.type));
        repliesEl.appendChild(btn);
      });
      startTimer();
    });
  }

  // Answer handling
  function handleAnswer(type) {
    clearInterval(timerId);
    document.querySelectorAll('.reply').forEach(b => b.disabled = true);
    let retortText = currentQuestion.retort[type];
    if (type === 'witty') {
      const dmg = wittyStreak >= 2 ? 50 : 25; // streak 3 => double (since 0-indexed, 2 means 3rd)
      patience = Math.max(0, patience - dmg);
      wittyStreak++;
      if (wittyStreak >= 3) {
        comboEl.classList.add('show');
        setTimeout(() => comboEl.classList.remove('show'), 900);
      }
      shakeFlash(patMeter);
    } else if (type === 'safe') {
      patience = Math.max(0, patience - 10);
      wittyStreak = 0;
      shakeFlash(patMeter);
    } else { // cringe
      confidence = Math.max(0, confidence - DIFF[difficulty].cringe);
      wittyStreak = 0;
      shakeFlash(confMeter);
    }
    updateMeters();
    retortEl.textContent = retortText;
    updateMood();
    checkEndOrNext();
  }

  function handleTimeout() {
    document.querySelectorAll('.reply').forEach(b => b.disabled = true);
    confidence = Math.max(0, confidence - DIFF[difficulty].timeout);
    wittyStreak = 0;
    shakeFlash(confMeter);
    retortEl.textContent = 'Silence. Bold strategy.';
    updateMeters();
    updateMood();
    checkEndOrNext();
  }

  function checkEndOrNext() {
    if (patience <= 0) {
      endGame(true);
    } else if (confidence <= 0) {
      endGame(false);
    } else {
      setTimeout(startRound, 1600);
    }
  }

  function endGame(won) {
    clearInterval(timerId);
    if (won) {
      record.w++;
      winScreen.classList.add('show');
      localStorage.setItem('bb_hired', '1');
    } else {
      record.l++;
      loseScreen.classList.add('show');
    }
    saveRecord();
    updateRecordDisplay();
  }

  function restart() {
    confidence = 100;
    patience = 100;
    roundIdx = 0;
    wittyStreak = 0;
    questionsPool = [];
    updateMeters();
    setMood('confident');
    startScreen.classList.remove('show');
    winScreen.classList.remove('show');
    loseScreen.classList.remove('show');
    startRound();
  }

  // Event listeners
  startBtn.addEventListener('click', () => {
    startScreen.classList.remove('show');
    restart();
  });
  rematchBtns.forEach(btn => btn.addEventListener('click', () => {
    winScreen.classList.remove('show');
    loseScreen.classList.remove('show');
    restart();
  }));
  diffSel.addEventListener('change', () => {
    difficulty = diffSel.value;
    totalTime = DIFF[difficulty].time;
    restart();
  });
  document.addEventListener('keydown', e => {
    if (['1','2','3'].includes(e.key) && !repliesEl.classList.contains('hidden') && repliesEl.children.length) {
      const idx = parseInt(e.key, 10) - 1;
      const btn = repliesEl.children[idx];
      if (btn && !btn.disabled) btn.click();
    }
  });

  // Init
  totalTime = DIFF[difficulty].time;
  updateRecordDisplay();
  updateMeters();
  setMood('confident');
  startScreen.classList.add('show');
})();
