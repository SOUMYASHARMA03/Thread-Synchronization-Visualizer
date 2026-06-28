// mutex.js
// Simulates a mutex lock with 2 threads and a visible critical section.

const mutx = (() => {
  let running = false, step = 0;

  // t1/t2: [leftPct, widthPct, label, isBlocked]
  // cs: null | 'T1' | 'T2'   — which thread is currently in the critical section
  const steps = [
    {
      pct: 0, log: ['sys', 'Simulation start — mutex unlocked'],
      lock: false, owner: '-',
      t1: [0, 18, 'T1', false], t2: [0, 18, 'T2', false], cs: null
    },
    {
      pct: 10, log: ['t1', 'T1: lock() -> acquired'],
      lock: true, owner: 'T1',
      t1: [5, 25, 'T1 >', false], t2: [0, 18, 'T2', false], cs: 'T1'
    },
    {
      pct: 20, log: ['t2', 'T2: lock() -> BLOCKED (T1 owns)'],
      lock: true, owner: 'T1',
      t1: [5, 25, 'T1 >', false], t2: [2, 18, 'T2', true], cs: 'T1'
    },
    {
      pct: 40, log: ['t1', 'T1: executing critical section...'],
      lock: true, owner: 'T1',
      t1: [20, 45, 'T1 [CS]', false], t2: [2, 18, 'T2', true], cs: 'T1'
    },
    {
      pct: 60, log: ['t1', 'T1: unlock() -> T2 wakes'],
      lock: true, owner: 'T2',
      t1: [72, 18, 'T1', false], t2: [5, 28, 'T2 >', false], cs: 'T2'
    },
    {
      pct: 72, log: ['t2', 'T2: lock() -> acquired'],
      lock: true, owner: 'T2',
      t1: [72, 18, 'T1', false], t2: [20, 45, 'T2 [CS]', false], cs: 'T2'
    },
    {
      pct: 88, log: ['t2', 'T2: unlock() -> mutex free'],
      lock: false, owner: '-',
      t1: [72, 18, 'T1', false], t2: [78, 18, 'T2', false], cs: null
    },
    {
      pct: 98, log: ['sys', 'Both threads completed safely.'],
      lock: false, owner: '-',
      t1: [88, 10, 'T1', false], t2: [88, 10, 'T2', false], cs: null
    },
  ];

  function applyStep(i) {
    const s = steps[i];
    setProgress('mutx-head', s.pct);

    const setThread = (id, conf, colorClass) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.left  = conf[0] + '%';
      el.style.width = conf[1] + '%';
      el.textContent = conf[2];
      el.className   = 'thread-block ' + colorClass + (conf[3] ? ' waiting-stripe' : '');
    };

    setThread('mutx-t1', s.t1, 't1-color');
    setThread('mutx-t2', s.t2, 't2-color');

    const icon  = document.getElementById('mutex-icon');
    const state = document.getElementById('mutex-state');
    const owner = document.getElementById('mutex-owner');
    if (icon)  icon.textContent  = s.lock ? '\uD83D\uDD12' : '\uD83D\uDD13';  // 🔒 / 🔓
    if (state) state.textContent = s.lock ? 'Locked' : 'Unlocked';
    if (owner) owner.textContent = s.owner;

    // Critical-section zone
    const csThread = document.getElementById('cs-thread');
    const csLabel  = document.getElementById('cs-label');
    const csZone   = document.getElementById('cs-zone');

    if (s.cs && csThread && csLabel && csZone) {
      csThread.style.display     = 'flex';
      csLabel.style.display      = 'none';
      csThread.textContent       = s.cs + ' in CS';
      csThread.style.background  = s.cs === 'T1' ? '#B5D4F4' : '#9FE1CB';
      csThread.style.color       = s.cs === 'T1' ? '#0C447C'  : '#085041';
      csZone.style.borderColor   = s.cs === 'T1' ? '#378ADD'  : '#1D9E75';
    } else if (csThread && csLabel && csZone) {
      csThread.style.display   = 'none';
      csLabel.style.display    = '';
      csLabel.textContent      = 'empty';
      csZone.style.borderColor = '#bbb';
    }

    if (s.log) addLog('mutx-log', s.log[1], s.log[0]);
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
      applyStep(0);
      document.getElementById('mutx-log').innerHTML = '';
    }
  };
})();
