const vm = require('node:vm'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');
const code = fs.readFileSync(__dirname + '/../room.js', 'utf8');
let now = 0;
function table(storage = new Map()) {
  let loop;
  const listeners = {},
    flashes = [],
    el = { textContent: '', classList: { toggle() {} } };
  const world = vm.createContext({
    window: { addEventListener() {} },
    document: {
      hidden: false,
      addEventListener(type, fn) {
        listeners[type] = fn;
      },
    },
    Date: class extends Date {
      static now() {
        return 1798627280000 + now;
      }
    },
    crypto: require('node:crypto').webcrypto,
    history: { replaceState() {} },
    localStorage: { setItem: (k, v) => storage.set(k, v), getItem: (k) => storage.get(k) },
    location: { hash: '', origin: '', pathname: '' },
    navigator: { onLine: true },
    performance: { now: () => now },
    setInterval: (fn) => (loop = fn),
    TextEncoder,
    TextDecoder,
    onDishes: (rows, live, meal) => {
      if (meal) flashes.push(meal);
    },
    $: () => el,
    china: new Array(7),
  });
  const run = (s) => vm.runInContext(s, world);
  run(code);
  run('nameTag ||= "测试客人";admitted=true;ready=true;supper.start();supper.connection(true);');
  return {
    world,
    run,
    flashes,
    storage,
    visible: (value) => {
      world.document.hidden = !value;
      listeners.visibilitychange();
    },
    advance: (t) => {
      now += t;
      loop();
    },
    clock: () => run('supper.clock()[1]'),
    size: () => run('plates().length'),
    total: () => run('mealHistory().length'),
  };
}
// Count one visible character per diner. Keep namesakes on different devices.
const seats = table();
seats.run(`
  guests.set('selfTab', {active: true, pid: playerId, nick: '旧名字'});
  guests.set('a', {active: true, pid: '1111111111111111', nick: '小汤圆'});
  guests.set('b', {active: true, pid: '1111111111111111', nick: '小汤圆'});
  guests.set('c', {active: true, pid: '2222222222222222', nick: '小汤圆'});
  guests.set('d', {active: false, pid: '3333333333333333', nick: '后台玩家'});
`);
assert.equal(seats.run('people().join()'), '测试客人,小汤圆,小汤圆');
seats.run('guests.delete("a"); guests.get("b").active = false; guests.get("c").nick = "锅烧大王"');
assert.equal(seats.run('people().join()'), '测试客人,锅烧大王');
console.log('PASS active diners, multiple tabs, namesakes, renaming and leaving');

const walking = table();
const targets = [];
walking.world.walkers = { follow: (pid, trip) => targets.push([pid, trip.seq]) };
walking.run(`
  const diner = {active:true, pid:'1111111111111111'};
  const route = {from:[1,0], to:[-0.5,1], duration:1000, seq:2};
  receiveWalk(diner, playerId, route);
  receiveWalk(diner, diner.pid, route);
  receiveWalk(diner, diner.pid, {...route,age:2400});
  receiveWalk(diner, diner.pid, {...route,seq:1});
  for (const bad of [{to:[1,2]}, {from:[NaN,0]}, {duration:0}, {age:5000}])
    receiveWalk(diner,diner.pid,{...route,seq:3,...bad});
  receiveWalk(diner,diner.pid,{...route,seq:4,age:500});
  diner.active=false;
  receiveWalk(diner,diner.pid,{...route,seq:5});
`);
assert.deepEqual(targets, [
  ['1111111111111111', 2],
  ['1111111111111111', 4],
]);
assert.equal(walking.run('activity().length'), 0);
assert.equal(walking.clock(), 60000);
console.log(
  'PASS movement ownership, invalid positions, late joining, out-of-order taps and duplicate heartbeats',
);

const looks = table();
assert.equal(looks.run('avatarKeys.length'), 12);
assert.equal(looks.run('avatarNames.dog + "," + avatarNames.cat'), '格子狗,小橘猫');
assert.equal(looks.run('avatarNames.penguin + "," + avatarNames.rocker'), '企鹅,摇滚明星');
for (const look of ['penguin', 'rocker']) {
  const diner = table();
  diner.run(`rename("小汤圆", "${look}")`);
  assert.equal(diner.run('presentDiners().get(playerId).avatar'), look);
  assert.equal(table(diner.storage).run('avatarId'), look);
  diner.run(
    `guests.set('guest',{active:true, pid:'1234123412341234',nick:'阿星', avatar:"${look}", seen:Date.now()})`,
  );
  assert.equal(diner.run('feedTargets().get("1234123412341234").avatar'), look);
}
looks.run('rename("小汤圆", "dog"); change("add", "卤水拼盘", 1)');
const dinerId = looks.run('playerId');
assert.equal(looks.run('presentDiners().get(playerId).avatar'), 'dog');
looks.run('rename("小汤圆", "cat"); rename("锅烧大王")');
assert.equal(looks.run('presentDiners().get(playerId).avatar'), 'cat');
assert.equal(looks.run('leaderboard("add")[0].key'), dinerId);
assert.equal(looks.run('activity().length'), 1);
const reloaded = table(looks.storage);
assert.equal(reloaded.run('avatarId'), 'cat');
assert.equal(reloaded.run('playerId'), dinerId);
reloaded.run(`
  guests.set("guestA", { active:true, pid:"0000000311111111", nick:"星星" });
  guests.set("guestB", { active:true, pid:"0000000422222222", nick:"桃子", avatar:"__proto__" });
  guests.set("guestC", { active:true, pid:"0000000533333333", nick:"小狗", avatar:"dog" });
`);
assert.equal(
  reloaded.run('[...presentDiners().values()].map(p => p.avatar).join()'),
  'cat,hat,bunny,dog',
);
console.log('PASS avatars, profile persistence, scoring identity, missing and unknown outfits');

const t = table();
assert.equal(t.clock(), 60000);
t.advance(59999);
assert.equal(t.size(), 20);
t.advance(1);
assert.equal(t.size(), 19);
assert.equal(t.flashes.length, 1);
t.run('merge(mealHistory(),true)');
assert.equal(t.total(), 1);
assert.equal(t.flashes.length, 1);
t.run('merge([{...plates()[0],turn:1,at:Date.now(),by:"甲",op:"del",v:20,u:"0000000000000000"}],true)');
assert.equal(t.total(), 1);
assert.equal(t.size(), 19);
assert.equal(t.flashes.length, 1);
assert.equal(t.run('mealHistory()[0].by'), '甲');
t.run('for(let d of plates())change("eat",d)');
assert.equal(t.size(), 0);
t.advance(128000);
assert.equal(t.total(), 20);
assert.equal(t.clock(), null);
t.run('change("add","清炒芥蓝",3)');
assert.equal(t.clock(), 60000);
t.advance(59900);
assert.equal(t.size(), 1);
t.run('supper.connection(false)');
t.advance(84000);
assert.equal(t.size(), 1);
t.run('supper.connection(true)');
assert.equal(t.clock(), 36100);
t.advance(36100);
assert.equal(t.size(), 0);
assert.equal(t.total(), 21);
assert.equal(t.flashes.length, 2);
t.run('change("add","茄子",0)');
t.visible(false);
t.advance(65000);
assert.equal(t.size(), 1);
t.visible(true);
assert.equal(t.clock(), 55000);
t.advance(55000);
assert.equal(t.size(), 0);
assert.equal(t.total(), 22);
const s = table();
s.world.snapshot = t.run('JSON.stringify(changes)');
s.run('merge(JSON.parse(snapshot))');
assert.equal(s.total(), 22);
assert.equal(s.size(), 0);
assert.equal(s.flashes.length, 0);
// The browser may freeze JS, throttle timers, or recreate the whole document.
const a = table();
a.advance(20000);
a.visible(false);
now += 10000;
a.visible(true);
assert.equal(a.clock(), 30000);
a.visible(false);
now += 2000;
a.visible(true);
assert.equal(a.clock(), 28000);
a.visible(false);
now += 3000;
const resumed = table(a.storage);
assert.equal(resumed.clock(), 25000);
resumed.visible(false);
now += 94000;
resumed.visible(true);
assert.equal(resumed.clock(), 51000);
assert.equal(resumed.size(), 20);
resumed.advance(51000);
assert.equal(resumed.size(), 19);
assert.equal(resumed.flashes.length, 1);
// Another player can advance the table while this client is away.
const guest = table();
guest.advance(15000);
guest.visible(false);
now += 45500;
guest.world.snapshot = resumed.run('JSON.stringify(changes)');
guest.run('merge(JSON.parse(snapshot)); supper.align([turn, 35000]);');
now += 5000;
guest.visible(true);
assert.equal(guest.clock(), 30000);
assert.equal(guest.size(), 19);
assert.equal(guest.flashes.length, 0);
guest.advance(29999);
assert.equal(guest.size(), 19);
guest.advance(1);
assert.equal(guest.size(), 18);
assert.equal(guest.flashes.length, 1);
console.log(
  'PASS round boundaries, duplicates, empty table, reconnection, background, reload, missed rounds, peer clock and history',
);

// Rankings come from the final plate state, including plates no longer visible.
const r = table();
const score = (kind) => r.run('leaderboard("' + kind + '").reduce((sum,row)=>sum+row.count,0)');
assert.equal(score('add'), 0);
r.run('admitted=false;change("add","未入席",0)');
assert.equal(r.size(), 20);
r.run(
  'admitted=true;const soup=change("add","鸡汤",1);const rice=change("add","炒饭",0);change("paint",soup,3)',
);
assert.equal(score('add'), 2);
r.advance(22000);
r.run('change("eat",records.get(soup.id));change("eat",soup);change("del",rice)');
assert.equal(score('add'), 2);
assert.equal(score('eat'), 1);
assert.equal(score('del'), 0);
assert.equal(r.clock(), 38000);
r.run('rename("小汤圆")');
assert.equal(r.run('leaderboard("add")[0].name'), '小汤圆');
r.advance(38000);
assert.equal(score('eat'), 2);
assert.equal(score('del'), 0);
assert.equal(r.total(), 2);
r.run('merge(JSON.parse(JSON.stringify(changes)),true)');
assert.equal(score('eat'), 2);
assert.equal(score('add'), 2);
const z = table();
z.world.saved = r.run('JSON.stringify(changes)');
z.run('merge(JSON.parse(saved))');
assert.equal(z.run('leaderboard("eat")[0].count'), 2);
assert.equal(z.run('leaderboard("del").length'), 0);
assert.equal(z.run('leaderboard("add")[0].count'), 2);
assert.equal(z.run('mealHistory().length'), 2);
const race = table();
race.run(`
const first=plates()[0],other=plates()[1];
const id1="2222222222222222",id2="1111111111111111";
const tapped={...first,op:"del",by:"小熊",actor:id1,ate:true,u:id1,v:1,at:Date.now()};
const otherTap={...first,op:"del",ate:true,by:"小猫",actor:id2,u:id2,v:1,at:Date.now()};
merge([otherTap,tapped,otherTap],true);
merge([{...other,op:"del",by:"小熊",actor:id2,u:id1,v:2,turn:1,at:Date.now()}],true);
`);
assert.equal(race.size(), 18);
assert.equal(race.run('leaderboard("del").length'), 0);
assert.equal(race.run('leaderboard("eat").length'), 2);
assert.equal(race.run('leaderboard("eat").every(r=>r.rank===1&&r.count===1)'), true);
assert.equal(race.run('leaderboard("add").length'), 0);
console.log(
  'PASS nickname gate, ranks, manual and auto eats, concurrent taps, repeated sync, rename and ties',
);

// Mix pre-ID and current actions, then rename without taking another action.
const diner = table();
diner.run(`
  rename('小汤圆');
  const old = {id:'1122334455667788',n:'羊肉',p:1,a:'小汤圆',b:1,v:1,
    u:'7777777777777777',by:'小汤圆',op:'add'};
  const draw = {...plates()[0],op:'del',u:'3333333333333333',v:2,by:'小汤圆',turn:1,at:Date.now()};
  merge([old, draw],false,true);
  change('eat',change('add','鸡蛋',0));
  rename('大汤圆');
  change('eat',change('add','鸡汤',2));
`);
const staleNames = diner.run('JSON.stringify(sharedProfiles())');
diner.run("rename('小汤圆');rename('锅烧大王')");
const stableId = diner.run('playerId');
const assertSingle = (client) => {
  for (const kind of ['add', 'eat']) {
    const board = JSON.parse(client.run(`JSON.stringify(leaderboard('${kind}'))`));
    assert.deepEqual(board, [{ key: stableId, name: '锅烧大王', count: 3, rank: 1 }]);
  }
  assert.equal(client.run('new Set(activity().map(row=>row.who)).size'), 1);
};
assertSingle(diner);
const back = table(diner.storage);
assertSingle(back);
const late = table();
late.world.dishes = back.run('JSON.stringify(changes)');
late.world.names = back.run('JSON.stringify(sharedProfiles())');
late.world.stale = staleNames;
late.run(`
  merge(JSON.parse(dishes)); importProfiles(JSON.parse(names));
  merge(JSON.parse(dishes)); importProfiles(JSON.parse(stale));
`);
assertSingle(late);
late.run("rename('锅烧大王');change('eat',change('add','牛奶',1))");
for (const kind of ['add', 'eat']) {
  assert.equal(late.run(`leaderboard('${kind}').map(row=>row.count).join()`), '3,1');
  assert.equal(late.run(`leaderboard('${kind}')[0].key`), stableId);
  assert.equal(late.run(`leaderboard('${kind}')[1].key===playerId`), true);
}
// A disputed old nickname must never be credited to either namesake by guess.
late.run("rename('小汤圆')");
assert.equal(late.run('activity().filter(row=>!row.who).length'), 2);
assert.equal(late.run('activity().filter(row=>row.who===playerId).length'), 2);
console.log('PASS legacy scores, repeated renames, reload, late and stale sync, and namesakes');

// A legacy draw is written by the coordinator, who may not have eaten.
const mixed = table();
mixed.run(`
  rename('小白');
  const first = {id:'0123456789abcdef',n:'鱼',p:0,a:'旧名',b:1,v:1,
    u:'1234567812345678',by:'旧名',op:'add'};
  merge([first,{...first,id:'fedcba9876543210',b:2,v:2,a:'小白',by:'小白'},
    {...plates()[0],op:'del',u:first.u,v:3,by:'小黑',turn:1,at:Date.now()}]);
  rename('白糖');
`);
assert.equal(mixed.run('leaderboard("add").length'), 1);
assert.equal(mixed.run('leaderboard("add")[0].count'), 2);
assert.equal(mixed.run('leaderboard("eat")[0].name'), '小黑');
assert.equal(mixed.run('activity().filter(row=>row.who===playerId).length'), 2);
console.log('PASS legacy tab renames and independent automatic eaters');

// A single eat record carries the giver and recipient. Only the recipient scores.
const giver = table();
const receiver = table();
const owner = table();
owner.run("rename('大厨'); change('add','锅烧螺蛳粉',1)");
receiver.run("rename('小汤圆')");
giver.world.plateState = owner.run('JSON.stringify(changes)');
giver.world.targetId = receiver.run('playerId');
giver.run(`
  rename('小汤圆');
  merge(JSON.parse(plateState));
  const dish = plates().find(d => d.n === '锅烧螺蛳粉');
  const peer = {active:true, nick:'小汤圆', pid:targetId, seen:Date.now()};
  guests.set('myOtherTab',{...peer, pid:playerId});
  guests.set('diner',peer);
  guests.set('secondTab',{...peer});
  guests.set('background',{...peer, pid:'1111111111111111', active:false});
  guests.set('stale',{...peer, pid:'2222222222222222', seen:Date.now()-14000});
`);
assert.equal(giver.run('feedTargets().size===1 && feedTargets().has(targetId)'), true);
for (const id of [
  'playerId',
  '"1111111111111111"',
  '"2222222222222222"',
  '"3333333333333333"',
  'undefined',
]) {
  assert.equal(giver.run(`change('feed',dish,${id})`), undefined);
}
giver.run('supper.connection(false)');
assert.equal(giver.run("change('feed',dish,targetId)"), undefined);
giver.run("supper.connection(true);guests.delete('secondTab');peer.active=false");
assert.equal(giver.run("change('feed',dish,targetId)"), undefined);
assert.equal(giver.size(), 21);
giver.run('peer.active=true');
giver.advance(3000);
const beforeFeeding = giver.clock();
giver.run("const fed=change('feed',dish,targetId);change('eat',dish);change('feed',dish,targetId)");
assert.equal(giver.clock(), beforeFeeding);
assert.equal(giver.size(), 20);
assert.equal(
  giver.run(
    'validate({...fed,feeder:fed.actor}) || validate({...fed,fedBy:undefined}) || validate({...fed,actor:undefined})',
  ),
  false,
);
assert.equal(giver.run("activity().find(row=>row.kind==='eat').feeder===playerId"), true);
const snapshot = giver.run('JSON.stringify(changes)');
for (const client of [owner, receiver, giver, table(giver.storage), table()]) {
  client.world.fedState = snapshot;
  client.run('merge(JSON.parse(fedState));merge(JSON.parse(fedState),true)');
  assert.equal(client.size(), 20);
  assert.equal(client.total(), 1);
  assert.equal(client.run('activity().length'), 2);
  assert.equal(client.run('leaderboard("eat").length'), 1);
  assert.equal(client.run('leaderboard("eat")[0].key'), receiver.run('playerId'));
  assert.equal(client.run('leaderboard("add")[0].key'), owner.run('playerId'));
  assert.equal(client.run('mealHistory()[0].feeder'), giver.run('playerId'));
}
receiver.run("rename('吃饱了')");
assert.equal(receiver.run("leaderboard('eat')[0].name"), '吃饱了');
// A conflicting manual tap or automatic draw can replace a feeding, never add another meal.
giver.run(`
  const {feeder,fedBy,...tap} = fed;
  merge([{...tap,by:'小熊',actor:'1111111111111111',u:'2222222222222222',v:tap.v+1}],true);
`);
assert.equal(giver.run('activity().some(row=>row.feeder)'), false);
assert.equal(giver.total(), 1);
giver.run(`
  merge([{...dish,op:'del',turn:1,at:Date.now(),by:'小狗',actor:'3333333333333333',
    u:'4444444444444444',v:tap.v+2}],true);
  merge(JSON.parse(fedState));
`);
assert.equal(giver.total(), 1);
assert.equal(giver.run('leaderboard("eat").length'), 1);
assert.equal(giver.run('leaderboard("eat")[0].key'), '3333333333333333');
assert.equal(giver.run('leaderboard("add")[0].key'), owner.run('playerId'));
console.log(
  'PASS feeding, namesakes, multiple tabs, presence, original owner, recipient, reload and races',
);

// The journal keeps serving time and outcome separate, including across a resync.
const journal = table();
assert.equal(journal.run('activity().length'), 0);
journal.run('const served=change("add","卤水拼盘",2)');
journal.advance(2000);
journal.run('change("paint",served,0)');
journal.advance(3000);
journal.run('change("eat",records.get(served.id))');
const visitor = table();
visitor.world.snapshot = journal.run('JSON.stringify(changes)');
visitor.run('merge(JSON.parse(snapshot));merge(JSON.parse(snapshot))');
assert.equal(visitor.run('activity().map(d=>d.kind).join(",")'), 'eat,add');
assert.equal(visitor.run('activity()[0].at - activity()[1].at'), 5000);
assert.equal(visitor.run('activity()[1].who'), journal.run('playerId'));
assert.equal(race.run('activity().filter(d => d.random).length'), 1);
assert.equal(race.run('activity().length'), 2);
const oldTable = table();
oldTable.world.snapshot = visitor.world.snapshot;
oldTable.run('merge(JSON.parse(snapshot).map(({bornAt,...row})=>row))');
assert.equal(oldTable.run('activity()[1].at'), null);
console.log('PASS journal, serving times, late join, automatic draw and old table compatibility');

// Only eating can take a newly served dish off the table.
const current = table();
current.run('const item=change("add","炒通菜",2)');
current.run('change("del",item);change("paint",item,5)');
assert.equal(current.size(), 21);
assert.equal(current.run('records.get(item.id).p'), 2);
const legacy = current.run('JSON.stringify([{...item,op:"del",v:item.v+1}])');
current.world.withdrawal = legacy;
current.run('merge(JSON.parse(withdrawal),true);merge(JSON.parse(withdrawal))');
assert.equal(current.size(), 21);
assert.equal(current.run('activity().map(d=>d.kind).join()'), 'add');
// Refreshing an existing room migrates the archive, including for a late joiner.
current.run('storage.set(roomKey,withdrawal)');
const restored = table(current.storage);
const newcomer = table();
newcomer.world.snapshot = restored.run('JSON.stringify(changes)');
newcomer.run('merge(JSON.parse(snapshot))');
for (const client of [restored, newcomer]) {
  assert.equal(client.size(), 20);
  assert.equal(client.total(), 0);
  assert.equal(client.run('activity().map(d=>d.kind).join()'), 'add');
  assert.equal(client.run('leaderboard("del").length'), 0);
  assert.equal(client.run('leaderboard("eat").length'), 0);
  assert.equal(client.run('leaderboard("add")[0].count'), 1);
}
console.log(
  'PASS serving and eating only, old rooms preserve plate visibility and original serving credit',
);

// Specials have hand-set plate lines but use ordinary room and scoring records.
const menu = table();
assert.equal(menu.size(), 20);
assert.equal(menu.run('SPECIAL_PLATES.size'), 120);
assert.equal(
  menu.run(`[...SPECIAL_PLATES].every(([name,lines]) =>
  name === clean(name) && !name.includes('/') && ![...MENU, ...EXTRA].includes(name)
  && lines.join('') === name && lines.length <= 3
  && lines.every(line => line.length > 0 && line.length <= 4))`),
  true,
);
menu.run('Math.random = () => 0.99');
assert.equal(menu.run('SPECIAL_PLATES.has(randomDish())'), true);
assert.equal(menu.run('SPECIAL_PLATES.has(randomDish())'), false);
menu.run('Math.random = () => 0.79999');
assert.equal(menu.run('SPECIAL_PLATES.has(randomDish())'), true);
menu.run('Math.random = () => 0.8');
assert.equal(menu.run('SPECIAL_PLATES.has(randomDish())'), false);
const packed = table();
packed.run('for(let i=0; i<100; i++) change("add",randomDish(),i%7)');
assert.equal(packed.size(), 120);
assert.equal(packed.run('new Set(plates().map(d => d.n)).size'), 120);
assert.equal(packed.run('leaderboard("add")[0].count'), 100);
console.log(
  'PASS 120 distinct specials, line breaks, first pick, 80% threshold, full table and scoring',
);

// All display and action boundaries are Beijing time, including after a reload.
const midnight = Date.parse('2026-12-31T16:00:00Z');
const midnightOffset = midnight - 1798627280000;
now = midnightOffset - 57000;
const party = table();
party.run("rename('团子');change('add','卤水拼盘',0)");
assert.equal(party.run('NEW_YEAR'), midnight);
assert.equal(party.run('beijingTime(NEW_YEAR-1)'), '23:59:59');
assert.equal(party.run('beijingTime(NEW_YEAR)'), '00:00:00');
assert.equal(party.run('celebrating(NEW_YEAR-1)'), false);
assert.equal(party.run('celebrating(NEW_YEAR+365*86400000)'), false);
party.advance(57000);
assert.equal(party.run('celebrating()'), true);
assert.equal(party.clock(), 3000);
party.run(`
  guests.set("test",{active:true, pid:"1111111111111111",nick:"小猫",seen:Date.now()});
  change("feed",plates()[0],"1111111111111111");
  change("eat",plates()[0]);change("add","清蒸鱼",4);rename("另外一个人");
  supper.align([turn,1]);
`);
assert.equal(party.run('nameTag'), '团子');
assert.equal(party.run('activity().length'), 1);
assert.equal(party.size(), 21);
party.advance(2300);
const returning = table(party.storage);
assert.equal(returning.clock(), 3000);
assert.equal(returning.run('celebrating()'), true);
returning.advance(2699);
assert.equal(returning.run('celebrating()'), true);
assert.equal(returning.clock(), 3000);
returning.advance(1);
assert.equal(returning.run('celebrating()'), false);
assert.equal(returning.clock(), 3000);
returning.advance(2999);
assert.equal(returning.total(), 0);
returning.advance(1);
assert.equal(returning.total(), 1);
assert.equal(returning.run('mealHistory()[0].at'), midnight + 8000);
const afterParty = table(returning.storage);
assert.equal(afterParty.clock(), 60000);
afterParty.run("change('add','年糕',1)");
assert.equal(afterParty.size(), 21);

// A draw due exactly at the start waits five seconds, then settles just once.
now = midnightOffset - 60000;
const edge = table();
edge.advance(60000);
assert.equal(edge.clock(), 0);
assert.equal(edge.total(), 0);
edge.advance(4999);
assert.equal(edge.total(), 0);
edge.advance(1);
assert.equal(edge.total(), 1);
assert.equal(edge.clock(), 60000);
edge.advance(50);
assert.equal(edge.total(), 1);
console.log(
  'PASS Beijing midnight, action lock, late entry, persisted countdown and exact midnight draw',
);
