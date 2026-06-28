// monitor.js
// Simulates a monitor (mutex + condition variables) via producer/consumer.

const mon = (() => {
  let running = false, step = 0, signals = 0;

  // Buffer items use simple labels instead of emoji for reliability
  const bufLabels = { 0: '[A]', 1: '[B]', 2: '[C]', 3: '[D]', 4: '[E]' };

  // pW / cW = producer/consumer is waiting on a condition variable
  // notfull / notempty = arrays of thread names blocked on that condition
  // sig: true = increment signal counter at this step
  const steps = [
    {
      pct: 0, log: ['sys', 'Simulation start — monitor, buffer cap=3'],
      lock: false, owner: '-', buf: [],
      pW: false, cW: false, notfull: [], notempty: []
    },
    {
      pct: 8, log: ['t1', 'Producer: acquire monitor lock'],
      lock: true, owner: 'P', buf: [],
      pW: false, cW: false, notfull: [], notempty: []
    },
    {
      pct: 18, log: ['t1', 'Producer: buffer empty — produce item A'],
      lock: true, owner: 'P', buf: [0],
      pW: false, cW: false, notfull: [], notempty: []
    },
    {
      pct: 26, log: ['t2', 'Consumer: waiting for lock (Producer holds)'],
      lock: true, owner: 'P', buf: [0],
      pW: false, cW: true, notfull: [], notempty: []
    },
    {
      pct: 36, log: ['t1', 'Producer: produce item B; signal(notEmpty)'],
      lock: true, owner: 'C', buf: [0, 1],
      pW: false, cW: false, notfull: [], notempty: [], sig: true
    },
    {
      pct: 46, log: ['t2', 'Consumer: lock acquired; consume item A'],
      lock: true, owner: 'C', buf: [1],
      pW: false, cW: false, notfull: [], notempty: []
    },
    {
      pct: 54, log: ['t1', 'Producer: lock acquired; produce item C'],
      lock: true, owner: 'P', buf: [1, 2],
      pW: false, cW: false, notfull: [], notempty: []
    },
    {
      pct: 64, log: ['t1', 'Producer: produce item D — buffer full'],
      lock: true, owner: 'P', buf: [1, 2, 3],
      pW: false, cW: false, notfull: [], notempty: []
    },
    {
      pct: 72, log: ['t1', 'Producer: buffer full -> wait(notFull)'],
      lock: true, owner: 'C', buf: [1, 2, 3],
      pW: true, cW: false, notfull: ['P'], notempty: []
    },
    {
      pct: 80, log: ['t2', 'Consumer: consume item B; signal(notFull)'],
      lock: true, owner: 'P', buf: [2, 3],
      pW: false, cW: false, notfull: [], notempty: [], sig: true
    },
    {
      pct: 90, log: ['t1', 'Producer: resumed; produce item E'],
      lock: true, owner: 'P', buf: [2, 3, 4],
      pW: false, cW: false, notfull: [], notempty: []
    },
    {
      pct: 98, log: ['sys', 'Bounded-buffer pattern complete.'],
      lock: false, owner: '-', buf: [],
      pW: false, cW: false, notfull: [], notempty: []
    },
  ];

  function applyStep(i) {
    const s = steps[i];
    setProgress('mon-head', s.pct);

    // Producer thread block
    const prod = document.getElementById('mon-prod');
    if (prod) {
      prod.style.left  = (s.pW ? 2 : (s.lock && s.owner === 'P' ? 15 : 65)) + '%';
      prod.style.width = (s.lock && s.owner === 'P' && !s.pW ? 30 : 20) + '%';
      prod.textContent = s.pW ? 'P (wait)' : 'P';
      prod.className   = 'thread-block t1-color' + (s.pW ? ' waiting-stripe' : '');
    }

    // Consumer thread block
    const cons = document.getElementById('mon-cons');
    if (cons) {
      cons.style.left  = (s.cW ? 2 : (s.lock && s.owner === 'C' ? 15 : 65)) + '%';
      cons.style.width = (s.lock && s.owner === 'C' && !s.cW ? 30 : 20) + '%';
      cons.textContent = s.cW ? 'C (wait)' : 'C';
      cons.className   = 'thread-block t2-color' + (s.cW ? ' waiting-stripe' : '');
    }

    // Monitor lock display
    const monIcon  = document.getElementById('mon-icon');
    const monState = document.getElementById('mon-mutex-state');
    const monOwner = document.getElementById('mon-owner');
    if (monIcon)  monIcon.textContent  = s.lock ? '\uD83D\uDD12' : '\uD83D\uDD13';
    if (monState) monState.textContent = s.lock ? 'Locked' : 'Unlocked';
    if (monOwner) monOwner.textContent = s.owner;

    // Buffer slots
    for (let k = 0; k < 3; k++) {
      const slot = document.getElementById('buf' + k);
      if (!slot) continue;
      const val = s.buf[k];
      slot.textContent       = val !== undefined ? bufLabels[val] : '';
      slot.style.background  = val !== undefined ? '#dbeeff' : '';
      slot.style.fontSize    = '12px';
      slot.style.fontWeight  = '500';
      slot.style.color       = '#185FA5';
    }

    const bufCount = document.getElementById('buf-count');
    if (bufCount) bufCount.textContent = s.buf.length;

    // Condition variable queues
    const nfEl = document.getElementById('cond-notfull');
    if (nfEl) {
      nfEl.innerHTML = s.notfull
        .map(t => `<div class="cond-thread" style="background:#B5D4F4;color:#0C447C">${t}</div>`)
        .join('');
    }
    const nfTxt = document.getElementById('notfull-txt');
    if (nfTxt) nfTxt.textContent = s.notfull.length ? '<- waiting' : '';

    const neEl = document.getElementById('cond-notempty');
    if (neEl) {
      neEl.innerHTML = s.notempty
        .map(t => `<div class="cond-thread" style="background:#9FE1CB;color:#085041">${t}</div>`)
        .join('');
    }
    const neTxt = document.getElementById('notempty-txt');
    if (neTxt) neTxt.textContent = s.notempty.length ? '<- waiting' : '';

    // Signal counter
    if (s.sig) {
      signals++;
      const sc = document.getElementById('signal-count');
      if (sc) sc.textContent = signals;
    }

    if (s.log) addLog('mon-log', s.log[1], s.log[0]);
  }

  async function run() {
    while (running && step < steps.length) {
      applyStep(step++);
      if (step < steps.length) await delay(900);
    }
    if (step >= steps.length) running = false;
  }

  return {
    start() { if (!running) { running = true; run(); } },
    pause() { running = false; },
    reset() {
      running = false;
      step = 0;
      signals = 0;
      const sc = document.getElementById('signal-count');
      if (sc) sc.textContent = '0';
      applyStep(0);
      document.getElementById('mon-log').innerHTML = '';
    }
  };
})();
