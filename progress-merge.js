const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const safe = key => !['__proto__', 'constructor', 'prototype'].includes(key);

function appendHistory(base = [], device, server) {
  if (!base.every((item, i) => same(item, device[i]) && same(item, server[i]))) {
    return device.length >= server.length ? device : server;
  }
  const other = server.slice(base.length), mine = device.slice(base.length);
  if (same(mine, other)) return server;
  return [...base, ...other, ...mine];
}

export function mergeProgress(base, device, server, key = '') {
  if (same(device, base) || same(device, server)) return server;
  if (same(server, base)) return device;

  if (object(device) && object(server)) {
    const result = {};
    for (const name of new Set([...Object.keys(server), ...Object.keys(device), ...Object.keys(base ?? {})])) {
      if (!safe(name)) continue;
      const value = mergeProgress(base?.[name], device[name], server[name], name);
      if (value !== undefined) result[name] = value;
    }
    return result;
  }
  if (Array.isArray(device) && Array.isArray(server)) {
    if (key !== 'answers') return appendHistory(Array.isArray(base) ? base : [], device, server);
    return Array.from({length: Math.max(device.length, server.length)}, (_, i) =>
      mergeProgress(base?.[i], device[i], server[i]));
  }
  if (['step', 'time', 'hits'].includes(key) && typeof device === 'number' && typeof server === 'number') {
    return Math.max(device, server);
  }
  if (/^(done|passed|ready|hatched|claimed|watched|hint|model|box[0-3])$/.test(key)) return server || device;
  return device;
}

// Keep the references used by lessons and active grading callbacks.
export function applyProgress(target, value) {
  for (const key of Object.keys(target)) if (!Object.hasOwn(value, key)) delete target[key];
  for (const [key, next] of Object.entries(value)) {
    if (!safe(key)) continue;
    if (object(target[key]) && object(next)) applyProgress(target[key], next);
    else target[key] = next;
  }
}
