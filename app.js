'use strict';
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
function node(tag, cls, text) {
  let el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}
const click = (id, fn) => $(id).addEventListener('click', fn);
let toasting;
function toast(s) {
  clearTimeout(toasting);
  $('toast').hidden = false;
  $('toast').textContent = s;
  toasting = setTimeout(() => ($('toast').hidden = true), 2300);
}
// Pack plates in concentric rings with just over one plate diameter between centres.
function packing(n) {
  if (!n) return { spots: [], span: 3, hub: 0.86 };
  let rings = 1;
  while (n > 3 * rings * (rings + 1) + 2 * rings + 1) rings++;
  if (n > 22 && rings === 2) rings = 3;
  let used = 0,
    radius = 0,
    spots = [],
    hub = 0.86;
  for (let k = 1; k <= rings; k++) {
    let count = Math.round((n * k * (k + 1)) / (rings * (rings + 1))) - used;
    radius = Math.max(
      radius + 1.047,
      count <= 2 ? 0 : 1.03 / (2 * Math.sin(Math.PI / count)),
      k === 1 ? 1.053 : 0,
    );
    if (k === 1) hub = Math.min(1.32, 2 * radius - 1.25);
    for (let j = 0; j < count; j++) {
      const a = (TAU * j) / count - Math.PI / 2 + (k % 2 ? 0 : Math.PI / count);
      spots.push({ x: radius * Math.cos(a), y: radius * Math.sin(a) });
    }
    used += count;
  }
  return { spots, span: (2 * (radius + 0.536)) / 0.852, hub };
}
const stage = $('stage'),
  table = $('table'),
  buttons = new Map(),
  clamp = (v, a, b) => Math.max(a, Math.min(v, b));
let scale = 1,
  panX = 0,
  panY = 0,
  base = 0,
  D = 0,
  autoFit = true,
  hasWalked = false,
  ignoreTap = 0;
