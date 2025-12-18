const NodeCache = require('node-cache');

const cache = new NodeCache({
  stdTTL: process.env.CACHE_TTL || 300,
  checkperiod: 60
});

function getCache(key) {
  return cache.get(key);
}

function setCache(key, data) {
  return cache.set(key, data);
}

function deleteCache(key) {
  return cache.del(key);
}

function flushCache() {
  return cache.flushAll();
}

module.exports = {
  getCache,
  setCache,
  deleteCache,
  flushCache
};
