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
  el.style.setProperty('--fg', p[5]);
  el.style.backgroundImage = plateSkin(k);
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
  let parts =
    SPECIAL_PLATES.get(text) || (Object.prototype.hasOwnProperty.call(splits, text) ? splits[text] : []);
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
// Build each palette once on a 32px grid. Labels stay in the DOM to keep
// small Chinese names sharp and readable during rotation and zoom.
const plateSkins = new Map();
function plateSkin(k) {
  if (plateSkins.has(k)) return plateSkins.get(k);
  const [, light, mid, rim, edge] = china[k];
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const r = Math.hypot(x - 15.5, y - 15.5);
      const lit = x + y < 29;
      if (r >= 16) continue;
      g.fillStyle =
        r >= 15
          ? '#431d28'
          : r >= 14
            ? lit
              ? '#fffbed'
              : edge
            : r >= 12.7
              ? lit
                ? mid
                : rim
              : r >= 11.9
                ? lit
                  ? rim
                  : mid
                : r >= 10.8 && lit
                  ? mid
                  : light;
      g.fillRect(x, y, 1, 1);
    }
  g.fillStyle = '#fff';
  for (const [x, y] of [
    [5, 8],
    [6, 7],
    [7, 6],
    [8, 5],
    [22, 27],
    [23, 26],
  ])
    g.fillRect(x, y, 2, 1);
  const skin = 'url(' + c.toDataURL() + ')';
  plateSkins.set(k, skin);
  return skin;
}
// Concentric bands of gilt trim and inlaid planks on a low-resolution disk.
function drawWood() {
  const canvas = $('wood'),
    size = canvas.width,
    mid = (size - 1) / 2;
  const g = canvas.getContext('2d'),
    rand = randomStream(18);
  const planks = ['#ac4928', '#c85a2c', '#ad4322', '#be552e', '#b04a26'];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x - mid,
        v = y - mid,
        r = Math.hypot(u, v),
        angle = Math.atan2(v, u);
      if (r > 96) continue;
      const t = Math.cos(angle * 4),
        y0 = y % 18;
      let color;
      if (r >= 94) color = '#37172a';
      else if (r >= 93) color = t > 0.15 ? '#ffde84' : '#ffaf3d';
      else if (r >= 92) color = '#bd5820';
      else if (r >= 87)
        color = Math.cos(angle * 48) > 0.9 && Math.abs(r - 89.5) < 1.45 ? '#ffb741' : '#78252a';
      else if (r >= 86) color = '#41142a';
      else if (r >= 84.5) color = t > 0 ? '#ffe581' : '#fda03c';
      else if (r >= 82.6) color = '#6d2622';
      else {
        color = planks[Math.floor(y / 18) % planks.length];
        if (y0 === 0) color = '#8b3024';
        if (y0 === 1) color = '#d86c32';
        if (y0 > 1 && rand() < 0.018) color = '#d47038';
        if (y0 > 2 && Math.sin((x + 11 * y) * 0.13 + Math.sin(y * 8)) > 0.84 && y % 3 === 0)
          color = '#973921';
        if (r >= 81.6) color = '#ed8b43';
      }
      g.fillStyle = color;
      g.fillRect(x, y, 1, 1);
    }
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16,
      x = Math.round(mid + 89.5 * Math.cos(a)),
      y = Math.round(mid + 89.5 * Math.sin(a));
    g.fillStyle = '#39152a';
    g.fillRect(x - 2, y - 2, 5, 5);
    g.fillStyle = i % 2 ? '#ee503b' : '#ffe476';
    g.fillRect(x - 1, y - 3, 3, 7);
    g.fillRect(x - 3, y - 1, 7, 3);
    g.fillStyle = i % 2 ? '#ffdb5d' : '#ba3c20';
    g.fillRect(x - 1, y - 1, 3, 3);
    g.fillStyle = '#fff5c3';
    g.fillRect(x - 1, y - 1, 1, 1);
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