function bound() {
  const maxX = autoFit ? 0 : Math.max(0, (D - stage.clientWidth) / 2 + walkers.margin),
    maxY = autoFit ? 0 : Math.max(0, (D - stage.clientHeight) / 2 + walkers.margin + 15);
  panX = clamp(panX, -maxX, maxX);
  panY = clamp(panY, -maxY, maxY);
  table.style.transform = 'translate(calc(-50% + ' + panX + 'px),calc(-50% + ' + panY + 'px))';
}
function layout(freshId) {
  if ($('tablePage').hidden) return;
  const rows = plates(),
    n = rows.length,
    { spots, span, hub } = packing(n);
  const space = walkers.resize(stage.clientWidth, stage.clientHeight);
  // Pull the view back gradually as the table fills, keeping the walking lane visible.
  base = space * Math.max(0.57, Math.sqrt((n + 6) / 26) * 0.94);
  const framed = n <= 20 ? 1 : (space * (1 - 0.06 * Math.exp((20 - n) / 25))) / base;
  if (autoFit) scale = framed;
  D = base * scale;
  bound();
  table.style.width = D + 'px';
  table.style.height = D + 'px';
  pixelStep = 1 / (window.devicePixelRatio || 1);
  const unit = D / span;
  $('count').style.width = (hub / span) * 89 + '%';
  $('count').style.fontSize = unit * hub * (n >= 100 ? 0.29 : 0.365) + 'px';
  $('count').firstElementChild.textContent = n;
  $('count').setAttribute('aria-label', '查看整桌菜单，共 ' + n + ' 道菜');
  const ids = new Set(rows.map((d) => d.id));
  for (const [id, btn] of buttons)
    if (!ids.has(id)) {
      buttons.delete(id);
      btn.remove();
    }
  rows.forEach((d, i) => {
    let b = buttons.get(d.id),
      spot = spots[i];
    if (!b) {
      b = node('button', 'plate');
      b.dataset.id = d.id;
      b.style.left = '50%';
      b.style.top = '50%';
      b.x = spot.x;
      b.y = spot.y;
      b.onclick = () => {
        if (performance.now() > ignoreTap) editPlate(d.id);
      };
      $('plates').appendChild(b);
      buttons.set(d.id, b);
    }
    b.tx = spot.x;
    b.ty = spot.y;
    b.style.width = 100 / span + '%';
    b.setAttribute('aria-label', d.n + '，' + d.a + '上的菜，' + china[d.p][0] + '盘');
    glaze(b, d.p);
    inscribe(b, d.n, unit);
    if (d.id === freshId) {
      b.classList.add('arrive');
      setTimeout(() => b.classList.remove('arrive'), 610);
      setTimeout(() => {
        if (!b.isConnected || $('tablePage').hidden) return;
        let rect = b.getBoundingClientRect(),
          area = stage.getBoundingClientRect();
        if (!pointers.size) {
          const x = rect.x + rect.width / 2,
            y = rect.y + rect.height / 2,
            pad = rect.width * 0.76;
          panX += clamp(x, area.left + pad, area.right - pad) - x;
          panY += clamp(y, area.top + pad, area.bottom - pad) - y;
          bound();
        }
        let r = b.getBoundingClientRect();
        confetti(r.x + r.width / 2, r.y + r.height / 2);
      }, 450);
    }
  });
  $('tip').innerHTML =
    icon('hand') + (D > space * 1.06 ? '拖动看全桌' : hasWalked ? '点盘子吃菜' : '点空地走动');
  $('smaller').disabled = scale <= 0.341;
  $('bigger').disabled = scale >= 2.49;
  paint();
}
let lastFrame = -1;
// Align the moving text with device pixels without changing the table's rotation speed.
const pixelSnap = CSS.supports('transform', 'translate3d(round(nearest, 1%, 1px),0,0)');
let pixelStep;
function plateOffset(pct) {
  const amount = pct.toFixed(3) + '%';
  return pixelSnap ? 'round(nearest, ' + amount + ', ' + pixelStep + 'px)' : amount;
}
function paint() {
  const t = ((Date.now() % 96000) / 96000) * TAU,
    co = Math.cos(t),
    si = Math.sin(t);
  $('wood').style.transform = 'rotate(' + t + 'rad)';
  for (let b of buttons.values()) {
    b.x += (b.tx - b.x) * 0.24;
    b.y += (b.ty - b.y) * 0.24;
    const x = (co * b.x - si * b.y) * 100 - 50,
      y = (si * b.x + co * b.y) * 100 - 50;
    b.style.transform = 'translate3d(' + plateOffset(x) + ',' + plateOffset(y) + ',0)';
  }
}
function frame(now) {
  if (admitted && !$('tablePage').hidden && now - lastFrame > 25) {
    walkers.draw(now, panX, panY, table.getBoundingClientRect().width / 2);
    paint();
    lastFrame = now;
  }
  requestAnimationFrame(frame);
}
function zoom(next) {
  let prev = scale;
  autoFit = false;
  scale = clamp(next, 0.34, 2.5);
  panX *= scale / prev;
  panY *= scale / prev;
  layout();
}
click('fit', () => {
  autoFit = true;
  panX = panY = 0;
  layout();
});
click('smaller', () => zoom(scale / 1.18));
click('bigger', () => zoom(scale * 1.18));
const pointers = new Map();
function distance() {
  const [a, b] = pointers.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
}
stage.addEventListener('pointerdown', (e) => {
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, beginX: e.clientX, beginY: e.clientY });
  if (pointers.size >= 2) stage.classList.add('drag');
});
stage.addEventListener('pointermove', (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  if (!stage.classList.contains('drag') && Math.hypot(e.clientX - p.beginX, e.clientY - p.beginY) < 7)
    return;
  stage.classList.add('drag');
  ignoreTap = performance.now() + 275;
  try {
    stage.setPointerCapture(e.pointerId);
  } catch {}
  const two = pointers.size === 2,
    prev = two ? distance() : 0;
  if (!two) {
    panX += e.clientX - p.x;
    panY += e.clientY - p.y;
    bound();
  }
  p.x = e.clientX;
  p.y = e.clientY;
  if (two && prev > 8) zoom((scale * distance()) / prev);
});
function endDrag(e) {
  if (stage.classList.contains('drag')) ignoreTap = performance.now() + 275;
  pointers.delete(e.pointerId);
  if (!pointers.size) stage.classList.remove('drag');
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
stage.addEventListener('click', (e) => {
  if (
    !admitted ||
    modal ||
    e.target !== stage ||
    e.button !== 0 ||
    pointers.size ||
    performance.now() < ignoreTap
  )
    return;
  const rect = table.getBoundingClientRect();
  if (
    walkers.walkTo(
      e.clientX - rect.left - rect.width / 2,
      e.clientY - rect.top - rect.height / 2,
      rect.width / 2,
      panX,
      panY,
    )
  ) {
    hasWalked = true;
    if (autoFit) $('tip').innerHTML = icon('hand') + '点盘子吃菜';
  }
});
stage.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    zoom(scale * (e.deltaY > 0 ? 0.93 : 1.075));
  },
  { passive: false },
);
let modal = '',
  editing = '',
  returnFocus,
  feedIndex = 0,
  feedTimer,
  events = [];
