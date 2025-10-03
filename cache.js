// cache.js
// Simple in-memory cache with TTL and max entries

class Cache {
  constructor({ maxEntries = 1000, ttlMs = 24 * 60 * 60 * 1000 } = {}) {
    this.max = maxEntries;
    this.ttl = ttlMs;
    this.map = new Map();
  }

  _pruneIfNeeded() {
    while (this.map.size > this.max) {
      // delete oldest (Map keeps insertion order)
      const firstKey = this.map.keys().next().value;
      this.map.delete(firstKey);
    }
  }

  set(key, value) {
    const entry = { value, expiry: Date.now() + this.ttl };
    this.map.set(key, entry);
    this._pruneIfNeeded();
  }

  get(key) {
    const entry = this.map.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiry) {
      this.map.delete(key);
      return null;
    }
    return entry.value;
  }

  del(key) { this.map.delete(key); }
  clear() { this.map.clear(); }
}

module.exports = Cache;

