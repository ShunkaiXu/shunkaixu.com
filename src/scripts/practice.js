/* Practice room: time each section of a piece, and climb a tempo ladder to its target.
   Ported from the standalone demo. Sound follows the site's Sound switch. */
import { Sound } from './site.js';

/* ---------- data ---------- */
const KEY = 'practice-room-v1';
/* storage can be blocked (sandboxed previews, private browsing): keep working, just without saving */
const store = (() => { try { const k = '__t'; localStorage.setItem(k, 1); localStorage.removeItem(k); return localStorage; } catch { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; } })();
const seed = () => ({
  sections: [
    { id: 'a', label: 'Opening', bars: '1–4',   n: 4,  secs: 0, bpm: 60, target: 72 },
    { id: 'b', label: 'Part 2',      bars: '5–21',  n: 17, secs: 0, bpm: 56, target: 72 },
    { id: 'c', label: 'Part 3',       bars: '22–30', n: 9,  secs: 0, bpm: 52, target: 72 },
    { id: 'd', label: 'Part 4',   bars: '31–38', n: 8,  secs: 0, bpm: 48, target: 72 },
    { id: 'e', label: 'Ending',      bars: '39–42', n: 4,  secs: 0, bpm: 60, target: 66 },
  ],
  active: null,
  day: { date: today(), spans: [] },   // [startMs, endMs, sectionId]
  todaySecs: {},                        // section id -> seconds today
});
function today() { return new Date().toLocaleDateString('en-CA'); }
let S = load();
function load() {
  try { const s = JSON.parse(store.getItem(KEY)); if (s && s.sections) { if (s.day.date !== today()) { s.day = { date: today(), spans: [] }; s.todaySecs = {}; } return s; } } catch {}
  return seed();
}
const save = () => store.setItem(KEY, JSON.stringify(S));
const $ = id => document.getElementById(id);
if (!$('strip')) throw 0; // not on this page
const sec = id => S.sections.find(s => s.id === id);
const fmt = t => { t = Math.floor(t); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`; };
const STEP = 4;

/* ---------- timer ---------- */
let running = false, last = 0, spanStart = 0;
function tick() {
  if (!running) return;
  const now = performance.now(), dt = (now - last) / 1000; last = now;
  const s = sec(S.active); s.secs += dt; S.todaySecs[s.id] = (S.todaySecs[s.id] || 0) + dt;
  render(false);
}
setInterval(tick, 250);
setInterval(() => running && save(), 2000);

function start() {
  if (!S.active || running) return;
  running = true; last = performance.now(); spanStart = Date.now();
  render(true);
}
function stop() {
  if (!running) return;
  tick(); running = false;
  if (Date.now() - spanStart > 3000) S.day.spans.push([spanStart, Date.now(), S.active]);
  metro.stop(); save(); render(true);
}
function pick(id) {
  if (S.active === id) { running ? stop() : start(); return; }
  const was = running; if (was) stop();
  S.active = id; save();
  requestAnimationFrame(() => document.querySelector(`.pr-seg[data-id="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' }));
  if (was) start(); else render(true);
}
function next() {
  const i = S.sections.findIndex(s => s.id === S.active);
  pick(S.sections[(i + 1) % S.sections.length].id);
}

/* ---------- metronome: Web Audio, scheduled ahead so it never drifts ---------- */
const metro = {
  ctx: null, on: false, nextT: 0, beat: 0, timer: 0, queue: [],
  init() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); },
  click(t, accent) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.frequency.value = accent ? 1568 : 1046; o.type = 'triangle';
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.3, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + 0.07);
  },
  start() {
    if (!Sound.on) document.getElementById('sound')?.click(); // the click needs the site's sound on
    this.init(); this.on = true; this.beat = 0; this.nextT = this.ctx.currentTime + 0.08;
    this.timer = setInterval(() => {
      const bpm = sec(S.active)?.bpm || 60;
      while (this.nextT < this.ctx.currentTime + 0.12) {
        this.click(this.nextT, this.beat % 4 === 0); this.queue.push([this.nextT, this.beat % 4]);
        this.nextT += 60 / bpm; this.beat++;
      }
    }, 25);
    render(true);
  },
  stop() { this.on = false; clearInterval(this.timer); this.queue = []; document.querySelectorAll('.pr-beat i').forEach(i => i.classList.remove('hit')); render(true); },
};
(function pulse() {
  if (metro.on && metro.ctx) {
    const now = metro.ctx.currentTime;
    while (metro.queue.length && metro.queue[0][0] <= now) {
      const [, b] = metro.queue.shift();
      document.querySelectorAll('.pr-beat i').forEach((i, k) => i.classList.toggle('hit', k === b));
    }
  }
  requestAnimationFrame(pulse);
})();

