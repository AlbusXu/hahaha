const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const floor = vm.runInNewContext(fs.readFileSync(__dirname + '/../floor.js', 'utf8') + '\ndiningFloor');

const f = floor(390, 442, 37, 145);
const left = f.project(-170, -185);
const right = f.project(170, -185);
assert(Math.abs(f.route(left, right).length - 340) < 0.001);
assert.equal(f.destination(0, 0, 0, 0), null);
const opposite = f.route([0, 0], [Math.PI, 0]);
assert(Math.abs(opposite.length - Math.PI * f.inner) < 0.001);
const zoomed = floor(390, 442, 37, 175);
assert.equal(zoomed.destination(188, 0, 0, 0), null);
assert(zoomed.destination(198, 0, -30, 0));

// Replay the same relative destinations on tall, short, landscape and desktop stages.
const points = [[0, 0], [Math.PI, 0], [-Math.PI, 0], left, right];
for (let i = 0; i < 12; i++) points.push([(i * Math.PI) / 6 - Math.PI, i % 2 ? 1 : 0.55]);
for (const [w, h, size, radius] of [
  [390, 442, 37, 155],
  [320, 265, 26, 93],
  [312, 320, 30, 117],
  [640, 438, 44, 90],
]) {
  const room = floor(w, h, size, radius);
  const safe = ({ x, y }) => {
    assert(Math.abs(x) <= w / 2 - size / 2 - 2 + 1e-6);
    assert(Math.abs(y) <= h / 2 - size / 2 - 12 + 1e-6);
    assert(Math.hypot(x, y) >= radius + size / 2 + 1 - 1e-6);
  };
  for (const [x, y] of [
    [-w, -h],
    [w, h],
    [-w, h],
    [0, -h],
    [radius + 0.2, 0],
  ]) {
    safe(room.position(...room.destination(x, y, 0, 0)));
  }
  for (const a of points)
    for (const b of points) {
      const path = room.route(a, b);
      let previous = room.position(...a);
      for (let i = 0; i <= 32; i++) {
        const next = path.at(i / 32);
        safe(next);
        assert(Math.hypot(next.x - previous.x, next.y - previous.y) <= path.length / 32 + 1e-6);
        previous = next;
      }
      const end = room.position(...b);
      assert(Math.hypot(previous.x - end.x, previous.y - end.y) < 1e-6);
    }
}
console.log('PASS direct walks, detours, corner taps, zoom, camera offsets and four screen sizes');
