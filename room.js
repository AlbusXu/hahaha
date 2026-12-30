'use strict';
const MENU = [
  '烤全羊',
  '松露炒帝皇蟹',
  '澳洲大龙虾',
  '红烧鱼唇',
  '清蒸滑鸡',
  '鲍汁大连参',
  '清蒸大闸蟹',
  '红油大蚬',
  '冬虫夏草阿胶炖老鸽',
  '红烧大鱼',
  '砂锅土豆烧鲍鱼',
  '清蒸石斑鱼',
  '漂亮国进口烤牛肉',
  '波士顿龙虾',
  '柳州螺蛳粉火锅',
  '炒细粉',
  '新洲炒粉',
  '腐乳炒通菜',
  '白灼广东菜心',
  '卤水拼盘',
];
const EXTRA =
  '锅烧螺蛳粉 菠萝咕咾肉 脆皮烧鹅 毛血旺 糖醋排骨 干炒牛河 东坡肉 水煮牛肉 蟹黄豆腐 韭黄鲜虾肠粉 虾饺皇 白切鸡 啫啫煲 避风塘炒蟹 椒盐皮皮虾 叉烧包 小鸡炖蘑菇 酸菜鱼 佛跳墙 清蒸鲈鱼 宫保鸡丁 酸辣土豆丝 香辣牛蛙 蓝莓山药 孜然羊肉串 葱油拌面 干锅花菜 鱼香茄子煲 辣椒炒肉 香煎萝卜糕 腊味煲仔饭 蒜蓉粉丝扇贝 鱼香肉丝 回锅肉 麻婆豆腐 东北锅包肉 黑椒牛仔骨 冰镇小龙虾 酸汤肥牛 桂花糯米藕 红糖糍粑 脆皮乳鸽 蒜香排骨 盐焗鸡 油焖大虾 车厘子拼盘 酸笋炒田螺 鲜肉小笼包 拔丝地瓜 鱼头泡饼 麻辣香锅 山椒凤爪 荷塘小炒 虎皮青椒 湘西小炒肉 蟹粉狮子头 咸蛋黄鸡翅 烤乳猪 凉拌黄瓜 北京烤鸭 小酥肉 香辣花甲 芙蓉蒸蛋 炭烤生蚝 火焰冰淇淋 杨枝甘露 鲜虾云吞 栗子焖鸡 芋泥麻薯 奶油烤南瓜 草莓蛋糕 鲍鱼捞饭 猪肚鸡 砂锅粥 钵钵鸡 红油抄手 五彩大拉皮 椰子鸡 桂花酒酿圆子 一整盆锅烧 群主拿手菜 五斤开心果 一锅好运 招财进宝饺'.split(
    ' ',
  );
const storage = {
  get(k) {
    try {
      return localStorage.getItem('feast2.' + k);
    } catch {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('feast2.' + k, v);
    } catch {}
  },
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const uid = (n) =>
  Array.from(crypto.getRandomValues(new Uint8Array(n)), (v) => v.toString(16).padStart(2, '0')).join('');
const clean = (s, n = 12) =>
  typeof s === 'string'
    ? Array.from(s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, '').trim())
        .slice(0, n)
        .join('')
    : '';
const me = uid(8);
let nameTag =
  clean(storage.get('nick'), 8) ||
  pick([
    '快乐',
    '暴富',
    '贪吃',
    '招财',
    '好运',
    '干饭',
    '元气',
    '开心',
    '幸运',
    '旺财',
    '圆圆',
    '超饿',
  ]) +
    pick([
      '虾米',
      '年糕',
      '小熊',
      '汤圆',
      '柚子',
      '狮子',
      '丸子',
      '布丁',
      '兔兔',
      '胖橘',
      '熊猫',
      '肉包',
      '火锅',
    ]);
