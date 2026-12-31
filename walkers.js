'use strict';

// Original 24×26 overhead sprites. The head, sleeves and feet have separate
// walk cycles so a turn or a sprint changes the pose, not just the position.
const walkers = (() => {
  const ink = '#291527';
  const styles = [
    // Coat, trim, shadow, hair, highlights, headpiece.
    ['#ed3e39', '#ffd14b', '#a81c34', '#43213a', '#884458', 'buns'],
    ['#28bc92', '#fff09b', '#126458', '#263448', '#486879', 'leaf'],
    ['#ffac22', '#fff0b4', '#c94c16', '#623239', '#a45b3a', 'tiger'],
    ['#557eff', '#9af8ff', '#2d469a', '#332945', '#736086', 'hat'],
    ['#f475ac', '#fff6a5', '#ac3269', '#883d45', '#ce7649', 'bunny'],
    ['#9760db', '#ffcc6e', '#553184', '#372840', '#70496a', 'bun'],
    ['#fc662b', '#ffea90', '#b62724', '#493035', '#a55b48', 'leaf'],
    ['#39c7ea', '#fff0a6', '#2165a2', '#3d2843', '#754163', 'buns'],
  ];
  const cap = [
    '    ########    ',
    '  ##hhhhhhhh##  ',
    ' #hhHHHHhhhhhh# ',
    ' #hHHhhhHHhhhh# ',
    '#hHhhhhhhhhhhhh#',
    '#hhhhhhhhhhhhhh#',
  ];
  const faces = {
    down: [
      '#hhhsHHshhsshhh#',
      '#hhsssssssssShh#',
      '#hss#ssssss#ssh#',
      '#hss#ssssss#ssh#',
      '#SspPssssssPpsS#',
      ' #ssssskksssss# ',
      '  ##SSssssSS##  ',
      '    ########    ',
    ],
    right: [
      '#hhhhhhhhhhhsSh#',
      '#hhhhhhhhhsssss#',
      '#hhhhhhSshss#ss#',
      '#hhhhhhSssss#ss#',
      '#hhhhhhhssPpsss#',
      ' #hhhhhhsssskS# ',
      '  ##hhhhSSss##  ',
      '    ########    ',
    ],
    up: [
      '#hhhhhhhhhhhhhh#',
      '#hhhhhhhhhhhhhh#',
      '#hhhhhhhhhhhhhh#',
      '#hhhhhhHHhhhhhh#',
      '#hhhhhhhhhhhhhh#',
      ' #hhhhhhhhhhhh# ',
      '  ##hh#hh#hh##  ',
      '    ########    ',
    ],
  };
  const accessories = {
    buns: [
      ' ###       ### ',
      '#hHh#     #hHh#',
      '#hhh#     #hhh#',
      ' #tt#     #tt# ',
      '  cc       cc  ',
    ],
    bun: [' ### ', '#hHh#', '#hhh#', '#ttt#', ' ccc '],
    leaf: ['##   ##', '#gg#gg#', ' #gGg# ', '   G   '],
    bunny: [' ##     ## ', '#wt#   #tw#', '#wp#   #pw#', '#ww#   #ww#', ' ww     ww '],
    tiger: [
      ' ###      ### ',
      '#ctc#    #ctc#',
      '#cccc####cccc#',
      ' ccctctcctccc ',
      '  ccc##ccccc  ',
      '   cc#ccccc   ',
    ],
    hat: ['   ###   ', '  #ttt#  ', ' ##ccc## ', '#ccctccc#', '#ttttttt#'],
  };
  function paintPerson(actor, facing, step, running) {
    const signature = [facing, step, running].join();
    if (actor.pose === signature) return;
    actor.pose = signature;
    const [coat, trim, shade, hair, shine, hat] = actor.style;
    const colors = {
      '#': ink,
      c: coat,
      t: trim,
      d: shade,
      h: hair,
      H: shine,
      s: '#ffddaa',
      S: '#e99569',
      p: '#f6766c',
      P: '#ff9981',
      k: '#9a3f3c',
      w: '#fff4d5',
      g: '#99e84c',
      G: '#36a048',
    };
    const g = actor.g;
    g.clearRect(0, 0, 24, 26);
    g.save();
    if (facing === 'left') {
      g.translate(24, 0);
      g.scale(-1, 1);
    }
    function sprite(x, y, rows) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++)
          if (colors[row[i]]) {
            g.fillStyle = colors[row[i]];
            g.fillRect(x + i, y + j, 1, 1);
          }
      });
    }
    const stride = step === 1 ? 1 : step === 3 ? -1 : 0;
    const side = facing === 'left' || facing === 'right';
    const back = facing === 'up';
    const lift = stride ? (running ? 2 : 1) : 0;
    for (const dir of [-1, 1]) {
      const leg = dir * stride;
      const footX = side ? 10 + leg * (running ? 4 : 3) + dir : dir < 0 ? 7 : 13;
      sprite(footX, 22 - (side ? lift : leg > 0 ? lift + 1 : 0), ['####', '#dd#', '#tt#', '####']);
    }
    sprite(7, 15 - lift, [
      ' ######## ',
      '#cccttccc#',
      '#cctcctcc#',
      '#ccctcccc#',
      '#ccctcccc#',
      '#ddttttdd#',
      '#cccdcccc#',
      ' ######## ',
    ]);
    if (back) sprite(8, 17 - lift, ['cccccccc', 'cccctccc', 'ccctctcc', 'cccccccc']);
    if (side) sprite(8, 17 - lift, ['ccccccct', 'ccccccct', 'ccccccct']);
    for (const dir of [-1, 1]) {
      if (side && dir === 1) continue;
      const armX = side ? 8 - stride * (running ? 4 : 2) : dir < 0 ? 4 : 15;
      sprite(armX, 16 - lift + (side ? 0 : dir * stride), [
        ' ### ',
        '#ccc#',
        '#ccd#',
        '#ttt#',
        '#ssS#',
        ' ### ',
      ]);
    }
    const y = 4 - lift;
    sprite(4, y, cap);
    sprite(4, y + 6, faces[side ? 'right' : facing]);
    const decoration = accessories[hat];
    const hatX = 12 - Math.floor(decoration[0].length / 2) + (side ? -1 : 0);
    sprite(hatX, Math.max(0, y - (hat === 'bunny' ? 4 : hat === 'tiger' ? 1 : 2)), decoration);
    if (hat === 'buns' || hat === 'bun') sprite(side ? 7 : 4, y + 4, [' t ', 'tct', ' t ']);
    if (hat === 'tiger') sprite(6, y + 4, ['cccc#cc#cccc', ' cttcttcttc ']);
    g.restore();
  }

  const layer = $('walkers'),
    actors = new Map();
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0,
    height = 0,
    size = 36,
    previousFrame = 0,
    orderedActors = [];
  const wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v));
  const roomPhase = (parseInt(roomKey.slice(0, 6), 16) / 0x1000000) * TAU;
  function resize(w, h) {
    width = w;
    height = h;
    size = Math.round(Math.max(27, Math.min(46, w * 0.102, h * 0.105)));
    layer.style.setProperty('--person', size + 'px');
    return Math.max(100, Math.min(w - size - 20, h - 2 * size - 19, 730));
  }
  function create(id) {
    const button = node('button', 'walker' + (id === playerId ? ' self' : ''));
    const label = node('span', 'walkerName'),
      canvas = node('canvas');
    canvas.width = 24;
    canvas.height = 26;
    canvas.setAttribute('aria-hidden', 'true');
    button.append(label, canvas);
    layer.append(button);
    const seed = parseInt(id.slice(0, 8), 16);
    const rand = randomStream(seed);
    const actor = {
      id,
      button,
      label,
      g: canvas.getContext('2d'),
      style: styles[seed % styles.length],
      phase: rand() * TAU,
      frequency: 0.7 + rand() * 0.6,
      angle: null,
      steps: 0,
      dir: 1,
      run: null,
      dustAt: 0,
    };
    button.addEventListener('pointerdown', (e) => {
      // Keep the tap even if a foot moves under the finger between down and up.
      try {
        button.setPointerCapture(e.pointerId);
      } catch {}
    });
    button.onclick = (event) => {
      if (performance.now() < ignoreTap || actors.get(id) !== actor) return;
      const box = canvas.getBoundingClientRect(),
        x = event.clientX - box.left - box.width / 2,
        y = event.clientY - box.top - box.height / 2;
      const along = -Math.sin(actor.angle) * x + Math.cos(actor.angle) * y;
      const dir = event.detail && Math.abs(along) > 3 ? -Math.sign(along) : actor.dir;
      if (dash(id, dir)) wire.send('dash', { id, dir });
    };
    return actor;
  }
  function sync() {
    const members = presentDiners();
    for (const [id, actor] of actors)
      if (!members.has(id)) {
        actor.button.remove();
        actors.delete(id);
      }
    for (const [id, nick] of members) {
      if (!actors.has(id)) actors.set(id, create(id));
      const a = actors.get(id);
      if (a.label.textContent !== nick) {
        a.label.textContent = nick;
        a.button.setAttribute('aria-label', nick + '，点一下让小人跑开');
        a.halfTag = Math.min(51, Array.from(nick).length * 5.5 + 5);
      }
    }
    const next = [...actors.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
    if (next.length !== orderedActors.length || next.some((a, i) => a !== orderedActors[i])) {
      // Close gaps quickly on a join/leave, without teleporting on heartbeats.
      for (const a of next) a.settleUntil = performance.now() + 1150;
      orderedActors = next;
      layer.classList.toggle('crowded', next.length > 10);
    }
  }
  function dash(id, dir) {
    const a = actors.get(id);
    if (!a || document.hidden) return false;
    const now = performance.now();
    if (a.run && now - a.run.start < 260) return false;
    a.run = { start: now, dir, from: a.angle };
    return true;
  }

  // Shared room phase and per-player waves produce the same wander on phones
  // of different sizes. Only taps need messages, never animation frames.
  function stroll(a, index, count, t) {
    const arc = TAU / count;
    const range = Math.min(1.7, Math.max(arc * 0.145, (arc - 0.48) / 2));
    const phase = (t * a.frequency) / Math.max(0.28, range);
    return (
      roomPhase +
      t * 0.068 +
      0.38 * Math.sin(t * 0.17 + roomPhase) +
      arc * index +
      range * (0.69 * Math.sin(phase * 0.21 + a.phase) + 0.31 * Math.sin(phase * 0.43 - a.phase))
    );
  }
  function puff(x, y) {
    const dust = node('i', 'walkDust');
    dust.style.left = Math.round(x) + 'px';
    dust.style.top = Math.round(y) + 'px';
    layer.append(dust);
    dust.animate(
      [
        { transform: 'translateY(0) scale(.55)', opacity: 0.95 },
        { transform: 'translateY(-8px) scale(1.35)', opacity: 0 },
      ],
      { duration: 310, easing: 'steps(5)' },
    ).onfinish = () => dust.remove();
  }
  function draw(now, panX, panY, radius) {
    if (!orderedActors.length || !width || !height) return;
    const elapsed = now - previousFrame;
    const dt = Math.min(0.08, elapsed / 1000);
    previousFrame = now;
    const time = Date.now() / 1000;
    const cx = width / 2 + panX,
      cy = height / 2 + panY;
    const count = orderedActors.length;
    orderedActors.forEach((a, index) => {
      const goal = stroll(a, index, count, time);
      let angle = a.angle;
      if (angle === null || elapsed > 1300) angle = goal;
      const run = a.run;
      const progress = run ? (now - run.start) / 820 : 1;
      const running = progress < 1;
      if (running) {
        if (run.from === null) run.from = angle;
        angle = run.from + run.dir * 1.24 * (1 - Math.pow(1 - progress, 1.6));
      } else {
        a.run = null;
        const gap = wrap(goal - angle);
        const travel = dt * (now < a.settleUntil ? 3.2 : 0.52);
        angle += clamp(gap, -travel, travel);
      }
      const move = a.angle === null ? 0 : wrap(angle - a.angle);
      if (Math.abs(move) > 0.0001) a.dir = Math.sign(move);
      a.angle = wrap(angle);
      const co = Math.cos(angle),
        si = Math.sin(angle);
      const dx = -si * a.dir,
        dy = co * a.dir;
      const facing = Math.abs(dx) > 0.63 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      const lane = 2.6 * Math.sin(time * 1.3 + a.phase);
      const rx = Math.min(radius + size * 0.44 + lane, Math.max(radius, width / 2 - size * 0.53 - 2));
      const ry = Math.min(radius + size * 0.65 + lane, Math.max(radius, height / 2 - size * 0.5 - 11));
      const x = cx + co * rx;
      const y = cy + si * ry + 9;
      // Wrap long names at the sides. On zoom the tag leaves with its owner.
      const flank = a.halfTag > 33 && Math.abs(co) > 0.68;
      a.label.classList.toggle('flank', flank);
      const halfTag = flank ? 33 : a.halfTag;
      const shift = clamp(x, halfTag + 2, width - halfTag - 2) - x;
      a.label.style.left = Math.round(size / 2 + clamp(shift, -halfTag, halfTag)) + 'px';
      a.steps += (Math.abs(move) * (rx + ry)) / 2 / (running ? 12 : 5);
      const step = calm.matches || (!running && Math.abs(move) < 0.0005) ? 0 : Math.floor(a.steps) % 4;
      paintPerson(a, facing, step, running);
      a.button.classList.toggle('running', running);
      a.button.style.transform =
        'translate3d(' + Math.round(x - size / 2) + 'px,' + Math.round(y - size / 2) + 'px,0)';
      a.button.style.zIndex = running ? '2000' : String(Math.max(0, Math.round(y)));
      if (running && !calm.matches && now - a.dustAt > 80) {
        puff(x - dx * size * 0.25, y + size * 0.42 - dy * size * 0.25);
        a.dustAt = now;
      }
    });
  }
  return {
    resize,
    sync,
    draw,
    dash,
    get margin() {
      return size + 4;
    },
  };
})();
