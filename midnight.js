'use strict';

// Every viewer samples the same five seconds, even after a reload or a late join.
const midnightShow = (() => {
  const stage = $('newYear'),
    sky = $('sky'),
    crowd = $('cheers');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clock = $('beijingClock');
  let second = -1,
    lastPaint = -1,
    backdrop,
    g,
    group,
    cast = [],
    roster = '',
    alarm;

  // A low-resolution sky keeps the trails on the same pixel grid as the sprites.
  function night(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    const rand = randomStream(2027);
    const dusk = c.createLinearGradient(0, 0, 0, h);
    for (const [at, color] of [
      [0, '#0c092a'],
      [0.36, '#291048'],
      [0.64, '#6a1d58'],
      [0.85, '#e44944'],
      [1, '#ff993f'],
    ])
      dusk.addColorStop(at, color);
    c.fillStyle = dusk;
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < (w * h) / 320; k++) {
      const x = Math.floor(rand() * w),
        y = Math.floor(rand() * h * 0.82);
      c.fillStyle = rand() < 0.3 ? '#ffe596' : '#9a71b7';
      c.fillRect(x, y, 1, 1);
      if (rand() < 0.1) {
        c.fillRect(x - 1, y, 3, 1);
        c.fillRect(x, y - 2, 1, 5);
      }
    }
    // Distant lit windows and curved, tiled eaves at the sides of the square.
    const u = Math.max(1, Math.round(Math.min(w, h) / 225));
    for (let x = 0; x < w;) {
      const width = Math.ceil(6 + rand() * 12) * u;
      const y = Math.round(h * (0.88 - rand() * 0.13));
      c.fillStyle = rand() < 0.5 ? '#51173c' : '#421b44';
      c.fillRect(x, y, width, h);
      c.fillStyle = '#ffad6280';
      for (let wx = x + 2 * u; wx < x + width - 2 * u; wx += 4 * u)
        for (let wy = y + 3 * u; wy < h; wy += 5 * u)
          if (rand() < 0.55) c.fillRect(wx, wy, 2 * u, 2 * u);
      x += width;
    }
    for (const side of [0, 1]) {
      c.save();
      if (side) {
        c.translate(w, 0);
        c.scale(-1, 1);
      }
      for (let i = 0; i < 3; i++) {
        const y = Math.floor(h * 0.67) + i * 14 * u,
          r = 18 + i * 5;
        c.fillStyle = '#321431';
        c.fillRect(0, y, (r - 5) * u, h);
        c.fillStyle = '#ff973a';
        for (let x = 1; x < r - 7; x += 5) c.fillRect(x * u, y + 2 * u, 3 * u, 5 * u);
        for (let x = 0; x < r; x++) {
          const roof = y + Math.round(4 * Math.sin((x / r) * 2.83) - 2) * u;
          c.fillStyle = '#180f28';
          c.fillRect(x * u, roof, u, 5 * u);
          c.fillStyle = x % 3 ? '#b8443b' : '#ffab48';
          c.fillRect(x * u, roof, u, u);
        }
        c.fillStyle = '#ff502d';
        c.fillRect((r - 4) * u, y + 5 * u, 4 * u, 5 * u);
        c.fillStyle = '#ffca55';
        c.fillRect((r - 3) * u, y + 6 * u, 2 * u, 3 * u);
      }
      c.restore();
    }
    const floor = Math.floor(h * 0.91);
    c.fillStyle = '#33102a';
    c.fillRect(0, floor, w, h);
    for (let y = floor; y < h; y += 7 * u) {
      c.fillStyle = '#7a2633';
      c.fillRect(0, y, w, 6 * u);
      c.fillStyle = '#9e3934';
      c.fillRect(0, y, w, 2 * u);
    }
    c.fillStyle = '#ffc165';
    c.fillRect(0, floor, w, 2 * u);
    return canvas;
  }

  // Launch instant, position, size and palette. The finale overlaps the last volleys.
  const volleys = [
    [0, 0.27, 0.19, 0.26, 0],
    [0.04, 0.78, 0.26, 0.22, 1],
    [0.28, 0.58, 0.08, 0.17, 3],
    [0.66, 0.04, 0.5, 0.24, 2],
    [0.84, 0.9, 0.55, 0.21, 0],
    [1.16, 0.56, 0.21, 0.34, 4],
    [1.55, 0.16, 0.17, 0.23, 1],
    [1.72, 0.83, 0.12, 0.19, 2],
    [1.93, 0.37, 0.56, 0.24, 0],
    [2.18, 0.98, 0.37, 0.27, 3],
    [2.42, 0.44, 0.14, 0.28, 2],
    [2.64, 0.1, 0.32, 0.24, 0],
    [2.88, 0.74, 0.24, 0.3, 1],
    [3.11, 0.86, 0.56, 0.2, 4],
    [3.36, 0.2, 0.49, 0.28, 1],
    [3.62, 0.47, 0.18, 0.35, 0],
    [3.87, 0.89, 0.14, 0.25, 2],
    [4.05, 0.06, 0.23, 0.25, 3],
    [4.32, 0.31, 0.28, 0.28, 4],
    [4.47, 0.73, 0.34, 0.33, 0],
    [4.69, 0.5, 0.08, 0.28, 1],
  ];
  const colors = [
    ['#ff7d18', '#ffdf60'],
    ['#f52b55', '#ff8bb4'],
    ['#0dc99a', '#69f9ff'],
    ['#8e4aff', '#c698ff'],
    ['#ff4a21', '#ffb044'],
  ];
  function sparks(x, y, color, r = 1) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), r, r);
  }
  function burst([start, px, py, size, palette], index, t, w, h) {
    const age = t - start;
    if (age < -0.48 || age > 1.5) return;
    const x = px * w,
      y = py * h,
      r = size * Math.min(w, h * 1.25);
    const [hot, tip] = colors[palette];
    const rand = randomStream(9707 + index * 873);
    if (age < 0) {
      if (calm.matches) return;
      for (let j = 0; j < 13; j++) {
        const d = -age / 0.48 + j * 0.016;
        g.globalAlpha = (1 - j / 13) * 0.86;
        sparks(
          x + (index % 2 ? 1 : -1) * r * d * 0.33,
          y + (h * 0.85 - y) * d * d,
          j < 3 ? '#fffbb7' : hot,
          j < 2 ? 2 : 1,
        );
      }
      return;
    }
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, hot);
    glow.addColorStop(1, hot + '00');
    g.globalAlpha = (calm.matches ? 0.09 : 0.3) * Math.max(0, 1 - age);
    g.fillStyle = glow;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    const rays = calm.matches ? 36 : 88;
    for (let j = 0; j < rays; j++) {
      const angle = (TAU * (j + rand() * 0.6)) / rays;
      const speed = r * (j % 3 === 0 ? 0.18 + rand() * 0.64 : 0.89 + rand() * 0.22);
      const dx = Math.cos(angle) * speed,
        dy = Math.sin(angle) * speed;
      const life = 0.77 + rand() * 0.73,
        fall = 0.25 + 0.19 * rand();
      if (age > life) continue;
      const bright = Math.min(1, (life - age) * 2.9);
      for (let k = 0; k < 10; k++) {
        const a = age - k * (0.014 + age * 0.021);
        if (a < 0) break;
        // Exponential drag reduces radial velocity while gravity bends the tails.
        const dist = 1 - Math.exp(-3.1 * a);
        const left = x + dx * dist,
          top = y + dy * dist + fall * a * a * r;
        g.globalAlpha = bright * (1 - k / 10) * (calm.matches ? 0.68 : 1);
        sparks(left, top, k < 3 ? tip : hot, k === 0 && j % 4 === 0 ? 2 : 1);
        if (k === 0 && (j % 7 === 0 || a < 0.14)) {
          sparks(left, top, '#fff9bc');
          if (j % 14 === 0 && a > 0.18) {
            g.globalAlpha = bright * 0.52;
            sparks(left - 1, top, tip);
            sparks(left + 1, top, tip);
            sparks(left, top + 1, tip);
            sparks(left, top - 1, tip);
          }
        }
      }
    }
  }
  function drawSky(t) {
    const { width: w, height: h } = sky;
    g.drawImage(backdrop, 0, 0);
    g.save();
    g.globalCompositeOperation = 'lighter';
    volleys.forEach((v, i) => burst(v, i, t, w, h));
    g.restore();
    const rand = randomStream(314);
    for (let i = 0; i < 100; i++) {
      const x = rand() * w + Math.sin(i + t * 2) * 8;
      const y = (rand() * h + t * (calm.matches ? 6 : 18 + rand() * 28)) % h;
      sparks(x, y, ['#ff5462', '#ffd654', '#ffa853', '#ffdda4'][i % 4], i % 5 ? 1 : 2);
    }
  }
  function arrange() {
    const members = [...presentDiners()].sort(([a], [b]) => a.localeCompare(b));
    const signature = JSON.stringify(members);
    if (signature === roster) return;
    roster = signature;
    crowd.replaceChildren();
    cast = members.map(([id, { nick, avatar }]) => {
      const person = node('div', 'celebrant' + (id === playerId ? ' self' : ''));
      const sprite = walkers.cheerSprite(avatar);
      person.append(node('span', '', nick), sprite.canvas);
      crowd.append(person);
      return sprite;
    });
    const n = cast.length;
    if (!n) return;
    const w = crowd.clientWidth,
      h = crowd.clientHeight;
    let best = 0,
      cols = 1;
    for (let k = 1; k <= n; k++) {
      const size = Math.min((w / k) * 0.75, (h / Math.ceil(n / k)) * 0.55);
      if (size > best) {
        best = size;
        cols = k;
      }
    }
    const size = Math.min(Math.floor(best), 104);
    crowd.style.setProperty('--cell', Math.min(Math.floor(w / cols), Math.ceil(size * 1.55)) + 'px');
    crowd.style.setProperty('--figure', size + 'px');
    group = size;
  }
  function dance(elapsed) {
    cast.forEach((sprite, i) => {
      const phase = ((elapsed + i * 73) % 625) / 625;
      const jump = Math.max(0, 1 - Math.pow((phase - 0.44) / 0.44, 2));
      const height = Math.round(jump * group * (calm.matches ? 0.075 : 0.32));
      sprite.raise(jump > 0.15 || calm.matches);
      sprite.canvas.style.transform = 'translateY(-' + height + 'px)';
    });
  }
  function resize() {
    if (stage.hidden) return;
    const scale = Math.min(0.55, 880 / stage.clientWidth, 660 / stage.clientHeight);
    sky.width = Math.max(1, Math.round(stage.clientWidth * scale));
    sky.height = Math.max(1, Math.round(stage.clientHeight * scale));
    g = sky.getContext('2d');
    backdrop = night(sky.width, sky.height);
    roster = '';
    lastPaint = -1;
  }
  function begin() {
    clearTimeout(feedTimer);
    for (const event of gestures)
      window.addEventListener(event, block, { capture: true, passive: false });
    for (const id of pointers.keys())
      if ($('stage').hasPointerCapture(id)) $('stage').releasePointerCapture(id);
    pointers.clear();
    $('stage').classList.remove('drag');
    document.activeElement?.blur();
    stage.hidden = false;
    if (stage.showModal) stage.showModal();
    else stage.setAttribute('open', '');
    resize();
    clearTimeout(alarm);
    alarm = setTimeout(tick, Math.max(0, NEW_YEAR + CHEER_MS - Date.now()));
  }
  function finish() {
    clearTimeout(alarm);
    for (const event of gestures) window.removeEventListener(event, block, true);
    if (stage.close) stage.close();
    stage.hidden = true;
    stage.removeAttribute('open');
    crowd.replaceChildren();
    cast = [];
    sky.width = sky.height = 1;
    backdrop = null;
    if (modal === 'feed') drawTargets();
    ticker();
  }
  function tick() {
    const now = Date.now();
    const s = Math.floor(now / 1000);
    if (s !== second) {
      clock.textContent = beijingTime(now);
      second = s;
    }
    if (!celebrating(now)) {
      if (!stage.hidden) finish();
      return false;
    }
    if (stage.hidden) begin();
    const elapsed = now - NEW_YEAR;
    if (lastPaint < 0 || elapsed - lastPaint >= 30) {
      arrange();
      drawSky(elapsed / 1000);
      dance(elapsed);
      lastPaint = elapsed;
    }
    return true;
  }
  const gestures = [
    'pointerdown',
    'pointermove',
    'pointerup',
    'contextmenu',
    'touchstart',
    'touchmove',
    'wheel',
  ];
  function block(event) {
    if (!celebrating() && stage.hidden) return;
    if (event.cancelable) event.preventDefault();
    event.stopImmediatePropagation();
  }
  function start() {
    // Capture also covers held pointers, keyboard shortcuts and older webviews.
    if (Date.now() < NEW_YEAR + CHEER_MS) {
      for (const type of ['click', 'keydown', 'keyup', 'submit', 'beforeinput'])
        window.addEventListener(type, block, { capture: true, passive: false });
      stage.addEventListener('cancel', block);
      window.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', tick);
      window.addEventListener('pageshow', tick);
      const until = NEW_YEAR - Date.now();
      if (until > 0 && until < 2147483647) alarm = setTimeout(tick, until);
    }
    tick();
  }
  return { start, tick };
})();
