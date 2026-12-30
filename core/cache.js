'use strict';

// Cache en memoria por instancia (cada dispositivo/addon guarda la suya). TTL y tamano acotados.
class TtlCache {
  constructor(opts) {
    const o = opts || {};
    this.ttlMs = o.ttlMs || 10 * 60 * 1000;
    this.maxEntries = o.maxEntries || 500;
    this.map = new Map();
    this.hits = 0;
    this.misses = 0;
  }

  get(key) {
    const entry = this.map.get(key);
    if (!entry) { this.misses++; return undefined; }
    if (entry.expires < Date.now()) { this.map.delete(key); this.misses++; return undefined; }
    this.hits++;
    return entry.value;
  }

  set(key, value, ttlMs) {
    if (this.map.size >= this.maxEntries && !this.map.has(key)) {
      const oldest = this.map.keys().next().value;
      this.map.delete(oldest);
    }
    this.map.set(key, { value, expires: Date.now() + (ttlMs || this.ttlMs) });
    return value;
  }

  delete(key) { this.map.delete(key); }
  clear() { this.map.clear(); }
  get size() { return this.map.size; }

  async getOrSet(key, fn, ttlMs) {
    const hit = this.get(key);
    if (hit !== undefined) return hit;
    const value = await fn();
    this.set(key, value, ttlMs);
    return value;
  }
}

module.exports = { TtlCache };