const root = $('body');
function close() {
  $('veil').hidden = true;
  document.querySelector('main').inert = !admitted;
  modal = '';
  editing = '';
  root.replaceChildren();
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
}
function show(kind, title) {
  if (!modal) {
    returnFocus = document.activeElement;
    document.querySelector('main').inert = true;
  }
  modal = kind;
  editing = '';
  $('heading').textContent = title;
  root.replaceChildren();
  $('veil').hidden = false;
  root.scrollTop = 0;
  $('close').focus({ preventScroll: true });
}
click('close', close);
click('veil', (e) => {
  if (e.target === $('veil')) close();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal) close();
});
function paragraph(s, c) {
  const p = node('p', c, s);
  root.append(p);
  return p;
}
function field(placeholder, value = '', length = 12) {
  let i = node('input');
  i.placeholder = placeholder;
  i.value = value;
  i.autocomplete = 'off';
  i.maxLength = length;
  i.setAttribute('aria-label', placeholder);
  root.append(i);
  return i;
}
function actions(...items) {
  return addActions(root, ...items);
}
function addActions(parent, ...items) {
  const group = node('div', 'actions');
  parent.append(group);
  for (let [word, fn, style] of items) {
    let b = node('button', style || 'solid', word);
    b.onclick = fn;
    group.append(b);
  }
  return group;
}
function onStatus(mode) {
  const status = $('status');
  status.className = mode;
  status.querySelector('span').textContent =
    mode === 'online'
      ? people().length + ' 人同桌'
      : mode === 'connecting'
        ? '正在连桌'
        : mode === 'offline'
          ? '断线重连中'
          : '本地试玩';
  walkers.sync();
  if (modal === 'people') renderPeople();
  if (modal === 'feed') drawTargets();
}
function renderPeople() {
  root.replaceChildren();
  const connected = wire.mode() === 'online';
  paragraph(
    connected ? '已连桌 · ' + people().length + ' 人在线' : '还没连上，当前操作会先保存在本机。',
    'focus',
  );
  for (const [id, { nick, avatar }] of presentDiners()) {
    let row = node('div', 'row');
    row.append(
      walkers.portrait(avatar),
      node('strong', '', nick),
      node('small', '', id === playerId ? '我' : '同桌'),
    );
    root.append(row);
  }
  if (!connected)
    actions([
      '重新连接',
      () => {
        close();
        wire.retry();
      },
    ]);
  else actions(['邀请好友', invite]);
  paragraph(
    '金色名字是你。点空地走过去，途中可以改道。到达后停 3 秒，再继续散步。点一下小人，大家都能看见他跑开。',
  );
  paragraph(
    '临时联机用 EMQX 公共测试服务转发加密消息。拿到邀请链接的人都能改这桌菜。请使用昵称，不要填写隐私信息。全员离开后，建议由原玩家先打开恢复菜单。',
    'explain',
  );
}
click('status', () => {
  show('people', '同桌好友');
  renderPeople();
});
function nickname(value) {
  const n = clean(value, 48);
  if (!n.replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')) return '';
  return n;
}
const suggestNick = () =>
  pick([
    '米饭杀手',
    '麻辣小虾',
    '鱼丸粗面',
    '小馋猫',
    '柠檬精',
    '锅烧大王',
    '加菜队长',
    '群宠团子',
    '一口一个',
  ]);
function avatarPicker(parent) {
  const picker = node('fieldset', 'avatarPicker');
  picker.append(node('legend', '', '选择形象'));
  const grid = node('div', 'avatars');
  for (const key of avatarKeys) {
    const label = node('label');
    const radio = node('input');
    radio.type = 'radio';
    radio.setAttribute('aria-label', avatarNames[key]);
    radio.name = parent.id + '-avatar';
    radio.value = key;
    radio.checked = key === avatarId;
    const tile = node('span', 'avatarTile');
    tile.append(walkers.portrait(key));
    label.append(radio, tile);
    grid.append(label);
  }
  picker.append(grid);
  parent.append(picker);
  return () => picker.querySelector('input:checked').value;
}
function refreshProfile() {
  $('nick').textContent = nameTag;
  $('rename').setAttribute('aria-label', nameTag + '，修改昵称和形象');
  $('myPortrait').setAttribute('aria-label', avatarNames[avatarId] + '，更换形象');
  $('myIcon').replaceChildren(walkers.portrait(avatarId));
  $('myPortrait').replaceChildren(walkers.portrait(avatarId));
  walkers.sync();
  refreshActivity();
  if (modal === 'people') renderPeople();
}
// Keep one browser's tabs from announcing different outfits on each heartbeat.
window.addEventListener('storage', (event) => {
  if (!admitted || !['feast2.nick', 'feast2.avatar'].includes(event.key)) return;
  const nick = clean(storage.get('nick'), 8) || nameTag;
  const choice = avatarFor(playerId, storage.get('avatar'));
  if (nameTag === nick && avatarId === choice) return;
  ownProfile(nick, nameTag);
  nameTag = nick;
  avatarId = choice;
  refreshProfile();
  wire.send('hi');
});
click('profile', () => {
  show('profile', '昵称和形象');
  let f = field('输入昵称，最多 8 个字', nameTag, 48);
  const selected = avatarPicker(root);
  function submit() {
    const n = nickname(f.value);
    if (!n) return toast('先取个昵称吧');
    if (Array.from(n).length > 8) return toast('昵称最多 8 个字');
    rename(n, selected());
    refreshProfile();
    close();
    toast('已保存昵称和形象');
  }
  actions(
    [
      '换个昵称',
      () => {
        f.value = suggestNick();
      },
      'line',
    ],
    ['保存', submit],
  );
  f.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) submit();
  };
});
function invite() {
  show('invite', '邀请好友');
  paragraph('扫码或复制下面的链接，和你坐同一桌。');
  if (typeof qrcode === 'function') {
    let qr = qrcode(0, 'M');
    qr.addData(shareLink);
    qr.make();
    const box = node('div');
    box.id = 'qr';
    box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 12, scalable: true });
    root.append(box);
  }
  let url = field('房间链接', shareLink, shareLink.length);
  url.id = 'url';
  url.readOnly = true;
  url.onclick = () => url.select();
  async function copy() {
    try {
      await navigator.clipboard.writeText(shareLink);
      toast('同桌链接已复制，发到群里吧');
    } catch {
      url.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {}
      toast(ok ? '已复制同桌链接' : '请长按选中的链接复制');
    }
  }
  const opts = [['复制同桌链接', copy]];
  if (navigator.share)
    opts.unshift([
      '分享',
      async () => {
        try {
          await navigator.share({ title: document.title, text: document.title, url: shareLink });
        } catch (e) {
          if (e.name !== 'AbortError') copy();
        }
      },
      'line',
    ]);
  actions(...opts);
  paragraph('拿到链接就能上菜和吃菜。临时联机不保证长期保存，建议开席时留一人在线。', 'explain');
}
click('invite', invite);
function palettePicker(sample, color, onPick) {
  let pal = node('div', 'palette');
  root.append(pal);
  function select(p) {
    glaze(sample, p);
    onPick(p);
    [...pal.children].forEach((el, i) => {
      el.setAttribute('aria-pressed', i === p);
      el.innerHTML = i === p ? icon('ok') : '';
    });
  }
  china.forEach(([name], p) => {
    let b = node('button', 'dot');
    glaze(b, p);
    b.setAttribute('aria-label', name + '色盘子');
    b.onclick = () => select(p);
    pal.append(b);
  });
  select(color);
}
function allowAdd() {
  if (plates().length >= 120) {
    toast('已经摆了 120 道，先吃一道再来吧');
    return false;
  }
  return true;
}
function put(name, p) {
  if (!allowAdd()) return;
  close();
  change('add', name ?? randomDish(), p);
  if (wire.mode() !== 'online') toast('已放上本桌，联网后同步');
}
click('addDish', () => {
  if (!allowAdd()) return;
  show('new', '自己加菜');
  const sample = node('div', 'sample');
  root.append(sample);
  inscribe(sample, '我的拿手菜', 112);
  let f = field('写个菜名，最多 12 个字'),
    color;
  f.oninput = () => inscribe(sample, clean(f.value) || '我的拿手菜', 112);
  palettePicker(sample, Math.floor(Math.random() * china.length), (p) => (color = p));
  function submit() {
    const s = clean(f.value);
    if (!s) {
      toast('菜名还没写呢');
      f.focus();
      return;
    }
    put(s, color);
  }
  actions(['端上桌', submit]);
  f.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) submit();
  };
});
click('random', () => {
  put(null, Math.floor(Math.random() * china.length));
});
function editPlate(id) {
  let d = records.get(id);
  if (!d || removed(id)) return;
  show('edit', '这道菜');
  editing = id;
  const sample = node('div', 'sample');
  root.append(sample);
  glaze(sample, d.p);
  inscribe(sample, d.n, 112);
  paragraph(d.n + (d.n === '柳州螺蛳粉火锅' ? '（中辣，锅烧加量）' : ''), 'focus');
  const author = node('div', 'servedBy');
  const who = playerName(d.owner, d.a);
  author.append(node('strong', '', who), document.createTextNode(' 端上了这道菜'));
  root.append(author);
  const group = actions(
    ['投喂', () => chooseDiner(d), 'line'],
    [
      '吃掉',
      () => {
        close();
        change('eat', d);
      },
    ],
  );
  group.firstElementChild.prepend(node('i', 'sprite bun'));
}
function chooseDiner(d) {
  if (removed(d.id)) return close();
  show('feed', '投喂给谁？');
  editing = d.id;
  const dish = node('div', 'feedDish');
  const plate = node('span', 'dot');
  glaze(plate, d.p);
  dish.append(plate, node('strong', '', d.n));
  const list = node('div');
  list.id = 'diners';
  root.append(dish, list);
  drawTargets();
}
function drawTargets() {
  const list = $('diners');
  const targets = feedTargets();
  const online = wire.mode() === 'online';
  const signature = JSON.stringify([online, ...targets]);
  // Leave an unchanged list in place during heartbeats, including its focus.
  if (list.dataset.roster === signature) return;
  list.dataset.roster = signature;
  const id = editing;
  list.replaceChildren();
  const back = ['返回菜品', () => editPlate(id), 'line'];
  if (!targets.size) {
    const empty = node('div', 'feedEmpty');
    empty.append(
      node('i', 'sprite friends'),
      node('span', '', online ? '还没有其他人在线' : '连上餐桌后才能投喂'),
    );
    list.append(empty);
    addActions(list, back, online ? ['邀请好友', invite] : ['重新连接', () => wire.retry()]);
    return;
  }
  list.append(node('p', 'feedHint', '选一位在线群友，对方吃菜 +1'));
  const rows = node('div', 'feedRows');
  for (const [pid, guest] of targets) {
    const b = node('button', 'row');
    b.append(
      walkers.portrait(guest.avatar),
      node('strong', '', guest.nick),
      node('span', 'feedAction', '投喂'),
    );
    b.setAttribute('aria-label', '投喂给' + guest.nick);
    b.onclick = () => {
      if (editing !== id || modal !== 'feed') return;
      const d = records.get(id);
      if (!d || removed(id)) {
        close();
        return toast('这道菜已经不在桌上了');
      }
      if (!feedTargets().has(pid)) {
        drawTargets();
        return toast('对方暂时不在线，菜还在桌上');
      }
      close();
      if (!change('feed', d, pid)) toast('投喂未成功，菜还在桌上');
    };
    rows.append(b);
  }
  list.append(rows);
  addActions(list, back);
}
function menu() {
  show('list', '整桌菜单');
  const f = field('搜菜名或上菜人 · 共 ' + plates().length + ' 道');
  f.id = 'search';
  const target = node('div');
  target.id = 'items';
  root.append(target);
  f.oninput = drawMenu;
  drawMenu();
}
function drawMenu() {
  let target = $('items'),
    q = clean($('search').value).toLowerCase();
  target.replaceChildren();
  let rows = plates().reverse();
  $('search').placeholder = '搜菜名或上菜人 · 共 ' + rows.length + ' 道';
  for (let d of rows.filter((d) =>
    (d.n + ' ' + d.a + ' ' + playerName(d.owner, d.a)).toLowerCase().includes(q),
  )) {
    let b = node('button', 'row'),
      dot = node('span', 'dot');
    glaze(dot, d.p);
    b.append(dot, node('strong', '', d.n), node('small', '', playerName(d.owner, d.a)));
    b.insertAdjacentHTML('beforeend', icon('arrow'));
    b.onclick = () => editPlate(d.id);
    target.appendChild(b);
  }
  if (!target.children.length)
    target.append(node('p', '', q ? '没有找到这道菜' : '桌子空啦，快来加菜吧！'));
}
click('count', () => {
  if (performance.now() > ignoreTap) menu();
});
click('list', menu);
const boards = {
  add: ['上菜榜', '每端上一道菜记 1 次，开席的 20 道菜不计入。', '还没人上菜，来做第一个上菜的人吧！'],
  eat: ['吃菜榜', '自己吃、随机吃、被投喂，每道菜都记 1 次。', '还没人动筷，点一道菜尝尝吧！'],
};
let boardKey = 'add',
  boardSignature = '';
