// script.js
// Crush Calculator — deterministic score based on names, with history & share

// ===== helpers =====
function sanitize(s){ return (s||'').trim(); }
function nameHash(a,b){
  // simple deterministic hash from two names
  const str = (a + '|' + b).toLowerCase();
  let h = 0;
  for(let i=0;i<str.length;i++){
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}
function percentFromHash(h){
  // map to 0..100
  return (h % 101);
}
function messageForScore(p){
  if(p >= 90) return ["Sungguh takdir — cocok banget! 💘","Langsung ajak keluar, jangan dilewatkan!"];
  if(p >= 75) return ["Kecocokan tinggi — bisa jadi cerita indah.","Jaga komunikasi, itu kunci."];
  if(p >= 50) return ["Ada chemistry — coba deketin lebih halus.","Beri sinyal yang ramah dan tulus."];
  if(p >= 30) return ["Sedikit ada peluang — pelan-pelan aja.","Bangun kepercayaan dulu, tempoan santai. 🤝"];
  return ["Wah, mungkin bukan jodoh sekarang 😅","Tetap jadi teman baik — yang terbaik bisa datang kapan saja."];
}
function timeNow(){
  return new Date().toLocaleString();
}

// ===== DOM =====
const nameAEl = document.getElementById('nameA');
const nameBEl = document.getElementById('nameB');
const calcBtn = document.getElementById('calcBtn');
const clearBtn = document.getElementById('clearBtn');
const resultBox = document.getElementById('resultBox');
const resultActions = document.getElementById('resultActions');
const shareBtn = document.getElementById('shareBtn');
const saveBtn = document.getElementById('saveBtn');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');

const THEME_KEY = 'crush_theme';
const HISTORY_KEY = 'crush_history';

// ===== state =====
let lastResult = null;
let history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');

// ===== rendering helpers =====
function showResult(nameA,nameB,score){
  resultBox.classList.remove('empty');
  resultBox.innerHTML = '';
  const msg = messageForScore(score);
  const title = document.createElement('p');
  title.innerHTML = `<strong>${nameA}</strong> & <strong>${nameB}</strong>`;
  const scoreEl = document.createElement('div');
  scoreEl.className = 'score';
  scoreEl.textContent = `${score}%`;
  const text = document.createElement('p');
  text.textContent = msg[0];
  const sub = document.createElement('p');
  sub.className = 'muted';
  sub.textContent = msg[1];
  resultBox.appendChild(title);
  resultBox.appendChild(scoreEl);
  resultBox.appendChild(text);
  resultBox.appendChild(sub);
  document.querySelector('.result-card').classList.add('show');
  lastResult = { nameA, nameB, score, msg: msg[0], time: timeNow() };
  resultActions.hidden = false;
}
function resetResult(){
  resultBox.className = 'result empty';
  resultBox.innerHTML = `<p class="hint">Hasil akan muncul di sini setelah kamu tekan <strong>“Cek Kecocokan”</strong>.</p>`;
  resultActions.hidden = true;
  lastResult = null;
  document.querySelector('.result-card').classList.remove('show');
}
function renderHistory(){
  historyList.innerHTML = '';
  if(!history.length){
    historyList.innerHTML = '<p class="muted">Belum ada riwayat — cek seseorang dulu!</p>';
    return;
  }
  history.slice().reverse().forEach((h, idx) => {
    const el = document.createElement('div');
    el.className = 'history-item';
    el.innerHTML = `<div>
        <div class="names">${h.nameA} ♥ ${h.nameB}</div>
        <div class="meta">${h.score}% — ${h.time}</div>
      </div>
      <div class="meta">${h.msg}</div>`;
    historyList.appendChild(el);
  });
}

// ===== actions =====
calcBtn.addEventListener('click', ()=>{
  const a = sanitize(nameAEl.value);
  const b = sanitize(nameBEl.value);
  if(!a || !b){
    alert('Isi kedua nama dulu ya :)');
    return;
  }
  if(a.toLowerCase() === b.toLowerCase()){
    // playful special
    const score = 100;
    showResult(a, b, score);
    return;
  }
  const h = nameHash(a,b);
  const score = percentFromHash(h);
  showResult(a,b,score);
});

clearBtn.addEventListener('click', ()=>{
  nameAEl.value = '';
  nameBEl.value = '';
  resetResult();
});

// share to WhatsApp
shareBtn.addEventListener('click', ()=>{
  if(!lastResult) return;
  const text = `Crush Calculator 💘\n${lastResult.nameA} & ${lastResult.nameB}\nSkor: ${lastResult.score}%\n${lastResult.msg}\nCek juga: (masukkan link webmu)`;
  const url = `https://wa.me/6283872085586text=halo^_^{encodeURIComponent(makasi yaaa)}`;
  window.open(url,'_blank');
});

// save to local history
saveBtn.addEventListener('click', ()=>{
  if(!lastResult) return;
  history.push(lastResult);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  renderHistory();
  alert('Tersimpan di riwayat lokal 💾');
});

// clear history
clearHistoryBtn.addEventListener('click', ()=>{
  if(!confirm('Hapus semua riwayat lokal?')) return;
  history = [];
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});

// init render
renderHistory();
resetResult();

// ==== theme toggle ====
const themeToggle = document.getElementById('themeToggle');
function applySavedTheme(){
  const t = localStorage.getItem(THEME_KEY) || 'light';
  if(t === 'dark') document.body.classList.add('dark'), themeToggle.textContent = '☀️';
  else document.body.classList.remove('dark'), themeToggle.textContent = '🌙';
}
themeToggle.addEventListener('click', ()=>{
  document.body.classList.toggle('dark');
  const now = document.body.classList.contains('dark') ? 'dark' : 'light';
  localStorage.setItem(THEME_KEY, now);
  themeToggle.textContent = now === 'dark' ? '☀️' : '🌙';
});
applySavedTheme();