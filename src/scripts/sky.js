/* Footer skyline: draws itself the first time it scrolls into view, and shows the time in Shanghai. */
const sky = document.getElementById('sky');
if (sky) {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sky.classList.add('arm');
    // a scroll check rather than IntersectionObserver: it also fires in throttled or background tabs
    const check = () => { const r = sky.getBoundingClientRect(); if (r.top < innerHeight * .92 && r.bottom > 0) { sky.classList.add('in'); removeEventListener('scroll', check); } };
    addEventListener('scroll', check, { passive: true }); check();
  }
  const t = document.getElementById('sh-time');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit' });
  const tick = () => { t.textContent = `${fmt.format(new Date())} in Shanghai`; };
  // the sun (or the moon) sits where it is in Shanghai right now, low near sunrise and sunset, behind the towers
  const orb = document.getElementById('sky-orb');
  const hourFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Shanghai', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
  const place = () => {
    const [h, m] = hourFmt.format(new Date()).split(':').map(Number), now = h + m / 60;
    const night = now < 6 || now >= 18, t = ((night ? now + 6 : now - 6) % 24) / 12;
    orb.setAttribute('transform', `translate(${(90 + t * 1020).toFixed(1)} ${(170 - Math.sin(Math.PI * t) * 135).toFixed(1)})`);
    orb.classList.toggle('night', night); orb.removeAttribute('hidden');
  };
  const tickAll = () => { tick(); place(); };
  tickAll(); setInterval(tickAll, 20000);
}
