'use strict';

// Positions use a bearing around the table and a fraction of the free floor
// between the rim and the wall. Peers can have very different aspect ratios.
function diningFloor(width, height, size, radius) {
  const inner = radius + size / 2 + 1;
  // When zoomed the camera sees only part of the dining room.
  const viewX = width / 2 - size / 2 - 2;
  const viewY = height / 2 - size / 2 - 12;
  const leftRight = Math.max(inner, viewX);
  const topBottom = Math.max(inner, viewY);
  const limit = (angle) =>
    Math.min(leftRight / Math.abs(Math.cos(angle)), topBottom / Math.abs(Math.sin(angle)));
  const polar = (angle, r) => ({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
  const position = (angle, reach) => polar(angle, inner + reach * (limit(angle) - inner));
  function project(x, y) {
    x = Math.max(-leftRight, Math.min(leftRight, x));
    y = Math.max(-topBottom, Math.min(topBottom, y));
    const angle = Math.atan2(y, x);
    const room = limit(angle) - inner;
    return [angle, room < 0.001 ? 0 : Math.min(1, Math.max(0, (Math.hypot(x, y) - inner) / room))];
  }
  function destination(x, y, panX, panY) {
    if (Math.hypot(x, y) <= radius) return null;
    const target = project(
      Math.max(-viewX - panX, Math.min(viewX - panX, x)),
      Math.max(-viewY - panY, Math.min(viewY - panY, y)),
    );
    // A zoomed-in sliver of floor may be narrower than the sprite.
    const point = position(...target);
    if (Math.abs(point.x + panX) > viewX + 0.01 || Math.abs(point.y + panY) > viewY + 0.01) return null;
    return target;
  }
  const line = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  function route(from, to) {
    const a = position(...from),
      b = position(...to);
    const delta = to[0] - from[0];
    const bend = Math.atan2(Math.sin(delta), Math.cos(delta));
    const tangent = (p) => Math.acos(Math.min(1, inner / Math.hypot(p.x, p.y)));
    const first = tangent(a),
      last = tangent(b);
    const arc = Math.abs(bend) - first - last;
    if (arc <= 0) return { length: distance(a, b), at: (t) => line(a, b, t) };
    // A blocked segment becomes two tangents joined by the shorter rim arc.
    const dir = Math.sign(bend);
    const start = from[0] + dir * first;
    const p = polar(start, inner),
      q = polar(start + dir * arc, inner);
    const approach = distance(a, p),
      around = arc * inner,
      exit = distance(q, b);
    const length = approach + around + exit;
    function at(t) {
      if (t <= 0) return a;
      if (t >= 1) return b;
      const s = t * length;
      if (s < approach) return line(a, p, s / approach);
      if (s <= approach + around || !exit) return polar(start + (dir * (s - approach)) / inner, inner);
      return line(q, b, (s - approach - around) / exit);
    }
    return { length, at };
  }
  return { inner, limit, position, project, destination, route };
}
