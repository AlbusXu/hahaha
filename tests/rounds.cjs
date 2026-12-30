const vm = require('node:vm'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');
const code = fs.readFileSync(__dirname + '/../room.js', 'utf8');
let now = 0;
function table() {
  let loop;
  const storage = new Map(),
    flashes = [],
    el = { textContent: '', classList: { toggle() {} } };
  const world = vm.createContext({
    window: { addEventListener() {} },
    document: { hidden: false, addEventListener() {} },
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
assert.equal(t.clock(), 60000);
t.advance(60000);
assert.equal(t.size(), 0);
assert.equal(t.total(), 2);
assert.equal(t.flashes.length, 2);
t.run('change("add","茄子",0);document.hidden=true;supper.update()');
t.advance(65000);
assert.equal(t.size(), 1);
t.run('document.hidden=false;supper.update()');
t.advance(60000);
assert.equal(t.size(), 0);
assert.equal(t.total(), 3);
const s = table();
s.world.snapshot = t.run('JSON.stringify(changes)');
s.run('merge(JSON.parse(snapshot))');
assert.equal(s.total(), 3);
assert.equal(s.size(), 0);
assert.equal(s.flashes.length, 0);
console.log(
  'PASS first/last second, replay, two coordinators, empty table, restart on first dish, offline, hidden, single-player, history restored',
);
