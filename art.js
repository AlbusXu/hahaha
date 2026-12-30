'use strict';
const $ = (id) => document.getElementById(id),
  TAU = 2 * Math.PI;
const china = [
  ['奶黄', '#fff8d9', '#ffdb81', '#dd8820', '#b47018', '#702907'],
  ['青瓷', '#e0fff0', '#83e4c1', '#179478', '#1c7b65', '#114f40'],
  ['桃花', '#fff2ee', '#ffafad', '#e86160', '#bd4348', '#7f2025'],
  ['天青', '#e7faff', '#91d9ff', '#287dbc', '#28639c', '#124575'],
  ['玉白', '#fffefa', '#fff3d4', '#c79a53', '#be8037', '#623716'],
  ['丁香', '#f9efff', '#d7b7ff', '#9569ca', '#8151ae', '#572586'],
  ['蜜橘', '#fff0ce', '#ffbc80', '#ed702b', '#cc5d25', '#7a250e'],
];
function glaze(el, k) {
  const p = china[k];
  ['--light', '--mid', '--rim', '--edge', '--fg'].forEach((v, i) => el.style.setProperty(v, p[i + 1]));
  el.dataset.glaze = k;
}
function inscribe(el, text, size) {
  let ss = Array.from(text),
    n = ss.length,
    lines = 1;
  if (n >= 4) lines = 2;
  if (n >= 7) lines = 3;
  if (n > 12) lines = 4;

  const splits = {
    松露炒帝皇蟹: ['松露炒', '帝皇蟹'],
    冬虫夏草阿胶炖老鸽: ['冬虫夏草', '阿胶炖', '老鸽'],
    柳州螺蛳粉火锅: ['柳州', '螺蛳粉', '火锅'],
    漂亮国进口烤牛肉: ['漂亮国', '进口', '烤牛肉'],
    砂锅土豆烧鲍鱼: ['砂锅', '土豆烧', '鲍鱼'],
    白灼广东菜心: ['白灼', '广东', '菜心'],
    腐乳炒通菜: ['腐乳', '炒通菜'],
    清蒸大闸蟹: ['清蒸', '大闸蟹'],
    波士顿龙虾: ['波士顿', '龙虾'],
    澳洲大龙虾: ['澳洲', '大龙虾'],
    鲍汁大连参: ['鲍汁', '大连参'],
    清蒸石斑鱼: ['清蒸', '石斑鱼'],
  };
  let parts = Object.prototype.hasOwnProperty.call(splits, text) ? splits[text] : [];
  if (!parts.length) {
    for (let i = 0; i < lines; i++)
      parts.push(ss.splice(0, Math.ceil(ss.length / (lines - i))).join(''));
  }
  let m = Math.max(...parts.map((s) => Array.from(s).length));
  el.style.fontSize = size * Math.min(0.285, 0.72 / m, 0.65 / parts.length) + 'px';
  if (el.dataset.label !== text) {
    el.dataset.label = text;
    el.replaceChildren();
    for (let line of parts) {
      let span = document.createElement('span');
      span.textContent = line;
      el.appendChild(span);
    }
  }
}
function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function gradient(g, colors) {
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c));
  return g;
}
function circle(g, x, y, r, fill, line, lw = 1) {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (line) {
    g.strokeStyle = line;
    g.lineWidth = lw;
    g.stroke();
  }
}
function drawWood() {
  const g = $('wood').getContext('2d'),
    rand = randomStream(78);
  g.translate(720, 720);
  const gold = gradient(g.createLinearGradient(-500, -560, 500, 560), [
    '#9d460e',
    '#ffcd64',
    '#fff5ac',
    '#d37a1f',
    '#ffdd76',
    '#ba5714',
    '#ffc65d',
  ]);
  const disk = (r, color, line, w) => circle(g, 0, 0, r, color, line, w);
  disk(719, '#701e0c');
  disk(714, gold);
  disk(704, '#8e3110');
  disk(697, '#451607');
  disk(691, '#aa4213');
  disk(686, '#722109');
  // A repeating brass key-fret follows the circumference of the lacquered rim.
  for (let i = 0; i < 96; i++) {
    g.rotate(TAU / 96);
    g.beginPath();
    g.moveTo(-22, -656);
    g.lineTo(-15, -656);
    g.lineTo(-15, -680);
    g.lineTo(16, -680);
    g.lineTo(16, -659);
    g.lineTo(-4, -659);
    g.lineTo(-4, -671);
    g.lineTo(6, -671);
    g.strokeStyle = '#f6b049';
    g.lineWidth = 4;
    g.stroke();
  }
  disk(651, gold);
  disk(644, '#712309');
  disk(638, '#ffcd71');
  disk(633, '#511b0b');
  g.save();
  disk(
    625,
    gradient(g.createRadialGradient(-127, -180, 10, 0, 0, 660), [
      '#dc7540',
      '#be4f22',
      '#a73b18',
      '#923014',
      '#73210d',
    ]),
  );
  g.clip();
  for (let y = -632; y <= 634; y += 158) {
    g.fillStyle = rand() > 0.55 ? '#ffce6f11' : '#4c0a0915';
    g.fillRect(-650, y, 1300, 158);
    g.fillStyle = '#50140661';
    g.fillRect(-650, y, 1300, 3);
    g.fillStyle = '#ffd07a48';
    g.fillRect(-650, y + 3, 1300, 2);
    for (let j = 0; j < 66; j++) {
      let a = rand() * TAU,
        b = rand() * 30,
        u = rand() * 147 + y;
      g.beginPath();
      for (let x = -670; x <= 680; x += 8) {
        let yy =
          u + Math.sin(x * 0.012 + a) * b * 0.35 + Math.sin(x * 0.038 + a) * 3 + Math.sin(x * 0.005) * 7;
        g.lineTo(x, yy);
      }
      g.strokeStyle = rand() > 0.5 ? '#61250e22' : '#ffbf7120';
      g.lineWidth = rand() * 4;
      g.stroke();
    }
  }
  disk(606, null, '#fec06688', 3);
  disk(599, null, '#efa14655', 2);
  for (let j = 0; j < 24; j++) {
    g.rotate(TAU / 24);
    g.beginPath();
    g.moveTo(0, -112);
    g.bezierCurveTo(-60, -190, -42, -293, 0, -416);
    g.bezierCurveTo(42, -293, 60, -190, 0, -112);
    g.strokeStyle = '#f4a95440';
    g.lineWidth = 3;
    g.stroke();
  }
  g.restore();
  for (let i = 0; i < 8; i++) {
    g.rotate(TAU / 8);
    circle(g, 0, -670, 21, '#63230d', '#ffbf54', 3);
    for (let j = 0; j < 4; j++)
      circle(g, Math.cos((j * TAU) / 4) * 8, -670 + Math.sin((j * TAU) / 4) * 8, 5, '#ffcf67');
  }
}
function drawCloth() {
  let c = $('sky'),
    d = Math.min(devicePixelRatio || 1, 2),
    w = innerWidth,
    h = innerHeight,
    g = c.getContext('2d'),
    r = randomStream(363);
  c.width = w * d;
  c.height = h * d;
  g.scale(d, d);
  // Subtle woven scallops
  for (let j = 0; j < h / 24 + 2; j++)
    for (let i = -1; i < w / 64 + 2; i++) {
      const x = 64 * i + (j % 2) * 32,
        y = 24 * j;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.arc(x, y, 31 - k * 6, Math.PI, TAU);
        g.strokeStyle = '#ffbf6412';
        g.lineWidth = 1;
        g.stroke();
      }
    }
  function spark(x, y, s, a) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.globalAlpha = a;
    g.fillStyle = '#ffdc78';
    g.beginPath();
    g.moveTo(0, -1.4);
    for (let j = 0; j < 4; j++) {
      g.quadraticCurveTo(0.09, -0.09, 1.4, 0);
      g.rotate(TAU / 4);
    }
    g.fill();
    g.restore();
  }
  for (let i = 0; i < (w * h) / 3400; i++) {
    let x = r() * w,
      y = r() * h;
    if (i % 3) circle(g, x, y, r() * 1.8 + 0.4, '#ffce706e');
    else spark(x, y, r() * 4 + 2, r() * 0.65 + 0.1);
  }
  function boom(x, y, s) {
    g.save();
    g.translate(x, y);
    g.lineCap = 'round';
    for (let i = 0; i < 45; i++) {
      g.rotate(TAU / 45);
      let a = s * (0.5 + r() * 0.5);
      g.beginPath();
      g.moveTo(0, a * 0.33);
      g.quadraticCurveTo(0, a * 0.56, 2, a * 0.82);
      g.lineWidth = r() * 1.6 + 0.5;
      g.strokeStyle = '#ffce655e';
      g.stroke();
      circle(g, 3, a * 0.92, 1.3, '#ffd9808c');
    }
    g.restore();
  }
  boom(w * 0.04, h * 0.23, Math.min(120, w * 0.16));
  boom(w * 0.945, h * 0.13, Math.min(117, w * 0.17));
  boom(w * 0.986, h * 0.8, Math.min(148, w * 0.2));
  boom(w * 0.05, h * 0.69, Math.min(141, w * 0.16));
  function cloud(x, y, s, sign) {
    g.save();
    g.translate(x, y);
    g.scale(s * sign, s);
    const p = new Path2D(
      'M-6 0 Q28 -34 58 -3 C80 -19 115 -20 119 1 Q154 -5 164 19 Q205 24 229 0 Q212 41 128 38 Q80 25 50 51 L-9 83Z',
    );
    g.fillStyle = '#8b0d197f';
    g.fill(p);
    g.strokeStyle = '#ffc26770';
    g.lineWidth = 2.1;
    g.stroke(p);
    g.stroke(
      new Path2D(
        'M0 20 C26 -9 62 -2 52 16 S23 23 31 12 M70 7 C90 -18 119 0 104 13 S81 14 91 6 M110 22 Q162 33 190 22 M0 49 Q40 25 59 32',
      ),
    );
    g.restore();
  }
  let s = Math.min(1.5, w / 860);
  cloud(-8, h * 0.861, s, 1);
  cloud(w + 8, h * 0.82, s, -1);
  cloud(-13, h * 0.94, s * 1.7, 1);
  cloud(w + 12, h * 0.954, s * 1.8, -1);
  if (w > 720) {
    function lamp(x, y, s) {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      g.fillStyle = '#f9b24d';
      g.fillRect(-1.5, -480, 3, 510);
      circle(
        g,
        0,
        0,
        128,
        gradient(g.createRadialGradient(0, 0, 20, 0, 0, 124), ['#ffbe603b', '#ffc34400']),
      );
      const fill = gradient(g.createRadialGradient(-10, -5, 5, 0, 0, 66), [
        '#ff9e33',
        '#ee3016',
        '#9d0016',
      ]);
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.ellipse(0, 0, 68 - i * 22, 55, 0, 0, TAU);
        if (!i) {
          g.fillStyle = fill;
          g.fill();
        }
        g.strokeStyle = '#ffd268ce';
        g.lineWidth = 1.8;
        g.stroke();
      }
      g.fillStyle = '#ffcc6e';
      g.fillRect(-26, -56, 52, 9);
      g.fillRect(-25, 48, 50, 8);
      circle(g, 0, 64, 5, '#ffba42');
      g.fillStyle = '#ec5625';
      g.fillRect(-6, 70, 12, 44);
      g.fillStyle = '#ffc33a';
      g.fillRect(-7, 72, 14, 4);
      g.restore();
    }
    let q = Math.min(1.14, (w - 600) / 560);
    lamp(w * 0.105, 107, q);
    lamp(w * 0.045, 171, q * 0.52);
    lamp(w * 0.895, 107, q);
    lamp(w * 0.955, 171, q * 0.52);
  }
}
function confetti(x, y) {
  for (let i = 0; i < 26; i++) {
    const n = document.createElement('i'),
      a = (TAU * i) / 26,
      l = 38 + Math.random() * 95;
    n.style.cssText =
      'left:' +
      x +
      'px;top:' +
      y +
      'px;width:6px;height:10px;background:' +
      ['#ffe386', '#fff8c9', '#fc6d4d', '#70e4bf'][i % 4];
    $('fx').appendChild(n);
    const path = (m, dy, t) =>
      'translate(' +
      Math.cos(a) * l * m +
      'px,' +
      (Math.sin(a) * l * m + dy) +
      'px) rotate(' +
      t +
      'deg)';
    n.animate(
      [
        { opacity: 0, transform: path(0, 0, 0) },
        { opacity: 1, transform: path(0.76, -25, 90), offset: 0.34 },
        { opacity: 0, transform: path(1.2, 65, 380) },
      ],
      { duration: 670 + Math.random() * 260, easing: 'ease-out' },
    ).onfinish = () => n.remove();
  }
}
