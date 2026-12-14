// Geometry and inertia stay independent of DOM so the interaction is predictable.
export function orbitGeometry(width, height, compact = false) {
  return {
    cx: width / 2, cy: height / 2,
    rx: Math.max(72, width / 2 - (compact ? 46 : 91)),
    ry: Math.max(72, height / 2 - (compact ? 46 : 103)),
  };
}
export function orbitPoint(index, count, angle, geometry, compact = false) {
  const phase = angle + index / count * Math.PI * 2 - Math.PI / 2;
  const depth = (Math.sin(phase) + 1) / 2;
  return {
    x: geometry.cx + Math.cos(phase) * geometry.rx,
    y: geometry.cy + Math.sin(phase) * geometry.ry,
    scale: compact ? .88 + depth * .12 : .82 + depth * .29,
    tilt: Math.cos(phase) * (compact ? 3 : 7),
    z: 2 + Math.round(depth * 15),
  };
}
export function inertiaStep(angle, velocity, seconds) {
  const dt = Math.max(0, Math.min(seconds, .05));
  return {angle: angle + (.055 + velocity) * dt, velocity: velocity * Math.pow(.94, dt * 60)};
}
