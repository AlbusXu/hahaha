'use strict';

// Original 24×26 overhead sprites. The head, sleeves and feet have separate
// walk cycles so a turn or a sprint changes the pose, not just the position.
const walkers = (() => {
  const ink = '#291527';
  // Coat, trim, shadow, hair or hood, highlights.
  const styles = {
    buns: ['#ed3e39', '#ffd14b', '#a81c34', '#43213a', '#884458'],
    leaf: ['#28bc92', '#fff09b', '#126458', '#263448', '#486879'],
    tiger: ['#ffac22', '#fff0b4', '#c94c16', '#f18916', '#ffd46b'],
    hat: ['#557eff', '#ffdf58', '#2d469a', '#44315d', '#736086'],
    bunny: ['#f475ac', '#fff6a5', '#ac3269', '#883d45', '#ce7649'],
    bun: ['#9760db', '#ffcc6e', '#553184', '#624188', '#bc82ed'],
    cat: ['#fb792c', '#fff5ca', '#c54824', '#ea6321', '#ffa535'],
    dog: ['#fdf2d6', '#352838', '#403145', '#eab272', '#ffe0a2'],
    chef: ['#fff8e9', '#f33c32', '#bab2c1', '#6f3832', '#b25932'],
    panda: ['#313244', '#7adc67', '#1f1b34', '#fff9e6', '#c6c6dc'],
    penguin: ['#18233c', '#ffbf32', '#e47418', '#26334c', '#495e82'],
    rocker: ['#38324b', '#bcd8e7', '#191729', '#bc1455', '#ff4096'],
  };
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
    leaf: ['####    ###', '#ggg#  #gg#', ' #Ggg##gG# ', '  ###GG##  ', '     G     '],
    bunny: [
      ' ##      ## ',
      '#ww#    #ww#',
      '#wp#    #pw#',
      '#wp#    #pw#',
      '#wp#    #pw#',
      ' #ww####ww# ',
      '  wwwwwwww  ',
    ],
    tiger: [
      ' ###      ### ',
      '#ctc#    #ctc#',
      '#cccc####cccc#',
      ' ccctctcctccc ',
      '  ccc##ccccc  ',
      '   cc#ccccc   ',
    ],
    hat: [
      '           ####   ',
      '        ###ccc#   ',
      '       #ccccc#    ',
      '      #ccctccd#   ',
      '     #ccctttcd#   ',
      '    #ccccctccdd#  ',
      '  ##ddddddddddd## ',
      ' #ccccccccccccccd#',
      '##################',
    ],
    cat: [
      ' ##          ## ',
      '#cc#        #cc#',
      '#cpc#      #cpc#',
      '#cppc######cppc#',
      '#ccchchcchchccc#',
      ' ccchchcchchccc ',
    ],
    chef: [
      '      ######      ',
      '  ####wwwwww####  ',
      ' #wwwwwwwwwwwwww# ',
      '#wwwwwwwwwwwwwwwd#',
      '#wwwwdwwwwwwdwwwd#',
      ' #dwwdwwwwwwdwwd# ',
      '  #wwwwwwwwwwww#  ',
      '  #dddddddddddd#  ',
      '  ##############  ',
    ],
    panda: [
      ' ###        ### ',
      '#####      #####',
      '##### #### #####',
      '####wwwwwwww####',
      ' ##wwwwwwwwww## ',
      ' #ww###ww###ww# ',
      ' ww#H##ww#H##ww ',
      ' www##w##w##www ',
      '  wwwwwwwwwwww  ',
    ],
    rocker: [
      '           ##       ',
      '      ##  #H#   ##  ',
      '   ## #H##HH####H#  ',
      '   #H##HPHHHHHPH#   ',
      ' ##hHHHPHHHPHHHH### ',
      '  #HHHHPHHHPHHHHH#  ',
      ' ##hHHHHHHHHHhh##   ',
      '  #chhhHHHhhhhhcc#  ',
      '  #dcchhHhcccccdd#  ',
      '  #ddcchhhccccddd#  ',
    ],
  };
  // A penguin waddles on webbed feet and raises its flippers to cheer.
  function penguin(sprite, side, back, stride, lift, running, cheer) {
    for (const dir of [-1, 1]) {
      const step = stride * dir;
      const x = 9 + (side ? dir + step * (running ? 4 : 3) : dir * 4);
      sprite(x, 22 - (step > 0 ? 2 : Math.max(0, lift - 1)), [' #### ', '#tttt#', '#tddd#', ' #### ']);
    }
    const y = 2 - lift;
    sprite(3, y, [
      '      ######      ',
      '    ##HHhhhh##    ',
      '   #HHhhhhhhhh#   ',
      '  #Hhhhhhhhhhhh#  ',
      ' #Hhhhhhhhhhhhhh# ',
      ' #hhhhhhhhhhhhhh# ',
      '#hhhhhhhhhhhhhhhh#',
      '#hhhhhhhhhhhhhhhh#',
      '#hhhhhhhhhhhhhhhh#',
      '#hhhhhhhhhhhhhhhh#',
      '#hhhhhhhhhhhhhhhh#',
      ' #chhhhhhhhhhhhc# ',
      '  #cccccccccccc#  ',
      '  #rrrrrrrrrrrr#  ',
      '  #RRRRRRRRRRRR#  ',
      ' #hhhhhhhhhhhhhh# ',
      ' #hhhhhhhhhhhhhh# ',
      ' #hhhhhhhhhhhhhh# ',
      '  #hhhhhhhhhhhh#  ',
      '   #cccccccccc#   ',
      '    ##########    ',
    ]);
    if (side) {
      sprite(13, y + 5, [
        '  www  ',
        ' wwwww ',
        ' www#w ',
        'wwww#ww',
        'wwpwww### ',
        'wwwww#ttt#',
        'wwwww#dd# ',
        ' wwww###  ',
      ]);
      sprite(14, y + 15, ['wwww', 'wwwww', 'wwwww', 'wwww', 'www']);
      sprite(2, y + 12 - stride, [' ######', ' #rrRRr', '##RRR##', '#rr##  ', '###    ']);
      sprite(7 + stride, y + 14, ['   ### ', '  #HHh#', ' #Hhhc#', '#hhhc# ', '#ccc#  ', ' ###   ']);
      return;
    }
    if (!back) {
      sprite(5, y + 5, [
        '  wwww  wwww  ',
        ' wwwwwwwwwwww ',
        cheer ? ' www#wwww#www ' : ' ww##wwww##ww ',
        cheer ? 'www#w#ww#w#www' : 'www##wwww##www',
        'wwwwwwttwwwwww',
        'wPPwwttttwwPPw',
        ' wwwwwddwwwww ',
        '  wwwwwwwwww  ',
      ]);
      sprite(7, y + 15, ['wwwwwwwwww', 'wwwwwwwwww', 'wwwwwwwwww', ' wwwwwwww ', '  wwwwww  ']);
      sprite(14, y + 13, ['rrR', 'Rrr', ' rR', ' rt', ' rR']);
    }
    const wing = ['  ##', ' #Hh', '#Hhh', '#hhc', '#cc#', ' ## '];
    const up = [' ##  ', '#Hh# ', '#Hhh#', ' #hhc', '  #cc', '   ##'];
    for (const dir of [-1, 1]) {
      const raised = cheer || (running && dir * stride > 0);
      const pixels = raised ? up : wing;
      const x = raised ? 0 : 2;
      sprite(
        dir < 0 ? x : 24 - x - pixels[0].length,
        y + (raised ? 9 : 14 + dir * stride),
        dir < 0 ? pixels : pixels.map((row) => row.split('').reverse().join('')),
      );
    }
  }
  function rockGear(sprite, y, side, back, cheer, stride) {
    if (back) {
      sprite(5, y + 9, ['dcccchhhhccccd', 'ddcccchhccccdd', ' dddccccccddd ', '  ##dddddd##  ']);
      sprite(9, y + 13, ['  aaa ', ' aa  ', 'aaaaa', '  aa ', ' aa  ']);
      return;
    }
    if (side) {
      sprite(12, y + 7, ['tttt###', '#####Bt#', '    #B##', '     ## ']);
      sprite(9, y + 10, [' a ', 'a a', ' a ']);
    } else {
      sprite(4, y + 7, ['ttttttt  ttttttt', '##BB########BB##', ' #B####  ##B### ', '  ####    ####  ']);
      sprite(3, y + 10, [' a ', 'a a', ' a ']);
    }
    // The guitar stays on its strap when both arms are up.
    sprite(side ? 5 : 3, y + 10, [
      '               ### ',
      '             ##aaa#',
      '      ##   ##tt##  ',
      '   ###r####Bt##    ',
      '  #rrrww#Bt##      ',
      ' #rwwwwtt##        ',
      '#rrww#Bwww#        ',
      '#RrrwwrrrR#        ',
      ' #RRrr####         ',
      '  ####             ',
    ]);
    if (!cheer) sprite(side ? 10 : 6, y + 14 + stride, ['#ss#', '#sS#', ' ## ']);
  }
  function paintPerson(actor, facing, step, running, cheer = false) {
    const hat = actor.avatar;
    const signature = [hat, facing, step, running, cheer].join();
    if (actor.pose === signature) return;
    actor.pose = signature;
    const [coat, trim, shade, hair, shine] = styles[hat];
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
      r: '#ff392d',
      R: '#b11132',
      B: '#62dfff',
      a: '#ffcb44',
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
    const pet = hat === 'dog' || hat === 'cat';
    const lift = stride ? (running ? 2 : 1) : 0;
    if (hat === 'penguin') {
      penguin(sprite, side, back, stride, lift, running, cheer);
      g.restore();
      return;
    }
    if (pet) {
      colors.s = hair;
      colors.S = '#aa603d';
      if (side || back)
        sprite(side ? 2 : 4, 16 - lift + stride, [
          ' ##   ',
          '#ww#  ',
          '#hh#  ',
          '#hh###',
          ' #hhhh',
          '  ####',
        ]);
    }
    for (const dir of [-1, 1]) {
      const leg = dir * stride;
      const footX = side ? 10 + leg * (running ? 4 : 3) + dir : dir < 0 ? 7 : 13;
      sprite(footX + (cheer ? dir : 0), 22 - (side ? lift : leg > 0 ? lift + 1 : 0), [
        '####',
        '#dd#',
        '#tt#',
        '####',
      ]);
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
    if (hat === 'dog')
      sprite(8, 17 - lift, ['ttccttcc', 'ttccttcc', 'ccttcctt', 'ccttcctt', 'ttccttcc']);
    if (hat === 'cat' && !back) sprite(8, 17 - lift, ['pppppppp', 'cccggccc', 'cccttccc']);
    for (const dir of [-1, 1]) {
      if (cheer || (side && dir === 1)) continue;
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
    if (pet && !back) {
      sprite(
        4,
        y + 6,
        side
          ? [
              '#hhhhhhhhhhhhhH#',
              '#hhhhhhhhh#whhh#',
              '#hhhhhhhhh##hhh#',
              '#hhhhhhhhh##www##',
              '#hhhhhhhppwww####',
              ' #hhhhhhwwwwwwww#',
              '  ##hhhhhwwwww## ',
              '    ##########   ',
            ]
          : [
              '#hhhhhhhhhhhhhh#',
              '#hhw#hhhhhhw#hh#',
              '#hh##hhwwhh##hh#',
              '#hh##wwwwww##hh#',
              hat === 'dog' ? '#hppww####wwpph#' : '#hppwwwppwwwpph#',
              ' #hwwww##wwwwh# ',
              hat === 'dog' ? '  ##ww#pp#ww##  ' : '  ##ww#ww#ww##  ',
              '    ########    ',
            ],
      );
    } else sprite(4, y + 6, faces[side ? 'right' : facing]);
    if (cheer) {
      // Smile with closed eyes, open mouth and both paws above the shoulders.
      if (!pet) {
        sprite(7, y + 8, ['s#ssssss#s', '#s#ssss#s#', 'ppskkkkspp', 'ssskppksss', 'sssskkssss']);
      } else {
        sprite(7, y + 7, ['h#hhhhhh#h', '#h#hwwh#h#', 'hhhwwwwhhh']);
      }
    }
    function pawsUp() {
      for (const mirror of [false, true]) {
        g.save();
        if (mirror) {
          g.translate(24, 0);
          g.scale(-1, 1);
        }
        sprite(0, 12, [
          ' ###    ',
          '#ssS#   ',
          '#ssS#   ',
          '#ttt##  ',
          ' #ccc## ',
          '  #cccd#',
          '   #ccd#',
          '    ### ',
        ]);
        g.restore();
      }
    }
    if (hat === 'dog') {
      const ear = [
        '   ### ',
        '  #Hhh#',
        ' #Hhhh#',
        ' #hhSh#',
        '#hhSSh#',
        '#hhSS# ',
        '#hShS# ',
        '#hShS# ',
        ' #SS#  ',
        '  ##   ',
      ];
      sprite(side ? 5 : 0, y + 2 + (stride > 0 ? 1 : 0), ear);
      if (!side) {
        g.translate(24, 0);
        g.scale(-1, 1);
        sprite(0, y + 2 + (stride < 0 ? 1 : 0), ear);
      }
      if (cheer) pawsUp();
      g.restore();
      return;
    }
    const decoration = accessories[hat];
    const hatX = 12 - Math.floor(decoration[0].length / 2) + (side ? -1 : 0);
    const hatY = y - (decoration.length > 6 || hat === 'leaf' ? 4 : hat === 'tiger' ? 1 : 2);
    sprite(hatX, hatY, decoration);
    if (hat === 'buns' || hat === 'bun') sprite(side ? 7 : 4, y + 4, [' t ', 'tct', ' t ']);
    if (hat === 'tiger') sprite(6, y + 4, ['cccc#cc#cccc', ' cttcttcttc ']);
    if (hat === 'cat' && !back) {
      sprite(side ? 10 : 1, y + 9, ['###', '  ##', '##']);
      if (!side) sprite(19, y + 9, [' ###', '##', '  ##']);
    }
    if (hat === 'chef' && !back) sprite(10, y + 14, ['tt tt', ' ttt ', ' t t ']);
    if (hat === 'bun') sprite(side ? 15 : 17, y + 2, [' p ', 'ptp', ' p ']);
    if (hat === 'rocker') rockGear(sprite, y, side, back, cheer, stride);
    if (cheer) pawsUp();
    g.restore();
  }

  // Use the same sprite for the chooser, portraits and moving guests.
  function portrait(avatar) {
    const canvas = node('canvas', 'portrait');
    canvas.width = 24;
    canvas.height = 26;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.dataset.avatar = avatar;
    paintPerson({ avatar, g: canvas.getContext('2d') }, 'down', 0, false);
    return canvas;
  }
  function cheerSprite(avatar) {
    const canvas = portrait(avatar);
    const actor = { avatar, g: canvas.getContext('2d') };
    return { canvas, raise: (up) => paintPerson(actor, 'down', 0, false, up) };
  }

  const layer = $('walkers'),
    guide = $('footpath'),
    actors = new Map();
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0,
    height = 0,
    size = 36,
    walkSequence = 0,
    previousFrame = 0,
    orderedActors = [];
  const wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v));
  const roomPhase = (parseInt(roomKey.slice(0, 6), 16) / 0x1000000) * TAU;
  function resize(w, h) {
    width = w;
    height = h;
    size = Math.round(Math.max(26, Math.min(46, w * 0.096, h * 0.1)));
    layer.parentElement.style.setProperty('--person', size + 'px');
    if (guide.width !== w || guide.height !== h) {
      guide.width = w;
      guide.height = h;
    }
    return Math.max(80, Math.min(w - 2 * size - 6, h - 2 * size - 26, 730));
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
      phase: rand() * TAU,
      frequency: 0.7 + rand() * 0.6,
      angle: null,
      reach: 0,
      trip: null,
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
    for (const [id, { nick, avatar }] of members) {
      if (!actors.has(id)) actors.set(id, create(id));
      const a = actors.get(id);
      if (a.avatar !== avatar) {
        a.avatar = avatar;
        a.button.dataset.avatar = avatar;
      }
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
    if (celebrating() || !a || document.hidden) return false;
    const now = performance.now();
    if (a.run && now - a.run.start < 260) return false;
    a.trip = null;
    a.run = { start: now, dir, from: a.angle === null ? null : [a.angle, a.reach] };
    return true;
  }

  const rest = 3000;
  function walkTo(x, y, radius, panX, panY) {
    if (celebrating()) return false;
    const a = actors.get(playerId);
    if (!a || a.angle === null || !width || !height || Math.hypot(x, y) <= radius) return false;
    const floor = diningFloor(width, height, size, radius);
    const from = [a.angle, a.reach],
      to = floor.destination(x, y, panX, panY);
    if (!to) {
      toast('这里站不下，试试缩小餐桌');
      return false;
    }
    const length = floor.route(from, to).length;
    const duration = Math.round(clamp((1000 * length) / (size * 5.6), 160, 4000));
    const trip = { from, to, duration, seq: ++walkSequence };
    a.run = null;
    a.trip = { ...trip, start: performance.now(), local: true };
    wire.send('walk', trip);
    return true;
  }
  function follow(id, trip) {
    if (celebrating()) return;
    const a = actors.get(id);
    if (!a) return;
    a.run = null;
    a.trip = { ...trip, start: performance.now() - (trip.age || 0) };
  }
  function snapshot() {
    if (celebrating()) return;
    const trip = actors.get(playerId)?.trip;
    if (!trip?.local) return;
    const age = Math.round(performance.now() - trip.start);
    if (age < trip.duration + rest) {
      const { from, to, duration, seq } = trip;
      return { from, to, duration, seq, age };
    }
  }
  // Only the player steering sees the golden path and landing mark.
  function showPath(path, progress, cx, cy) {
    if (guide.hidden) guide.hidden = false;
    const g = guide.getContext('2d');
    g.clearRect(0, 0, width, height);
    function pixel(point, x, y, w, h, color) {
      g.fillStyle = color;
      g.fillRect(Math.round(cx + point.x) + x, Math.round(cy + point.y) + y, w, h);
    }
    if (!calm.matches) {
      for (let d = 16; d < (1 - progress) * path.length - size / 2; d += 15) {
        const point = path.at(1 - d / path.length);
        pixel(point, -2, -2, 5, 5, '#55122b');
        pixel(point, -1, -1, 3, 3, '#ffde6c');
      }
    }
    const goal = path.at(1);
    for (const [x, y] of [
      [-9, -2],
      [5, -2],
      [-2, -9],
      [-2, 5],
      [-2, -2],
    ]) {
      pixel(goal, x - 1, y - 1, 6, 7, '#621826');
      pixel(goal, x, y, 4, 4, '#ffcd38');
      pixel(goal, x, y, 4, 2, '#fff7b5');
    }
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
      cy = height / 2 + panY + 9;
    const floor = diningFloor(width, height, size, radius);
    let showingPath = false;
    const count = orderedActors.length;
    orderedActors.forEach((a, index) => {
      const goal = wrap(stroll(a, index, count, time));
      if (a.angle === null) a.angle = goal;
      const before = floor.position(a.angle, a.reach);
      const run = a.run;
      const trip = a.trip;
      let walking = false,
        waiting = false;
      if (run) {
        if (!run.from) run.from = [a.angle, a.reach];
        const end = [wrap(run.from[0] + run.dir * 1.24), 0];
        const route = floor.route(run.from, end);
        const progress = clamp((now - run.start) / 820, 0, 1);
        const point = route.at(1 - Math.pow(1 - progress, 1.6));
        [a.angle, a.reach] = floor.project(point.x, point.y);
        if (progress >= 1) a.run = null;
      } else if (trip && now - trip.start < trip.duration + rest) {
        const progress = clamp((now - trip.start) / trip.duration, 0, 1);
        walking = progress < 1;
        waiting = !walking;
        if (walking) {
          const route = floor.route(trip.from, trip.to);
          const point = route.at(progress);
          [a.angle, a.reach] = floor.project(point.x, point.y);
          if (a.id === playerId) {
            showPath(route, progress, cx, cy);
            showingPath = true;
          }
        } else [a.angle, a.reach] = trip.to;
      } else {
        a.trip = null;
        if (elapsed > 1300) {
          a.angle = goal;
          a.reach = 0;
        } else if (a.reach > 0) {
          const room = floor.limit(a.angle) - floor.inner;
          a.reach = Math.max(0, a.reach - (dt * size * 2) / Math.max(1, room));
        } else {
          const travel = dt * (now < a.settleUntil ? 3.2 : 0.52);
          a.angle = wrap(a.angle + clamp(wrap(goal - a.angle), -travel, travel));
        }
      }
      const running = !!a.run;
      const point = floor.position(a.angle, a.reach);
      const x = cx + point.x,
        y = cy + point.y;
      const vx = point.x - before.x,
        vy = point.y - before.y;
      const distance = Math.hypot(vx, vy);
      const dx = vx / (distance || 1),
        dy = vy / (distance || 1);
      if (distance > 0.03) {
        const turn = Math.cos(a.angle) * dy - Math.sin(a.angle) * dx;
        if (Math.abs(turn) > 0.01) a.dir = Math.sign(turn);
        a.facing = Math.abs(dx) > 0.63 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      }
      // Wrap long names at the sides. On zoom the tag leaves with its owner.
      const flank = a.halfTag > 33 && y > size / 2 + 36 && Math.abs(Math.cos(a.angle)) > 0.68;
      a.label.classList.toggle('flank', flank);
      const halfTag = flank ? 33 : a.halfTag;
      const shift = clamp(x, halfTag + 2, width - halfTag - 2) - x;
      a.label.style.left = Math.round(size / 2 + clamp(shift, -halfTag, halfTag)) + 'px';
      a.steps += distance / (running || walking ? 12 : 5);
      const step = calm.matches || distance < 0.04 || waiting ? 0 : Math.floor(a.steps) % 4;
      paintPerson(a, waiting ? 'down' : a.facing || 'down', step, running);
      a.button.classList.toggle('walking', walking);
      a.button.classList.toggle('waiting', waiting);
      a.button.classList.toggle('running', running);
      a.button.style.transform =
        'translate3d(' + Math.round(x - size / 2) + 'px,' + Math.round(y - size / 2) + 'px,0)';
      a.button.style.zIndex = running
        ? '2000'
        : walking || waiting
          ? '1900'
          : String(Math.max(0, Math.round(y)));
      if (running && !calm.matches && now - a.dustAt > 80) {
        puff(x - dx * size * 0.25, y + size * 0.42 - dy * size * 0.25);
        a.dustAt = now;
      }
    });
    if (!showingPath && !guide.hidden) guide.hidden = true;
  }
  return {
    portrait,
    cheerSprite,
    resize,
    sync,
    draw,
    dash,
    walkTo,
    follow,
    snapshot,
    get margin() {
      return size + 4;
    },
  };
})();
