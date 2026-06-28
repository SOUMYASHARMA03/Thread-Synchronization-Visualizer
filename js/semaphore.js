// semaphore.js
// Simulates a counting semaphore with max=2 and 3 competing threads.

const SEMA_MAX = 2;

const sema = (() => {
  let running = false, step = 0;

  // Each step describes the full UI state at that point in the simulation.
  // t1/t2/t3: [leftPct, widthPct, label, isBlocked]
  const steps = [
    {
      pct: 0, log: ['sys', 'Simulation start — semaphore(2)'],
      sema: 2,
      t1: [0, 18, 'T1', false], t2: [0, 18, 'T2', false], t3: [0, 18, 'T3', false]
    },
    {
      pct: 8, log: ['t1', 'T1: acquire() -> permits=1'],
      sema: 1,
      t1: [5, 28, 'T1 >', false], t2: [0, 18, 'T2', false], t3: [0, 18, 'T3', false]
    },
    {
      pct: 16, log: ['t2', 'T2: acquire() -> permits=0'],
      sema: 0,
      t1: [5, 28, 'T1 >', false], t2: [5, 28, 'T2 >', false], t3: [0, 18, 'T3', false]
    },
    {
      pct: 24, log: ['t3', 'T3: acquire() -> BLOCKED (permits=0)'],
      sema: 0,
      t1: [5, 28, 'T1 >', false], t2: [5, 28, 'T2 >', false], t3: [2, 18, 'T3', true]
    },
    {
      pct: 40, log: ['t1', 'T1: working in critical section...'],
      sema: 0,
      t1: [20, 50, 'T1 [CS]', false], t2: [20, 35, 'T2 [CS]', false], t3: [2, 18, 'T3', true]
    },
    {
      pct: 55, log: ['t1', 'T1: release() -> permits=1; T3 unblocked'],
      sema: 1,
      t1: [62, 25, 'T1', false], t2: [20, 35, 'T2 [CS]', false], t3: [5, 28, 'T3 >', false]
    },
    {
      pct: 68, log: ['t3', 'T3: acquire() -> permits=0'],
      sema: 0,
      t1: [62, 25, 'T1', false], t2: [20, 35, 'T2 [CS]', false], t3: [20, 45, 'T3 [CS]', false]
    },
    {
      pct: 78, log: ['t2', 'T2: release() -> permits=1'],
      sema: 1,
      t1: [62, 25, 'T1', false], t2: [68, 20, 'T2', false], t3: [20, 45, 'T3 [CS]', false]
    },
    {
      pct: 90, log: ['t3', 'T3: release() -> permits=2'],
      sema: 2,
      t1: [62, 25, 'T1', false], t2: [68, 20, 'T2', false], t3: [78, 18, 'T3', false]
    },
    {
      pct: 98, log: ['sys', 'All threads done. Semaphore fully released.'],
      sema: 2,
      t1: [88, 10, 'T1', false], t2: [88, 10, 'T2', false], t3: [88, 10, 'T3', false]
    },
  ];

  function applyStep(i) {
    const s = steps[i];
    setProgress('sema-head', s.pct);

    const setThread = (id, conf) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.style.left  = conf[0] + '%';
      el.style.width = conf[1] + '%';
      el.textContent = conf[2];
      const base = id.includes('t1') ? 't1-color'
                 : id.includes('t2') ? 't2-color'
                 : 't3-color';
      el.className = 'thread-block ' + base + (conf[3] ? ' waiting-stripe' : '');
    };

    setThread('sema-t1', s.t1);
    setThread('sema-t2', s.t2);
    setThread('sema-t3', s.t3);

    const countEl = document.getElementById('sema-count');
    if (countEl) countEl.textContent = s.sema;

    const bar = document.getElementById('sema-bar');
    if (bar) {
      bar.style.width      = (s.sema / SEMA_MAX * 100) + '%';
      bar.style.background = s.sema === 0 ? '#E24B4A'
                           : s.sema === SEMA_MAX ? '#378ADD'
                           : '#EF9F27';
    }

    if (s.log) addLog('sema-log', s.log[1], s.log[0]);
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
      document.getElementById('sema-log').innerHTML = '';
    }
  };
})();