/* ---------- tempo ladder ---------- */
let note = '';
const NEED = 3;
function clean() {
  const s = sec(S.active); if (!s) return;
  s.miss = 0;
  if (s.bpm >= s.target) { note = 'At tempo. Keep it clean here.'; save(); render(true); return; }
  s.streak = (s.streak || 0) + 1;
  if (s.streak >= NEED) {
    s.streak = 0; s.bpm = Math.min(s.target, s.bpm + STEP);
    note = s.bpm >= s.target ? `Three clean at tempo: ♩ = ${s.target}. Done for today.` : `Three clean in a row. Up to ${s.bpm}.`;
  } else note = `${s.streak} clean in a row. ${NEED - s.streak} more at ${s.bpm}.`;
  save(); render(true);
}
function missed() {
  const s = sec(S.active); if (!s) return;
  s.streak = 0; s.miss = (s.miss || 0) + 1;
  if (s.miss >= 2 && s.bpm > 40) { s.miss = 0; s.bpm = Math.max(40, s.bpm - STEP); note = `Two misses. Back to ${s.bpm}; slow is how it gets fast.`; }
  else note = 'Streak reset. Same tempo, try again.';
  save(); render(true);
}

/* ---------- render ---------- */
function render(full) {
  const total = S.sections.reduce((a, s) => a + s.secs, 0);
  const max = Math.max(...S.sections.map(s => s.secs), 1);
  const strip = $('strip');
  if (full || !strip.children.length) {
    strip.innerHTML = '';
    S.sections.forEach((s, i) => {
      const b = document.createElement('button');
      b.className = 'pr-seg'; b.type = 'button'; b.dataset.id = s.id; b.style.flex = `${s.n} 1 0`;
      b.innerHTML = `<span class="fill"></span><span class="lab"></span><span class="meta"></span>`;
      b.setAttribute('aria-label', `${s.label}, bars ${s.bars}`);
      b.onclick = () => pick(s.id);
      strip.appendChild(b);
    });
  }
  [...strip.children].forEach(b => {
    const s = sec(b.dataset.id);
    b.classList.toggle('on', s.id === S.active); b.classList.toggle('run', s.id === S.active && running);
    b.classList.toggle('cold', s.secs < 1);
    const f = s.secs / max; b.querySelector('.fill').style.height = f > 0 ? `calc(48px + (100% - 48px) * ${f.toFixed(3)})` : '0'; // never cuts through the bars/time text
    b.querySelector('.lab').textContent = s.label;
    b.querySelector('.meta').innerHTML = `bars ${s.bars}<b>${fmt(s.secs)}</b>`;
  });

  $('pieceTotal').textContent = fmt(total);
  const td = Object.values(S.todaySecs).reduce((a, b) => a + b, 0);
  $('todayTotal').textContent = fmt(td);

  const a = sec(S.active);
  const cold = S.sections.filter(s => s.secs < 1).length;
  $('hint').textContent = cold && total > 60 ? `${cold} not touched yet` : '';
  $('go').disabled = !a; $('next').disabled = !a;
  $('go').innerHTML = `${running ? 'Pause' : 'Start'} <span class="kbd">space</span>`;
  $('time').textContent = a ? fmt(S.todaySecs[a.id] || 0) : '0:00';
  $('time').classList.toggle('idle', !running);
  $('now').innerHTML = a ? `<b>${a.label}</b>, bars ${a.bars}` : 'Pick a section above to start.';
  document.title = running && a ? `${fmt(S.todaySecs[a.id] || 0)} · ${a.label}` : 'Practice room · Shunkai Xu';

  if (!full) return;
  $('target').textContent = a ? `Target ♩ = ${a.target}` : '';
  if (!a) { $('ladderBody').innerHTML = '<p class="pr-empty">Each section climbs from a slow tempo to its target. Three clean runs in a row and the click steps up.</p>'; drawDay(); return; }
  const from = 40, steps = Math.ceil((a.target - from) / STEP);
  const at = Math.round((a.bpm - from) / STEP);
  $('ladderBody').innerHTML = `
    <div class="pr-bpm"><b>${a.bpm}</b><span>♩ per minute</span></div>
    <div class="pr-cap" style="margin-top:6px">${a.bpm >= a.target ? 'At target' : `Clean runs <span class="mono">${'●'.repeat(a.streak || 0)}${'○'.repeat(NEED - (a.streak || 0))}</span>`}</div>
    <div class="pr-rungs">${Array.from({ length: steps }, (_, k) => `<i class="${k < at ? 'done' : k === at ? 'cur' : ''}"></i>`).join('')}</div>
    <div class="pr-beat">${'<i></i>'.repeat(4)}</div>
    <div class="pr-row">
      <button class="pr-btn" type="button" id="metro">${metro.on ? 'Stop click' : 'Click'} <span class="kbd">M</span></button>
      <button class="pr-btn" type="button" id="clean">Clean <span class="kbd">↑</span></button>
      <button class="pr-btn" type="button" id="miss">Missed <span class="kbd">↓</span></button>
    </div>
    <p class="pr-note">${note}</p>`;
  $('metro').onclick = () => metro.on ? metro.stop() : metro.start();
  $('clean').onclick = clean; $('miss').onclick = missed;
  drawDay();
}
function drawDay() {
  const d = $('day'), base = new Date(); base.setHours(0, 0, 0, 0);
  const span = 24 * 3600e3, spans = [...S.day.spans]; if (running) spans.push([spanStart, Date.now(), S.active]);
  d.innerHTML = spans.map(([a, b]) => { const l = Math.max(0, (a - base) / span), w = Math.max(0, (b - a) / span); return `<i style="left:${(l * 100).toFixed(2)}%;width:${(w * 100).toFixed(2)}%"></i>`; }).join('');
}
setInterval(() => running && drawDay(), 10000);

/* ---------- controls ---------- */
$('go').onclick = () => running ? stop() : start();
$('next').onclick = next;
$('reset').onclick = () => { if (confirm('Reset? This clears all practice time.')) { stop(); S = seed(); note = ''; save(); render(true); } };
addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === 'Space') { e.preventDefault(); if (S.active) running ? stop() : start(); }
  else if (e.key === 'ArrowRight') next();
  else if (e.key === 'ArrowUp') { e.preventDefault(); clean(); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); missed(); }
  else if (e.key.toLowerCase() === 'm' && S.active) metro.on ? metro.stop() : metro.start();
  else if (/^[1-9]$/.test(e.key) && S.sections[e.key - 1]) pick(S.sections[e.key - 1].id);
});
addEventListener('beforeunload', () => { if (running) { stop(); } });
document.addEventListener('click', e => e.target.closest('button')?.blur());
// turning the site's Sound off also stops the click
document.getElementById('sound')?.addEventListener('click', () => setTimeout(() => { if (!Sound.on && metro.on) metro.stop(); }, 0));
render(true);
