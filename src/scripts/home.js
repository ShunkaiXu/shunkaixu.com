/* Home: the split-flap "Right now" board. */
import { Sound, reduce, $$ } from './site.js';

/* ---------------- split-flap "now" board ---------------- */
function flaps() {
  const CH = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:/-+';
  $$('.board .cells').forEach((row, ri) => {
    const text = row.dataset.text.toUpperCase(), n = +row.dataset.n || 26;
    row.innerHTML = '';
    const cells = Array.from({ length: n }, (_, i) => { const s = document.createElement('span'); s.className = 'cell'; s.textContent = ' '; row.appendChild(s); return { s, want: text[i] || ' ', cur: ' ' }; });
    const run = (delay = 0) => {
      cells.forEach((c, i) => {
        if (c.want === ' ' && c.cur === ' ') return;
        let k = 0, steps = 4 + Math.floor(Math.random() * 6);
        setTimeout(function flip() {
          c.s.classList.remove('f'); void c.s.offsetWidth; c.s.classList.add('f');
          if (k++ < steps && !reduce) { c.s.textContent = CH[1 + Math.floor(Math.random() * (CH.length - 1))]; if (k % 3 === 0) Sound.tick(.03); setTimeout(flip, 55); }
          else { c.s.textContent = c.want; c.cur = c.want; }
        }, delay + i * 28);
      });
    };
    row.closest('li').addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { cells.forEach(c => { c.cur = '_'; }); run(); } });
    new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { run(ri * 160); ob.disconnect(); } }, { threshold: .6 }).observe(row);
  });
}
flaps();