function rankSignature() {
  return JSON.stringify(leaderboard(boardKey));
}
function drawBoard() {
  const rows = leaderboard(boardKey);
  boardSignature = JSON.stringify(rows);
  const scroll = root.scrollTop;
  root.replaceChildren();
  const tabs = node('div', 'historyTabs rankTabs');
  for (const [k, [label]] of Object.entries(boards)) {
    const tab = node('button', '', label);
    tab.setAttribute('aria-pressed', boardKey === k);
    tab.onclick = () => {
      boardKey = k;
      root.scrollTop = 0;
      drawBoard();
    };
    tabs.appendChild(tab);
  }
  root.append(tabs);
  const mine = rows.find((row) => row.key === playerId);
  const summary = node('div', 'rankSummary');
  summary.append(node('i', 'sprite trophy'));
  summary.append(
    node('strong', '', mine ? '我的排名 · 第 ' + mine.rank + ' 名' : '我还没上榜'),
    node('span', '', (mine?.count || 0) + ' 道'),
  );
  root.append(summary);
  paragraph(boards[boardKey][1], 'scoreRule');
  if (!rows.length) paragraph(boards[boardKey][2], 'boardEmpty');
  for (const row of rows) {
    const line = node('div', 'row rankRow' + (row === mine ? ' myRank' : ''));
    line.dataset.place = row.rank;
    line.append(node('span', 'place', String(row.rank)), node('strong', '', row.name));
    if (row === mine) line.append(node('small', '', '我'));
    line.append(node('b', 'result', row.count + ' 道'));
    root.append(line);
  }
  root.scrollTop = scroll;
}
click('ranks', () => {
  show('rank', '本桌排行榜');
  drawBoard();
});
function announcement(d) {
  let line = node('div');
  if (!d) {
    line.textContent = '一人加道菜，看看这桌能摆多大！';
    return line;
  }
  if (d.feeder) {
    line.append(
      node('strong', '', playerName(d.feeder, d.fedBy)),
      document.createTextNode(' 给 '),
      node('strong', '', playerName(d.who, d.by)),
      document.createTextNode(' 投喂了 '),
      node('b', '', d.n),
    );
    return line;
  }
  line.append(
    node('strong', '', playerName(d.who, d.by)),
    document.createTextNode(d.kind === 'eat' ? ' 吃掉了 ' : ' 端上了 '),
    node('b', '', d.n),
  );
  return line;
}
function ticker() {
  clearTimeout(feedTimer);
  if ($('tablePage').hidden) return;
  const line = announcement(events[feedIndex % Math.max(1, events.length)]);
  $('feed').replaceChildren(line);
  const overflow = line.scrollWidth - $('feed').clientWidth,
    duration = overflow > 0 ? Math.max(3900, 2000 + overflow * 25) : 3400;
  if (overflow > 0)
    line.animate(
      [
        { translate: '0 0' },
        { translate: '0 0', offset: 0.22 },
        { translate: -overflow + 'px 0', offset: 0.88 },
        { translate: -overflow + 'px 0' },
      ],
      { duration, fill: 'forwards' },
    );
  feedTimer = setTimeout(() => {
    feedIndex++;
    ticker();
  }, duration);
}
let reportFilter = 'all';
const navButtons = [...document.querySelectorAll('nav [data-page]')];
const filters = [...$('filters').children];
function goToPage(next) {
  for (const button of navButtons) {
    const active = button.dataset.page === next;
    $(button.getAttribute('aria-controls')).hidden = !active;
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  if (next === 'table') {
    layout();
    ticker();
  } else {
    clearTimeout(feedTimer);
    drawJournal();
    $(next + 'Page').scrollTop = 0;
  }
}
for (const button of navButtons) {
  button.onclick = () => goToPage(button.dataset.page);
}
for (const button of filters) {
  button.onclick = () => {
    reportFilter = button.dataset.kind;
    drawJournal();
  };
}
for (const button of document.querySelectorAll('[data-board]')) {
  button.onclick = () => {
    boardKey = button.dataset.board;
    $('ranks').click();
  };
}
click('news', () => {
  reportFilter = 'all';
  goToPage('report');
});
click('mealClock', () => {
  reportFilter = 'eat';
  goToPage('report');
});
click('rename', () => $('profile').click());
function changeLook() {
  show('avatar', '更换形象');
  const selected = avatarPicker(root);
  actions(
    ['取消', close, 'line'],
    [
      '保存',
      () => {
        const next = selected();
        close();
        if (next === avatarId) return;
        rename(nameTag, next);
        refreshProfile();
        toast('形象已更新');
      },
    ],
  );
}
click('myPortrait', changeLook);
click('changeLook', changeLook);

const actionLabels = { add: '上菜', eat: '吃菜' };
function drawJournal() {
  if (!$('tablePage').hidden) return;
  const mine = !$('mePage').hidden;
  const page = mine ? 'me' : 'report',
    log = $(page + 'Log');
  $('myNick').textContent = nameTag;
  for (const button of $(page + 'Stats').children) {
    const key = button.dataset.board,
      ranks = leaderboard(key),
      self = ranks.find((row) => row.key === playerId);
    const score = mine ? self?.count || 0 : ranks.reduce((n, row) => n + row.count, 0);
    const tied = ranks.filter((r) => r.rank === 1).length;
    button.querySelector('strong').textContent = score;
    button.querySelector('small').textContent = mine
      ? self
        ? '第 ' + self.rank + ' 名'
        : '未上榜'
      : ranks.length
        ? tied > 1
          ? tied + ' 人并列第一'
          : '榜首 ' + ranks[0].name
        : '等你上榜';
  }
  for (const button of filters)
    button.setAttribute('aria-pressed', reportFilter === button.dataset.kind);
  const rows = activity().filter((row) =>
    mine
      ? row.who === playerId || row.feeder === playerId
      : reportFilter === 'all' || row.kind === reportFilter,
  );
  const frag = document.createDocumentFragment();
  const drawRow = ({ kind, who, by, n, at, random, feeder, fedBy }) => {
    const line = node('div', 'logRow ' + kind);
    let label = random ? '随机吃' : actionLabels[kind];
    const content = node('div');
    if (feeder) {
      const from = playerName(feeder, fedBy),
        to = playerName(who, by);
      const received = mine && who === playerId;
      label = received ? '被投喂' : '投喂';
      content.append(
        node('small', '', received ? '来自 ' + from : mine ? '送给 ' + to : from + ' → ' + to),
      );
    } else if (!mine) content.append(node('small', '', playerName(who, by)));
    content.append(node('b', '', n));
    line.append(node('span', 'tag', label), content);
    if (at) {
      const when = new Date(at);
      const time = node(
        'time',
        '',
        [when.getHours(), when.getMinutes(), when.getSeconds()]
          .map((x) => String(x).padStart(2, '0'))
          .join(':'),
      );
      time.dateTime = when.toISOString();
      line.append(time);
    }
    frag.append(line);
  };
  rows.forEach(drawRow);
  if (!rows.length) {
    const empty = node('div', 'empty');
    empty.append(node('i', 'sprite ' + (mine ? 'bun' : 'feast')));
    empty.append(
      node(
        'p',
        '',
        mine
          ? '你还没动筷，先去餐桌尝尝吧！'
          : reportFilter === 'all'
            ? '开席啦，等大家来加菜！'
            : boards[reportFilter][2],
      ),
    );
    const back = node('button', 'line', '去餐桌');
    back.onclick = () => goToPage('table');
    empty.append(back);
    frag.append(empty);
  }
  log.replaceChildren(frag);
}
// A nickname update may also resolve previously anonymous activity.
function refreshActivity(newDish = false) {
  events = activity()
    .concat(
      plates()
        .filter((d) => !d.v)
        .map((d) => ({ kind: 'add', by: d.a, n: d.n })),
    )
    .slice(0, 50);
  if (newDish) feedIndex = 0;
  const current = events[feedIndex % Math.max(1, events.length)];
  if (newDish || (current && $('feed').textContent !== announcement(current).textContent)) ticker();
  if (modal === 'rank' && boardSignature !== rankSignature()) drawBoard();
  drawJournal();
}
function onDishes(deltas, live, meal) {
  const last = deltas[deltas.length - 1];
  layout(live && last.op === 'add' ? last.id : null);
  if (editing && removed(editing)) {
    const wasEaten = isMeal(finalDish(editing));
    close();
    if (!meal) toast(wasEaten ? '这道菜已经被吃掉了' : '这道菜已经不在桌上了');
  }
  if (modal === 'list') drawMenu();
  refreshActivity(true);
}
function enter() {
  admitted = true;
  $('entry').hidden = true;
  document.querySelector('main').inert = false;
  refreshProfile();
  supper.start();
  wire.start();
}
const nameInput = $('guestName'),
  hint = $('nameHelp');
let entryAvatar;
function clearWarning() {
  hint.textContent = '';
  nameInput.removeAttribute('aria-invalid');
}
nameInput.oninput = clearWarning;
click('suggestName', () => {
  nameInput.value = suggestNick();
  clearWarning();
});
$('welcome').onsubmit = (e) => {
  e.preventDefault();
  if (admitted) return;
  const nick = nickname(nameInput.value);
  if (!nick || Array.from(nick).length > 8) {
    hint.textContent = nick ? '昵称最多 8 个字哦' : '请先写个昵称，或者点骰子选一个';
    nameInput.setAttribute('aria-invalid', 'true');
    nameInput.focus();
    return;
  }
  rename(nick, entryAvatar());
  enter();
};
drawWood();
onDishes([], false);
ready = true;
requestAnimationFrame(frame);
if (admitted) enter();
else {
  entryAvatar = avatarPicker($('entryLook'));
  nameInput.value = nameTag;
  $('entry').hidden = false;
}
let resizeTimer;
function resize() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    layout();
    ticker();
  }, 55);
}
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(stage);
