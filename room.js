'use strict';
// One shared window, irrespective of the device's local time zone.
const NEW_YEAR = Date.parse('2027-01-01T00:00:00+08:00');
const CHEER_MS = 5000;
function celebrating(now = Date.now()) {
  return now >= NEW_YEAR && now < NEW_YEAR + CHEER_MS;
}
function beijingTime(now) {
  return new Date(now + 8 * 3600000).toISOString().slice(11, 19);
}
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
// Slashes mark line breaks on small plates. Only the joined name travels over the wire.
const SPECIAL_PLATES = new Map(
  [
    // 群主说今晚他请
    '群主/画的/大饼',
    '群主的/私房钱',
    '群主/珍藏的/空气',
    '两吨/手机壳',
    '拉菲/泡枸杞',
    '茅台/煮泡面',
    '东方/树叶/煮饭',
    '八二年/的凉白开',
    '锅烧/提拉米苏',
    '一碗/螺蛳粉/全是锅烧',
    '螺蛳粉/口香糖',
    '酸笋/刺身',
    '中辣的/白开水',
    '一根/广东/菜心',
    '腐乳/冰美式',
    '白灼/广东胃',
    '卤水/拼盘/只剩卤水',
    '帝皇蟹/炒粉/不放蟹',
    '鲍汁/土豆皮',
    '烤全羊/最后/一撮孜然',

    // 甜品师傅走错了灶台
    '香菜/千层糕',
    '皮蛋/舒芙蕾',
    '折耳根/冰淇淋',
    '大蒜/马卡龙',
    '榴莲/肠粉',
    '臭豆腐/布丁',
    '芥末/流心/汤圆',
    '老干妈/双皮奶',
    '芋泥/肥肠卷',
    '鱼腥草/奶盖茶',
    '酸菜鱼/蛋挞',
    '红油/杨枝甘露',
    '韭菜/鲜奶/泡芙',
    '花椒/跳跳糖',
    '叉烧/雪媚娘',
    '辣条/拿破仑',
    '咸鱼/肉松/小贝',
    '蒜蓉/焦糖/烤奶',
    '冰镇/火锅/底料冻',
    '糖葫芦/串蒜头',

    // 大厨说这是融合菜
    '珍珠/奶茶/炖鸡爪',
    '西瓜/炒腊肉',
    '草莓/麻婆豆腐',
    '葡萄/炒月饼',
    '香蕉/炖粉条',
    '抹茶/锅包肉',
    '巧克力/水煮鱼',
    '棉花糖/烤腰子',
    '百香果/酸汤/牛蛙',
    '蜜桃/回锅肉',
    '椰汁/毛血旺',
    '酸奶/拌热干面',
    '剁椒/牛油果',
    '蓝莓/酸菜饺',
    '可乐/泡油条',
    '奶黄/小龙虾',
    '芝士/焗皮蛋',
    '柠檬/泡椒/冰粉',
    '桂花/酒酿/牛肉丸',
    '番茄/炒西瓜',

    // 菜名是按字面做的
    '蚂蚁/上树/只上树',
    '佛跳墙/带墙',
    '鱼香/肉丝/加条鱼',
    '夫妻/肺片/单人份',
    '过桥/米线/过桥费',
    '狮子头/发际线',
    '老婆饼/试用装',
    '老坛/酸菜/连坛上',
    '可乐/鸡翅/去冰',
    '九转/大肠/第十转',
    '叫花鸡/静音版',
    '驴打滚/没站稳',
    '章鱼/小丸子/第九条腿',
    '蛋炒饭/双蛋/免饭',
    '拍黄瓜/证件照',
    '开水/白菜/没烧开',
    '无骨/凤爪/的骨头',
    '手撕鸡/说明书',
    '火山/飘雪/雪化了',
    '鱼头/泡饼/鱼尾买单',

    // 群聊和打工人的下酒菜
    '凉拌/未读消息',
    '清蒸/已读不回',
    '爆炒/群公告',
    '现切/群里的瓜',
    '酥炸/表情包',
    '椒盐/聊天记录',
    '一盘/正在/输入中',
    '红烧/年终奖',
    '干锅/调休',
    '油炸/周一',
    '拔丝/年假',
    '白切/班味',
    '甲方的/最终/最终版',
    '老板/画饼/夹心酥',
    '炭烤/早八闹钟',
    '冰镇/工资条',
    '浓缩/八小时/睡眠',
    '甩不掉/的锅',
    '摸鱼/刺身',
    '加班/全家桶',

    // 跨年限定，过零点就变味
    '去年的/最后一口',
    '明年/第一杯/奶茶',
    '跨年/剩饭',
    '现捞/倒计时/最后一秒',
    '熬了一年/的夜',
    '一盆/新年/暴富梦',
    '去年/许的愿',
    '烤糊的/新年计划',
    '零点/烟花/爆米花',
    '一筷子/好运气',
    '清炒/西北风',
    '红烧/月亮尖',
    '爆浆/小行星',
    '油泼/彩虹面',
    '一斤/饭香',
    '芝麻糊/黑洞',
    '锅气/罐头',
    '一盘/隔壁桌/的菜',
    '只剩/最后/一粒饭',
    '主厨/也不知道',
  ].map((label) => {
    const lines = label.split('/');
    return [lines.join(''), lines];
  }),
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
let nameTag = clean(storage.get('nick'), 8);
let admitted = !!nameTag && storage.get('nick-confirmed') === 'yes';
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
// Refresh cached previews while keeping the room key out of HTTP requests.
const shareLink = linkBase + '?v=looks19#t=' + roomKey;
window.addEventListener('hashchange', () => location.reload());
const idRE = /^(s\d{2}|[a-f0-9]{16})$/,
  hexRE = /^[a-f0-9]{16}$/;
// A browser keeps a separate player identity per table. MQTT still uses a fresh tab ID.
function getPlayerId() {
  const key = 'player.' + roomKey;
  let id = storage.get(key);
  // Some embedded browsers keep only tab storage across a reload.
  try {
    if (!hexRE.test(id || '')) id = sessionStorage.getItem('feast2.' + key);
  } catch {}
  if (!hexRE.test(id || '')) id = uid(8);
  storage.set(key, id);
  try {
    sessionStorage.setItem('feast2.' + key, id);
  } catch {}
  return id;
}
const playerId = getPlayerId();
// Send stable keys, so two versions can order the picker differently.
const avatarNames = {
  dog: '格子狗',
  cat: '小橘猫',
  buns: '小福星',
  leaf: '小豆芽',
  tiger: '虎头仔',
  hat: '星星巫',
  bunny: '桃桃兔',
  bun: '紫薯丸',
  chef: '小厨神',
  panda: '糯米熊',
  penguin: '企鹅',
  rocker: '摇滚明星',
};
const avatarKeys = Object.keys(avatarNames);
const legacyLooks = ['buns', 'leaf', 'tiger', 'hat', 'bunny', 'bun', 'cat', 'dog'];
function avatarFor(id, choice) {
  // Old clients picked one of eight costumes from the player ID.
  return avatarKeys.includes(choice)
    ? choice
    : legacyLooks[parseInt(id.slice(0, 8), 16) % legacyLooks.length];
}
let avatarId = avatarFor(playerId, storage.get('avatar') || (!admitted && pick(avatarKeys)));
const records = new Map(),
  meals = new Map(),
  eaten = new Map(),
  guests = new Map();
let turn = 0,
  logical = 0,
  digest = '',
  changes = [],
  ready = false;
// Names change independently of dishes. Keep the most recent profile and the
// names used on this table, including when its owner has already left.
const profiles = new Map();
const profilesKey = 'profiles.' + roomKey;
let scoreCache;
function rememberPlayer(id, nick, rev = 0, aliases = [], direct = false) {
  if (
    typeof id !== 'string' ||
    !hexRE.test(id) ||
    !nick ||
    nick !== clean(nick, 8) ||
    !Number.isSafeInteger(rev) ||
    rev < 0 ||
    !Array.isArray(aliases)
  )
    return false;
  const old = profiles.get(id);
  if (old && old.nick === nick && old.rev === rev && !aliases.length) return false;
  const previous = old?.nick || clean(storage.get('alias.' + roomKey + '.' + id), 8);
  const names = new Set(old?.aliases);
  if (previous) names.add(previous);
  for (const name of aliases.slice(0, 64)) if (name && name === clean(name, 8)) names.add(name);
  if (old && (old.rev > rev || (old.rev === rev && !direct))) {
    names.add(nick);
    nick = old.nick;
    rev = old.rev;
  }
  names.delete(nick);
  if (old && old.nick === nick && old.rev === rev && old.aliases.length === names.size) return false;
  profiles.set(id, { id, nick, rev, aliases: [...names].slice(-64) });
  scoreCache = null;
  return true;
}
function importProfiles(rows, restoring = false) {
  if (!Array.isArray(rows) || rows.length > 1000) return false;
  let changed = false;
  for (const p of rows) {
    if (!p || (!restoring && p.id === playerId)) continue;
    if (rememberPlayer(p.id, p.nick, p.rev, p.aliases)) changed = true;
  }
  return changed;
}
function saveProfiles() {
  storage.set(profilesKey, JSON.stringify([...profiles.values()]));
}
function ownProfile(nick, previous) {
  const old = profiles.get(playerId);
  const rev = old?.nick === nick ? old.rev : Math.max(Date.now(), (old?.rev || 0) + 1);
  if (rememberPlayer(playerId, nick, rev, previous ? [previous] : [], true)) saveProfiles();
}
try {
  importProfiles(JSON.parse(storage.get(profilesKey)), true);
} catch {}
if (admitted) ownProfile(nameTag);
const palette = [0, 1, 2, 3, 6, 4, 5, 3, 0, 2, 1, 5, 4, 0, 3, 2, 1, 6, 4, 0];
MENU.forEach((n, i) => {
  const id = 's' + String(i).padStart(2, '0');
  records.set(id, { id, n, p: palette[i], a: '群主', b: 0, v: 0, u: '', by: '群主', op: 'add' });
});
const ordered = (a, b) => a.b - b.b || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const removed = (id) => eaten.has(id) || records.get(id)?.op === 'del';
const plates = () => [...records.values()].filter((d) => !removed(d.id)).sort(ordered);
let firstRandomServe = true;
function randomDish() {
  const used = new Set(plates().map((d) => d.n));
  const unusual = firstRandomServe || Math.random() < 0.8;
  const available = (name) => !used.has(name);
  const specials = [...SPECIAL_PLATES.keys()].filter(available);
  const classics = [...MENU, ...EXTRA].filter(available);
  firstRandomServe = false;
  if (!specials.length) return pick(classics);
  return pick(unusual || !classics.length ? specials : classics);
}
// A dish has one final outcome, even when an automatic draw and a tap race.
const isMeal = (d) => !!(d.turn || d.ate);
const finalDish = (id) => eaten.get(id) || records.get(id);
const tableRows = () =>
  [...records.values()].filter((d) => !eaten.has(d.id)).concat([...eaten.values()]);
const mealHistory = () =>
  tableRows()
    .filter(isMeal)
    .sort((a, b) => b.v - a.v || b.at - a.at);
function playerName(id, fallback) {
  if (!id) return fallback;
  if (id === playerId) return nameTag;
  return profiles.get(id)?.nick || scoreIndex().latest.get(id) || fallback;
}
// Rebuild identity links from the original evidence, never bake a nickname
// guess into a dish. A second namesake can make that guess ambiguous later.
function scoreIndex() {
  if (scoreCache) return scoreCache;
  const names = new Map(),
    tabs = new Map(),
    latest = new Map();
  const legacyNames = new Set();
  function link(map, key, id) {
    if (!key || !id) return;
    if (!map.has(key)) map.set(key, id);
    else if (map.get(key) !== id) map.set(key, null);
  }
  for (const { id, nick, aliases } of profiles.values()) {
    link(names, nick, id);
    for (const name of aliases) link(names, name, id);
  }
  if (admitted) link(names, nameTag, playerId);
  const log = [];
  for (const d of tableRows()) {
    if (d.b > 0 && !d.id.startsWith('s')) {
      const source = records.get(d.id);
      const original = d.op === 'add' ? d : source?.op === 'add' ? source : null;
      log.push({
        kind: 'add',
        who: d.owner || source?.owner || original?.actor,
        tab: original?.u,
        by: d.a,
        n: d.n,
        at: d.bornAt || (d.op === 'add' ? d.at : null),
        v: d.b,
        id: d.id,
      });
    }
    if (isMeal(d)) {
      log.push({
        kind: 'eat',
        who: d.actor,
        // A draw is written by the host. A feeding is written by the giver.
        tab: d.turn ? undefined : d.u,
        feeder: d.feeder,
        fedBy: d.fedBy,
        by: d.by,
        n: d.n,
        at: d.at,
        v: d.v,
        id: d.id,
        random: !!d.turn,
      });
    }
  }
  log.sort((a, b) => b.v - a.v || (b.at || 0) - (a.at || 0) || b.id.localeCompare(a.id));
  for (const row of log) {
    if (!row.who) legacyNames.add(row.by);
    link(tabs, row.tab, row.feeder || row.who);
    if (row.feeder) {
      link(names, row.fedBy, row.feeder);
      if (!latest.has(row.feeder)) latest.set(row.feeder, row.fedBy);
    }
    link(names, row.by, row.who);
    if (row.who && !latest.has(row.who)) latest.set(row.who, row.by);
  }
  // Pre-ID versions kept a tab ID across renames. Bridge that history only
  // when the tab has a single candidate and no explicit identity of its own.
  const legacyTabs = new Map();
  for (const row of log) {
    if (row.tab && !tabs.has(row.tab)) link(legacyTabs, row.tab, names.get(row.by));
  }
  for (const row of log) {
    if (!row.who) link(names, row.by, tabs.get(row.tab) || legacyTabs.get(row.tab));
  }
  for (const row of log) {
    row.who ||= tabs.get(row.tab) || legacyTabs.get(row.tab) || names.get(row.by) || undefined;
  }
  scoreCache = { log, latest, legacyNames };
  return scoreCache;
}
function activity() {
  return scoreIndex().log;
}
function sharedProfiles() {
  // Only relay former names already present in a legacy score on this table.
  const { legacyNames, latest } = scoreIndex();
  const rows = [];
  for (const p of profiles.values()) {
    const aliases = p.aliases.filter((n) => legacyNames.has(n));
    if (latest.has(p.id) || aliases.length || legacyNames.has(p.nick)) rows.push({ ...p, aliases });
  }
  return rows;
}
function leaderboard(kind) {
  const scores = new Map();
  function count(id, nick) {
    const key = id || 'legacy:' + nick;
    const row = scores.get(key) || { key, name: playerName(id, nick), count: 0 };
    row.count++;
    scores.set(key, row);
  }
  for (const row of activity()) if (row.kind === kind) count(row.who, row.by);
  const rows = [...scores.values()].sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
  rows.forEach((row, i) => (row.rank = i && rows[i - 1].count === row.count ? rows[i - 1].rank : i + 1));
  return rows;
}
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
    (d.ate === undefined ||
      (d.ate === true &&
        d.op === 'del' &&
        !d.turn &&
        Number.isSafeInteger(d.at) &&
        d.at > 0 &&
        d.at < 8640000000000000)) &&
    [d.actor, d.owner].every((k) => k === undefined || (typeof k === 'string' && hexRE.test(k))) &&
    ((d.feeder === undefined && d.fedBy === undefined) ||
      (d.ate === true &&
        !!d.actor &&
        typeof d.feeder === 'string' &&
        hexRE.test(d.feeder) &&
        d.feeder !== d.actor &&
        !!d.fedBy &&
        d.fedBy === clean(d.fedBy, 8))) &&
    (d.turn === undefined ||
      (d.op === 'del' &&
        safeInt(d.turn) &&
        d.turn > 0 &&
        Number.isSafeInteger(d.at) &&
        d.at > 0 &&
        d.at < 8640000000000000))
  );
}
// An eaten plate stays off the table when an older copy of its serve is synced.
function wins(d, old) {
  if (!old) return true;
  if ((d.op === 'del') !== (old.op === 'del')) return d.op === 'del';
  return d.v > old.v || (d.v === old.v && d.u > old.u);
}
function saveState() {
  scoreCache = null;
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
function merge(arr, live = false, restoring = false) {
  if (!Array.isArray(arr) || arr.length > 4000) return;
  const previous = turn;
  let changed = [],
    mealChanged = false;
  for (const d of arr) {
    if (!validate(d)) continue;
    let { id, n, p, a, b, v, u, by, op } = d;
    let row = { id, n, p, a, b, v, u, by, op };
    // Older rooms used a bare delete for withdrawals. Migrate saved plates once
    // and share their archived state without allowing new withdrawals or scores.
    if (op === 'del' && !isMeal(d)) {
      if (live || (!restoring && d.archived !== true)) continue;
      row.archived = true;
    }
    if (op === 'paint' && live) continue;
    const originalOwner = d.owner || (op === 'add' ? d.actor : records.get(id)?.owner);
    if (originalOwner) row.owner = originalOwner;
    if (d.actor) row.actor = d.actor;
    if (d.ate) row.ate = true;
    if (d.feeder) {
      row.feeder = d.feeder;
      row.fedBy = d.fedBy;
    }
    if (Number.isSafeInteger(d.bornAt) && d.bornAt > 0 && d.bornAt < 8640000000000000)
      row.bornAt = d.bornAt;
    if (Number.isSafeInteger(d.at) && d.at > 0 && d.at < 8640000000000000) row.at = d.at;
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
  merge(JSON.parse(storage.get(roomKey)), false, true);
} catch {}
// Carry over the last nickname seen by the previous client, even for a diner
// who is no longer connected. Any versioned profile will supersede it.
const savedPlayers = new Set(changes.flatMap((d) => [d.owner, d.actor]));
for (const id of savedPlayers) {
  if (!id || id === playerId || profiles.has(id)) continue;
  const nick = clean(storage.get('alias.' + roomKey + '.' + id), 8);
  if (nick) rememberPlayer(id, nick);
}
saveState();
function change(op, d, option) {
  if (!admitted || celebrating() || !['add', 'eat', 'feed'].includes(op)) return;
  const adding = op === 'add';
  if (!adding) {
    d = records.get(d?.id);
    if (!d || removed(d.id)) return;
  }
  // Check presence at the moment of the tap, never during history replay.
  const recipient = op === 'feed' ? feedTargets().get(option) : null;
  if (op === 'feed' && !recipient) return;
  const v = ++logical;
  const next = {
    ...(adding
      ? { id: uid(8), n: clean(d), a: nameTag, b: v, owner: playerId, op: 'add', p: option }
      : { ...d, op: 'del', ate: true }),
    at: Date.now(),
    actor: recipient ? option : playerId,
    v,
    u: me,
    by: recipient ? recipient.nick : nameTag,
  };
  if (adding) next.bornAt = next.at;
  if (recipient) {
    next.feeder = playerId;
    next.fedBy = nameTag;
  }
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
function rename(n, choice = avatarId) {
  if (celebrating()) return;
  const previous = nameTag;
  nameTag = clean(n, 8) || nameTag;
  ownProfile(nameTag, previous);
  avatarId = avatarFor(playerId, choice);
  storage.set('nick', nameTag);
  storage.set('avatar', avatarId);
  storage.set('nick-confirmed', 'yes');
  wire.send('hi');
}
// Presence is per diner, even if a second tab has its own MQTT connection.
function presentDiners() {
  const result = new Map();
  if (admitted) result.set(playerId, { nick: nameTag, avatar: avatarId });
  for (const [tab, guest] of guests) {
    const id = guest.pid || tab;
    if (guest.active && id !== playerId)
      result.set(id, { nick: guest.nick, avatar: avatarFor(id, guest.avatar) });
  }
  return result;
}
function people() {
  return [...presentDiners().values()].map((p) => p.nick);
}
const activeGuest = (g) => g.active && Date.now() - g.seen < 13000;
function feedTargets() {
  const result = new Map();
  if (celebrating() || !supper.active()) return result;
  for (const g of guests.values()) {
    if (!g.pid || g.pid === playerId || !activeGuest(g)) continue;
    result.set(g.pid, { nick: playerName(g.pid, g.nick), avatar: avatarFor(g.pid, g.avatar) });
  }
  return result;
}
// Keep a local wall-clock deadline across suspends and page reloads.
// Only the remaining duration travels between devices with different clocks.
const supper = (() => {
  const minute = 60_000;
  const timerKey = 'meal-clock.' + roomKey;
  // Freeze only the meal countdown. Presence heartbeats still use wall time.
  // The same mapping works when a timer is suspended or reloaded at midnight.
  const mealTime = (wall = Date.now()) => wall - Math.min(CHEER_MS, Math.max(0, wall - NEW_YEAR));
  let deadline = 0,
    current = turn,
    online = false,
    settleUntil = 0,
    probed = false;
  try {
    const saved = JSON.parse(storage.get(timerKey));
    if (saved?.turn === turn && Number.isSafeInteger(saved.due) && saved.due > 0)
      deadline = mealTime(saved.due);
  } catch {}
  const active = () => admitted && online && !document.hidden && navigator.onLine !== false;
  const remaining = () => Math.max(0, deadline - mealTime());
  function schedule(due) {
    if (due === deadline && turn === current) return;
    current = turn;
    deadline = due;
    probed = false;
    const wallDue = due >= NEW_YEAR ? due + CHEER_MS : due;
    storage.set(timerKey, JSON.stringify({ turn, due: wallDue }));
  }
  function nextSlot(now) {
    return now + minute - ((now - deadline) % minute);
  }
  function update() {
    if (!plates().length) {
      schedule(0);
    } else if (turn !== current || (!deadline && active())) {
      schedule(mealTime() + minute);
    }
    display();
  }
  function resume() {
    settleUntil = performance.now() + 2500;
    const now = mealTime();
    if (active() && deadline && current === turn) {
      // A draw due precisely at midnight can proceed once the show ends.
      if (deadline <= now && !(deadline === NEW_YEAR && celebrating())) schedule(nextSlot(now));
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
    if (celebrating()) return;
    if (!deadline || !Array.isArray(tick) || tick[0] !== turn || !safeInt(tick[1]) || tick[1] > minute)
      return;
    const due = mealTime() + tick[1];
    if (due < deadline) {
      schedule(due);
      display();
    }
  }
  function step() {
    if (!active() || !deadline || celebrating()) return;
    const now = mealTime();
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
    const peers = [...guests.entries()].filter(([, g]) => activeGuest(g));
    if (peers.some(([id, g]) => g.canDraw && id < me)) return;
    const dish = pick(plates());
    if (!dish) {
      update();
      return;
    }
    const diners = new Map(peers.map(([id, g]) => [g.pid || id, g]));
    diners.set(playerId, { nick: nameTag, pid: playerId });
    const eater = pick([...diners.values()]);
    const event = {
      ...dish,
      op: 'del',
      actor: eater.pid,
      by: eater.nick,
      u: me,
      v: ++logical,
      at: Date.now(),
      turn: turn + 1,
    };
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
// Accept only the sender's own destination. A stale heartbeat must not replay
// a previous route after a change of direction or a dash.
function receiveWalk(guest, pid, trip) {
  const point = (p) =>
    Array.isArray(p) &&
    p.length === 2 &&
    p.every(Number.isFinite) &&
    Math.abs(p[0]) <= Math.PI &&
    p[1] >= 0 &&
    p[1] <= 1;
  if (
    !guest?.active ||
    !pid ||
    pid !== guest.pid ||
    !trip ||
    !Number.isSafeInteger(trip.seq) ||
    trip.seq <= (guest.lastWalk || 0) ||
    !point(trip.from) ||
    !point(trip.to) ||
    !Number.isInteger(trip.duration) ||
    trip.duration < 160 ||
    trip.duration > 4000 ||
    (trip.age !== undefined &&
      (!Number.isInteger(trip.age) || trip.age < 0 || trip.age > trip.duration + 3000))
  )
    return;
  guest.lastWalk = trip.seq;
  walkers.follow(pid, trip);
}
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
  async function seal(type, rows, includeNames) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = enc.encode(
      JSON.stringify({
        from: me,
        pid: playerId,
        nick: nameTag,
        nameRev: profiles.get(playerId)?.rev,
        names: includeNames ? sharedProfiles() : undefined,
        avatar: avatarId,
        walk: type === 'hi' || type === 'here' ? walkers.snapshot() : undefined,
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
  async function send(type, rows, includeNames = type === 'hi' || type === 'state') {
    if (!client?.connected || mode !== 'online') return;
    try {
      const payload = await seal(type, rows, includeNames);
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
      const {
        type,
        from,
        pid,
        nick,
        nameRev,
        names,
        avatar,
        walk,
        rows,
        digest: other,
        active,
        tick,
      } = JSON.parse(dec.decode(packet));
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
      // Movement never enters the dish log, scores or room snapshots.
      if (type === 'walk') {
        if (active === true) receiveWalk(guests.get(from), pid, rows);
        return;
      }
      if (type === 'dash') {
        if (
          active === true &&
          guests.get(from)?.active &&
          typeof rows?.id === 'string' &&
          hexRE.test(rows.id) &&
          (rows.dir === 1 || rows.dir === -1)
        )
          walkers.dash(rows.id, rows.dir);
        return;
      }
      if (!['hi', 'here', 'move', 'state'].includes(type)) return;
      const fresh = !guests.has(from);
      const who = typeof pid === 'string' && hexRE.test(pid) ? pid : undefined;
      const updated = who !== playerId && rememberPlayer(who, nick, nameRev, [], true);
      const learned = importProfiles(names);
      if (updated || learned) {
        saveProfiles();
        refreshActivity();
      }
      guests.set(from, {
        pid: who,
        nick: playerName(who, nick),
        avatar,
        seen: Date.now(),
        active: active !== false,
        lastWalk: active ? guests.get(from)?.lastWalk : undefined,
        canDraw: Array.isArray(tick),
      });
      status(mode);
      if (walk && active === true) receiveWalk(guests.get(from), who, walk);
      if (type === 'move' || type === 'state') merge(rows, type === 'move');
      if (active) supper.align(tick);
      if (type === 'hi' || (fresh && type !== 'here')) send('here', undefined, true);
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
