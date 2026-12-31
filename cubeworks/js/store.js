// Keeps worlds on this device (in the browser's own database), so the game always works without the internet.
// Two drawers: "meta" has the small facts for the world list, "data" has the big world itself as JSON text.
'use strict';
const Store = (() => {
  let db = null, opening = null, broken = false;
  const spare = { meta: new Map(), data: new Map(), kv: new Map() }; // used if the browser won't let us save (some private windows)

  function open() {
    return opening || (opening = new Promise(ok => {
      let r; try { r = indexedDB.open('cubeworks12', 1); } catch (e) { broken = true; ok(); return; }
      r.onupgradeneeded = () => { r.result.createObjectStore('meta', { keyPath: 'key' }); r.result.createObjectStore('data'); r.result.createObjectStore('kv'); };
      r.onsuccess = () => { db = r.result; db.onversionchange = () => db.close(); ok(); };
      r.onerror = r.onblocked = () => { broken = true; ok(); };
    }));
  }
  // Runs fn inside one all-or-nothing transaction and gives back the result of the request it returns.
  async function tx(stores, how, fn) {
    await open();
    return new Promise((ok, no) => {
      let t; try { t = db.transaction(stores, how); } catch (e) { no(e); return; }
      const req = fn(...stores.map(s => t.objectStore(s)));
      t.oncomplete = () => ok(req && req.result); t.onerror = t.onabort = () => no(t.error || new Error('not saved'));
    });
  }
  const keyOfWorld = (owner, slot) => owner + ':' + slot;

  async function metas(owner) {
    await open();
    const all = broken ? [...spare.meta.values()] : await tx(['meta'], 'readonly', m => m.getAll());
    return Object.fromEntries(all.filter(m => m.owner === owner).map(m => [m.slot, m]));
  }
  async function put(meta, json) {
    meta.key = keyOfWorld(meta.owner, meta.slot); await open();
    if (broken) { spare.meta.set(meta.key, meta); if (json !== undefined) spare.data.set(meta.key, json); return; }
    await tx(['meta', 'data'], 'readwrite', (m, d) => { m.put(meta); if (json !== undefined) d.put(json, meta.key); });
  }
  async function data(owner, slot) { await open(); const k = keyOfWorld(owner, slot); return broken ? spare.data.get(k) : tx(['data'], 'readonly', d => d.get(k)); }
  async function drop(owner, slot) {
    await open(); const k = keyOfWorld(owner, slot);
    if (broken) { spare.meta.delete(k); spare.data.delete(k); return; }
    await tx(['meta', 'data'], 'readwrite', (m, d) => { m.delete(k); d.delete(k); });
  }
  async function get(k) { await open(); return broken ? spare.kv.get(k) : tx(['kv'], 'readonly', s => s.get(k)); }
  async function set(k, v) { await open(); if (broken) { spare.kv.set(k, v); return; } await tx(['kv'], 'readwrite', s => { s.put(v, k); }); }

  // ---------- squashing worlds so they are quick to send ----------
  async function pack(json) {
    if (!window.CompressionStream) return { bytes: new TextEncoder().encode(json), zip: false };
    const s = new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'));
    return { bytes: new Uint8Array(await new Response(s).arrayBuffer()), zip: true };
  }
  const MOST = 80e6; // a real world is far smaller than this, so anything bigger is not a world
  async function unpack(bytes, zip) {
    if (!zip) return new TextDecoder().decode(bytes);
    if (!window.DecompressionStream) throw Object.assign(new Error('This browser is too old to open that world. Try updating it.'), { friendly: true });
    const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(), dec = new TextDecoder();
    let out = '', size = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      size += value.length; if (size > MOST) { reader.cancel(); throw new Error('too big'); }
      out += dec.decode(value, { stream: true });
    }
    return out + dec.decode();
  }
  return { metas, put, data, drop, get, set, pack, unpack, get broken() { return broken; } };
})();