storage.set('nick', nameTag);
function getRoom() {
  const requested = location.hash.match(/^#t=([0-9a-f]{32})(?:$|[&?])/);
  const saved = storage.get('home');
  const key = requested ? requested[1] : /^[0-9a-f]{32}$/.test(saved || '') ? saved : uid(16);
  if (!requested) storage.set('home', key);
  try {
    history.replaceState(null, '', '#t=' + key);
  } catch {}
  return key;
}
const roomKey = getRoom(),
  linkBase =
    location.protocol === 'file:'
      ? 'https://albusxu.github.io/hahaha/'
      : location.origin + location.pathname;
const shareLink = linkBase + '#t=' + roomKey;
window.addEventListener('hashchange', () => location.reload());
const idRE = /^(s\d{2}|[a-f0-9]{16})$/,
  hexRE = /^[a-f0-9]{16}$/;
const records = new Map(),
  meals = new Map(),
  eaten = new Map(),
  guests = new Map();
let turn = 0,
  logical = 0,
  digest = '',
  changes = [],
  ready = false;
const palette = [0, 1, 2, 3, 6, 4, 5, 3, 0, 2, 1, 5, 4, 0, 3, 2, 1, 6, 4, 0];
MENU.forEach((n, i) => {
  const id = 's' + String(i).padStart(2, '0');
  records.set(id, { id, n, p: palette[i], a: '群主', b: 0, v: 0, u: '', by: '群主', op: 'add' });
});
const ordered = (a, b) => a.b - b.b || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const removed = (id) => eaten.has(id) || records.get(id)?.op === 'del';
const plates = () => [...records.values()].filter((d) => !removed(d.id)).sort(ordered);
const mealHistory = () => [...eaten.values()].sort((a, b) => b.turn - a.turn);
const safeInt = (x) => Number.isSafeInteger(x) && x >= 0 && x < 1e12;
function validate(d) {
  return (
    d &&
    typeof d.id === 'string' &&
    idRE.test(d.id) &&
    typeof d.u === 'string' &&
    hexRE.test(d.u) &&
    safeInt(d.b) &&
    safeInt(d.v) &&
    d.v >= d.b &&
    d.v > 0 &&
    !!d.n &&
    d.n === clean(d.n) &&
    !!d.a &&
    d.a === clean(d.a, 8) &&
    !!d.by &&
    d.by === clean(d.by, 8) &&
    Number.isInteger(d.p) &&
    d.p >= 0 &&
    d.p < china.length &&
    ['add', 'del', 'paint'].includes(d.op) &&
    (d.turn === undefined ||
      (d.op === 'del' &&
        safeInt(d.turn) &&
        d.turn > 0 &&
        Number.isSafeInteger(d.at) &&
        d.at > 0 &&
        d.at < 8640000000000000))
  );
}
// Dishes are independent registers. Deletes always win; concurrent colors use a stable tie-break.
function wins(d, old) {
  if (!old) return true;
  if ((d.op === 'del') !== (old.op === 'del')) return d.op === 'del';
  return d.v > old.v || (d.v === old.v && d.u > old.u);
}
function saveState() {
  // Preserve the source plate independently. When simultaneous leaders disagree,
  // only the winning event for this turn is allowed to hide a dish.
  changes = [...records.values()]
    .filter((d) => d.v > 0)
    .concat([...meals.values()])
    .sort(ordered);
  const effective = changes.filter((d) => !eaten.has(d.id) || eaten.get(d.id) === d);
  digest =
    effective.length +
    ':' +
    effective.reduce((h, d) => {
      let s = d.id + d.u + d.v;
      for (let j = 0; j < s.length; j++) h = Math.imul(h ^ s.charCodeAt(j), 16777619);
      return h >>> 0;
    }, 2166136261);
  storage.set(roomKey, JSON.stringify(changes));
}
function merge(arr, live = false) {
  if (!Array.isArray(arr) || arr.length > 4000) return;
  const previous = turn;
  let changed = [],
    mealChanged = false;
  for (const d of arr) {
    if (!validate(d)) continue;
    let { id, n, p, a, b, v, u, by, op } = d;
    let row = { id, n, p, a, b, v, u, by, op };
    if (d.turn) {
      const old = meals.get(d.turn);
      if (old && old.u <= u) continue;
      row.turn = d.turn;
      row.at = d.at;
      meals.set(d.turn, row);
      turn = Math.max(turn, d.turn);
      mealChanged = true;
    } else {
      const bite = eaten.get(id);
      if (bite && bite.u === u && bite.v === v) continue;
      if (!wins(row, records.get(id))) continue;
      records.set(id, row);
    }
    logical = Math.max(logical, v);
    changed.push(row);
  }
  if (changed.length) {
    if (mealChanged) {
      eaten.clear();
      for (const meal of [...meals.values()].sort((a, b) => a.turn - b.turn)) {
        if (!eaten.has(meal.id)) eaten.set(meal.id, meal);
      }
    }
    saveState();
    if (ready) {
      const newest = meals.get(turn);
      const fresh = turn > previous && newest === eaten.get(newest.id);
      supper.update();
      onDishes(changed, live && (!mealChanged || fresh), fresh && live ? newest : null);
    }
  }
}
try {
  merge(JSON.parse(storage.get(roomKey)));
} catch {}
saveState();
function change(op, d, p) {
  if (op !== 'add' && (!d || removed(d.id))) return;
  const v = ++logical;
  let next = {
    ...(op === 'add' ? { id: uid(8), n: clean(d), a: nameTag, b: v } : d),
    op,
    p: p ?? d.p,
    v,
    u: me,
    by: nameTag,
  };
  if (!validate(next)) return;
  merge([next], true);
  wire.send('move', [next]);
  return next;
}
window.addEventListener('storage', (e) => {
  if (e.key === 'feast2.' + roomKey)
    try {
      merge(JSON.parse(e.newValue), true);
    } catch {}
});
function rename(n) {
  nameTag = clean(n, 8) || nameTag;
  storage.set('nick', nameTag);
  wire.send('hi');
}
function people() {
  return [nameTag, ...[...guests.values()].filter((x) => x.active).map((x) => x.nick)];
}
// Keep a local wall-clock deadline across suspends and page reloads.
// Only the remaining duration travels between devices with different clocks.
const supper = (() => {
  const minute = 60_000;
  const timerKey = 'meal-clock.' + roomKey;
  let deadline = 0,
    current = turn,
    online = false,
    settleUntil = 0,
    probed = false;
  try {
    const saved = JSON.parse(storage.get(timerKey));
    if (saved?.turn === turn && Number.isSafeInteger(saved.due) && saved.due > 0) deadline = saved.due;
  } catch {}
  const active = () => online && !document.hidden && navigator.onLine !== false;
  const remaining = () => Math.max(0, deadline - Date.now());
  function schedule(due) {
    if (due === deadline && turn === current) return;
    current = turn;
    deadline = due;
    probed = false;
    storage.set(timerKey, JSON.stringify({ turn, due }));
  }
  function nextSlot(now) {
    return now + minute - ((now - deadline) % minute);
  }
  function update() {
    if (!plates().length) {
      schedule(0);
    } else if (turn !== current || (!deadline && active())) {
      schedule(Date.now() + minute);
    }
    display();
  }
  function resume() {
    settleUntil = performance.now() + 2500;
    const now = Date.now();
    if (active() && deadline && current === turn) {
      // Skip unobserved draws without losing the room's minute boundaries.
      if (deadline <= now) schedule(nextSlot(now));
      else if (deadline > now + minute) schedule(now + minute);
    }
    update();
  }
  function connection(connected) {
    if (connected === online) return;
    online = connected;
    resume();
  }
  function display() {
    const seconds = deadline ? Math.ceil(remaining() / 1000) : 0;
    const label = !active()
      ? deadline && !document.hidden && navigator.onLine !== false
        ? '同步倒计时'
        : '吃菜暂停'
      : !deadline
        ? '等上菜'
        : seconds
          ? '随机吃菜 ' + seconds + 's'
          : '开吃啦';
    const el = $('nextMeal');
    if (el.textContent !== label) el.textContent = label;
    $('mealClock').classList.toggle('soon', !!deadline && seconds <= 5);
  }
  function clock() {
    return [turn, deadline && active() ? remaining() : null];
  }
  function align(tick) {
    if (!deadline || !Array.isArray(tick) || tick[0] !== turn || !safeInt(tick[1]) || tick[1] > minute)
      return;
    const due = Date.now() + tick[1];
    if (due < deadline) {
      schedule(due);
      display();
    }
  }
  function step() {
    if (!active() || !deadline) return;
    const now = Date.now();
    // No catch-up draws after a phone sleeps.
    if (now - deadline > 10000 || deadline > now + minute) {
      resume();
      wire.send('hi');
      return;
    }
    display();
    if (!probed && remaining() < 4200) {
      probed = true;
      wire.send('here');
    }
    if (now < deadline || performance.now() < settleUntil) return;
    const peers = [...guests.entries()].filter(([, g]) => g.active && Date.now() - g.seen < 13000);
    if (peers.some(([id, g]) => g.canDraw && id < me)) return;
    const dish = pick(plates());
    if (!dish) {
      update();
      return;
    }
    const eater = pick([nameTag, ...peers.map(([, g]) => g.nick)]);
    const event = { ...dish, op: 'del', by: eater, u: me, v: ++logical, at: Date.now(), turn: turn + 1 };
    merge([event], true);
    wire.send('move', [event]);
  }
  function start() {
    setInterval(step, 200);
    document.addEventListener('visibilitychange', () => {
      resume();
      if (document.hidden) wire.send('here');
    });
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) {
        resume();
        wire.retry();
      }
    });
    update();
  }
  return { start, connection, update, clock, align, active };
})();
const wire = (() => {
  const enc = new TextEncoder(),
    dec = new TextDecoder();
  let client = null,
    key,
    topic,
    mode = 'connecting',
    syncTimer,
    attempt = 0;
  function status(next) {
    mode = next;
    supper.connection(next === 'online');
    onStatus(mode);
  }
  async function seal(type, rows) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = enc.encode(
      JSON.stringify({
        from: me,
        nick: nameTag,
        type,
        digest,
        rows,
        active: supper.active(),
        tick: supper.clock(),
      }),
    );
    if (data.length > 440000) return;
    const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data));
    const payload = new Uint8Array(12 + sealed.length);
    payload.set(iv);
    payload.set(sealed, 12);
    return payload;
  }
  async function send(type, rows) {
    if (!client?.connected || mode !== 'online') return;
    try {
      const payload = await seal(type, rows);
      if (payload && client.connected)
        client.publish(topic + '/live', payload, { qos: 0, retain: false });
    } catch {}
  }
  function sync() {
    if (syncTimer || !changes.length) return;
    syncTimer = setTimeout(
      () => {
        syncTimer = null;
        send('state', changes);
      },
      130 + Math.random() * 600,
    );
  }

  async function receive(t, bytes) {
    if (bytes.length < 29 || bytes.length > 450000) return;
    try {
      const packet = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: bytes.slice(0, 12) },
        key,
        bytes.slice(12),
      );
      const { type, from, nick, rows, digest: other, active, tick } = JSON.parse(dec.decode(packet));
      if (
        from === me ||
        !hexRE.test(from) ||
        typeof from !== 'string' ||
        typeof other !== 'string' ||
        !nick ||
        nick !== clean(nick, 8)
      )
        return;

      if (type === 'bye') {
        guests.delete(from);
        status(mode);
        return;
      }
      if (!['hi', 'here', 'move', 'state'].includes(type)) return;
      const fresh = !guests.has(from);
      guests.set(from, {
        nick,
        seen: Date.now(),
        active: active !== false,
        canDraw: Array.isArray(tick),
      });
      status(mode);
      if (type === 'move' || type === 'state') merge(rows, type === 'move');
      if (active) supper.align(tick);
      if (type === 'hi' || (fresh && type !== 'here')) send('here');
      if (other !== digest || (Array.isArray(tick) && tick[0] !== turn)) sync();
      else if (type === 'state') {
        clearTimeout(syncTimer);
        syncTimer = null;
      }
    } catch {
      /* Unknown messages, including those from outside the room, are ignored. */
    }
  }
  async function start() {
    if (!crypto.subtle || typeof mqtt === 'undefined') {
      status('local');
      return;
    }
    try {
      const seed = Uint8Array.from(roomKey.match(/../g), (s) => parseInt(s, 16));
      key = await crypto.subtle.importKey('raw', seed, 'AES-GCM', false, ['encrypt', 'decrypt']);
      const hash = await crypto.subtle.digest('SHA-256', seed);
      topic =
        'h5feast/v2/' +
        Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, '0')).join('');
      client = mqtt.connect('wss://broker.emqx.io:8084/mqtt', {
        clientId: 'ft' + me,
        will: { topic: topic + '/live', payload: await seal('bye'), qos: 0, retain: false },
        protocolVersion: 5,
        keepalive: 25,
        connectTimeout: 9000,
        reconnectPeriod: 3700,
        resubscribe: false,
        queueQoSZero: false,
        clean: true,
      });
      client.on('error', () => status('offline'));
      client.on('close', () => {
        guests.clear();
        status('offline');
      });
      client.on('connect', () => {
        client.subscribe(topic + '/live', { qos: 0 }, (err, granted) => {
          if (err || !granted?.length || granted[0].qos > 2) {
            status('offline');
            return;
          }
          attempt = 0;
          client.options.reconnectPeriod = 3700;
          status('online');
          send('hi');
          if (changes.length) sync();
        });
      });
      client.on('reconnect', () => {
        if (++attempt > 1) client.options.reconnectPeriod = Math.min(attempt * 3500, 27000);
      });
      client.on('message', receive);
      setInterval(() => {
        for (const [id, p] of guests) if (Date.now() - p.seen > 13000) guests.delete(id);
        status(mode);
        send('here');
      }, 5000);
      window.addEventListener('pagehide', () => send('bye'));
      window.addEventListener('online', retry);
      window.addEventListener('offline', () => status('offline'));
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) retry();
      });
    } catch {
      status('local');
    }
  }
  function retry() {
    if (!client) {
      location.reload();
      return;
    }
    if (client.connected && mode === 'online') {
      send('hi');
      return;
    }
    status('connecting');
    client.reconnect();
  }
  return { start, send, retry, mode: () => mode };
})();
