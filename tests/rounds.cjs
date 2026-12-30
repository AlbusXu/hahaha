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
    Date: { now: () => 1798627280000 + now },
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
  run('ready=true;supper.start();supper.connection(true);');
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
t.run('for(let d of plates())change("del",d)');
assert.equal(t.size(), 0);
t.advance(128000);
assert.equal(t.total(), 1);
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
assert.equal(t.total(), 2);
assert.equal(t.flashes.length, 2);
t.run('change("add","茄子",0)');
t.visible(false);
t.advance(65000);
assert.equal(t.size(), 1);
t.visible(true);
assert.equal(t.clock(), 55000);
t.advance(55000);
assert.equal(t.size(), 0);
assert.equal(t.total(), 3);
const s = table();
s.world.snapshot = t.run('JSON.stringify(changes)');
s.run('merge(JSON.parse(snapshot))');
assert.equal(s.total(), 3);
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
