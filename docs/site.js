// The close: a lid lowered by scrolling, a menu bar that follows it,
// and a log that keeps going after the lid shuts.
(() => {
  const track = document.querySelector('.close-track');
  if (!track) return;

  const $ = (s) => track.querySelector(s);
  const svgNS = 'http://www.w3.org/2000/svg';
  const H = { x: 250, y: 410 };   // hinge
  const LID = 466;                 // lid length
  const R = 486;                   // protractor radius
  const OPEN = 112;                // fully open angle

  const lid = $('.lid'), wedge = $('.wedge'), arc = $('.arc'), ticks = $('.ticks');
  const deg = $('.deg'), status = $('.readout-status'), mb = $('.mb-lidless');
  const frames = [...track.querySelectorAll('.frames li')];
  const bars = [...track.querySelectorAll('.progress span')];
  const log = $('.log');
  const icons = Object.fromEntries([...mb.querySelectorAll('svg')].map((el) => [el.dataset.icon, el]));

  const point = (r, a) => {
    const t = (a * Math.PI) / 180;
    return [H.x + r * Math.cos(t), H.y - r * Math.sin(t)];
  };
  const f = (n) => n.toFixed(1);

  // Protractor ticks, every 2°.
  for (let a = 0; a <= 120; a += 2) {
    const major = a % 10 === 0;
    const [x1, y1] = point(R, a);
    const [x2, y2] = point(R + (major ? 18 : 8), a);
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('x1', f(x1)); line.setAttribute('y1', f(y1));
    line.setAttribute('x2', f(x2)); line.setAttribute('y2', f(y2));
    if (major) line.setAttribute('stroke-opacity', '.6');
    ticks.append(line);
    if (a % 30 === 0) {
      const [tx, ty] = point(R + 40, a);
      const text = document.createElementNS(svgNS, 'text');
      text.setAttribute('x', f(tx)); text.setAttribute('y', f(ty + 4));
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('fill', '#ece6db'); text.setAttribute('fill-opacity', '.5');
      text.setAttribute('stroke', 'none');
      text.setAttribute('font-family', 'ui-monospace, SF Mono, Menlo, monospace');
      text.setAttribute('font-size', '13');
      text.textContent = `${a}°`;
      ticks.append(text);
    }
  }

  function drawAngle(a) {
    lid.setAttribute('transform', `rotate(${f(-a)} ${H.x} ${H.y})`);
    if (a < 0.4) {
      wedge.setAttribute('d', '');
      arc.setAttribute('d', '');
    } else {
      const [tx, ty] = point(LID, a);
      wedge.setAttribute('d', `M${H.x} ${H.y}L${f(tx)} ${f(ty)}A${LID} ${LID} 0 0 1 ${H.x + LID} ${H.y}Z`);
      const [ax, ay] = point(70, 0), [bx, by] = point(70, a);
      arc.setAttribute('d', `M${f(ax)} ${f(ay)}A70 70 0 0 0 ${f(bx)} ${f(by)}`);
    }
    wedge.style.opacity = Math.min(1, a / 70).toFixed(3);
    deg.textContent = Math.round(a);
  }

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (!motion.matches) { drawAngle(28); return; }

  // ——— Scroll → state ———
  const clamp01 = (n) => Math.min(1, Math.max(0, n));
  const seg = (p, a, b) => clamp01((p - a) / (b - a));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const CUTS = [0.14, 0.38, 0.6, 0.84];

  function stateAt(p) {
    const frame = CUTS.findIndex((c) => p < c);
    const i = frame === -1 ? 4 : frame;
    let angle;
    if (i === 0) angle = OPEN;
    else if (i === 1) angle = OPEN - (OPEN - 46) * ease(seg(p, 0.14, 0.38));
    else if (i === 2) angle = 46 * (1 - seg(p, 0.38, 0.6));
    else if (i === 3) angle = 0;
    else angle = OPEN * ease(seg(p, 0.86, 0.98));

    let icon = 'idle';
    if (i === 1 && angle < OPEN - 4) icon = 'option';
    if (i === 2) icon = 'armed';
    if (i === 3 || (i === 4 && angle < 1)) icon = 'active';
    return { i, p, angle, icon };
  }

  let sessionEnds = 0;
  let closed = false;
  let current = { i: -1, icon: '' };

  const pad = (n) => String(n).padStart(2, '0');
  function remaining() {
    const s = Math.max(0, Math.ceil((sessionEnds - Date.now()) / 1000));
    return `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  }

  function statusFor(s) {
    if (s.icon === 'active') return `Lid closed · ${remaining()} remaining`;
    if (s.icon === 'armed') return `Armed · close within ${60 - Math.floor(seg(s.p, 0.38, 0.6) * 17)}s`;
    if (s.icon === 'option') return 'Option-close ready';
    if (s.i === 4) return 'Normal sleep restored';
    return 'Normal lid-close sleep · 2 hr selected';
  }

  function render(s) {
    drawAngle(s.angle);
    if (s.i !== current.i) {
      frames.forEach((el, n) => el.classList.toggle('on', n === s.i));
      bars.forEach((el, n) => el.classList.toggle('on', n <= s.i));
    }
    if (s.icon !== current.icon) {
      for (const [name, el] of Object.entries(icons)) el.classList.toggle('on', name === s.icon);
      mb.dataset.state = s.icon;
    }
    const nowClosed = s.icon === 'active';
    if (nowClosed !== closed) {
      closed = nowClosed;
      if (closed) {
        sessionEnds = Date.now() + 2 * 3600 * 1000;
        write('lid    ', 'sys', 'closed · keep-awake requested');
      } else if (current.i >= 3) {
        write('lid    ', 'sys', 'opened · normal sleep restored');
      }
    }
    status.textContent = statusFor(s);
    current = s;
  }

  let queued = false;
  function update() {
    queued = false;
    const rect = track.getBoundingClientRect();
    const span = rect.height - innerHeight;
    render(stateAt(span > 0 ? clamp01(-rect.top / span) : 0));
  }
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();

  // ——— The log, which never stops ———
  let download = 31;
  const lines = [
    () => ['agent-1', 'ok', '✓ testSelectedDurationStartsWhenLidCloses'],
    () => ['agent-2', '', 'editing Sources/LidLessCore/SessionController.swift'],
    () => ['agent-3', 'bad', '✗ testThumbIsNoLongerRequired · 1 failing'],
    () => ['curl   ', '', `${bar(download = Math.min(99, download + 3))} ${download}% of 4.1 GB`],
    () => ['agent-1', 'ok', '✓ testCloseAndReopenRestoresExactlyOnce'],
    () => ['agent-2', '', 'swift build · compiling LidLessCore'],
    () => ['agent-3', '', 'reading Tests/LidLessCoreTests'],
    () => ['agent-1', 'ok', '✓ testUnclosedArmingExpires'],
    () => ['agent-3', 'bad', '✗ testThumbIsNoLongerRequired · still failing'],
    () => ['agent-2', '', 'running swift test'],
  ];
  function bar(n) {
    const filled = Math.round(n / 10);
    return '▕' + '█'.repeat(filled) + '░'.repeat(10 - filled) + '▏';
  }
  function write(who, cls, text) {
    const d = new Date();
    const row = document.createElement('div');
    const time = document.createElement('span');
    time.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}  ${who}  `;
    const body = document.createElement('span');
    if (cls) body.className = cls;
    body.textContent = text;
    row.append(time, body);
    log.append(row);
    while (log.children.length > 9) log.firstElementChild.remove();
  }

  const clock = $('.mb-clock');
  const day = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
  const setClock = () => {
    const d = new Date();
    clock.textContent = `${day.format(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  setClock();

  let n = 0, timer = 0, ticker = 0;
  const start = () => {
    if (timer) return;
    if (!log.children.length) for (let k = 0; k < 4; k++) { const [w, c, t] = lines[n++ % lines.length](); write(w, c, t); }
    timer = setInterval(() => { const [w, c, t] = lines[n++ % lines.length](); write(w, c, t); }, 900);
    ticker = setInterval(() => { setClock(); if (closed) status.textContent = statusFor(current); }, 1000);
  };
  const stop = () => { clearInterval(timer); clearInterval(ticker); timer = ticker = 0; };
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(track);
})();
