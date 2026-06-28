let globalSpeed = 1;

function setSpeed(v) {
  globalSpeed = parseFloat(v);
  document.querySelectorAll('[id^=speed-lbl]')
    .forEach(e => e.textContent = v + '×');
}

function switchTab(name) {
  document.querySelectorAll('.tab').forEach((t, i) =>
    t.classList.toggle('active', ['semaphore','mutex','monitor'][i] === name)
  );

  document.querySelectorAll('.panel')
    .forEach(p => p.classList.remove('active'));

  document.getElementById('panel-' + name)
    .classList.add('active');
}

function delay(ms) {
  return new Promise(r => setTimeout(r, ms / globalSpeed));
}

function addLog(logId, msg, cls) {
  const log = document.getElementById(logId);
  const d = document.createElement('div');
  d.className = 'log-entry ' + (cls || 'sys');
  d.textContent = '> ' + msg;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}

function setProgress(headId, pct) {
  const head = document.getElementById(headId);
  if (head) head.style.left = Math.min(98, pct) + '%';
}