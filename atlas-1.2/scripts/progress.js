// The original v1 JSON remains immutable. Individual flags override it, including undo.
(() => {
  'use strict';
  window.createProgressStore = function createProgressStore(atlas) {
    const prefix = 'silver-city.guide.v1';
    const keyOf = (group, id = '') => prefix + '.' + group + (id ? '.' + id : '');
    const filterKey = keyOf('filters');
    const revision = key => keyOf('revision') + key.slice(prefix.length);
    const validBoxes = new Set(atlas.points.flatMap(p =>
      p.photos.filter(ph => ph.box).map(ph => p.id + '-' + ph.box)));
    const ids = new Set(atlas.points.map(p => p.id));
    const groups = atlas.groups.map(g => g.icon);
    const flags = new Map();
    for (const [type, keys] of [['found', ids], ['star', ids], ['box', validBoxes]]) {
      for (const id of keys) flags.set(keyOf(type, id), {type, id});
    }
    const pending = new Map();
    const damaged = new Set();
    let last = new Map(), unavailable = false, hasSnapshot = false, conflicts = 0, serial = 0;
    const source = Math.random().toString(36).slice(2);

    // Take a fresh snapshot before merging or exporting. If storage is unavailable,
    // keep the last readable snapshot underneath the session's unsaved edits.
    function readDisk() {
      try {
        const disk = window.localStorage;
        const raw = new Map();
        for (const key of Object.keys(disk)) {
          if (key !== prefix && key !== filterKey && !flags.has(key) && !key.startsWith(keyOf('revision')+'.')) continue;
          const value = disk.getItem(key);
          if (value !== null) raw.set(key, value);
        }
        last = raw;
        hasSnapshot = true;
        unavailable = false;
      } catch {
        unavailable = true;
      }
    }
    function parse(key) {
      if (!last.has(key)) return null;
      try {
        const obj = JSON.parse(last.get(key));
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj;
      } catch {}
      damaged.add(key);
      return null;
    }
    function preferences(obj, key) {
      if (!obj) return null;
      if ((obj.enabled != null && (!Array.isArray(obj.enabled) || obj.enabled.some(x => typeof x !== 'string'))) ||
          ['hide','onlyStars'].some(k => obj[k] != null && typeof obj[k] !== 'boolean')) {
        damaged.add(key);
        return null;
      }
      return {enabled: new Set(groups.filter(g => !obj.enabled || obj.enabled.includes(g))),
              hide: obj.hide === true, onlyStars: obj.onlyStars === true};
    }
    function snapshot() {
      damaged.clear();
      const sets = {found:new Set(), star:new Set(), box:new Set()};
      let legacy = parse(prefix);
      if (legacy && ((legacy.version != null && legacy.version !== 1) || !Array.isArray(legacy.found))) {
        damaged.add(prefix);
        legacy = null;
      }
      if (legacy) {
        for (const id of legacy.found) {
          if (typeof id !== 'string') damaged.add(prefix);
          else if (ids.has(id)) sets.found.add(id);
        }
      }
      let prefs = preferences(parse(filterKey),filterKey) || preferences(legacy,prefix) || preferences({},prefix);
      function apply(key, value) {
        if (key === filterKey) {
          prefs = preferences(JSON.parse(value), key);
          return;
        }
        const flag = flags.get(key);
        if (!flag) return;
        if (value === '1') sets[flag.type].add(flag.id);
        else if (value === '0') sets[flag.type].delete(flag.id);
        else damaged.add(key);
      }
      for (const [key, value] of last) if (flags.has(key)) apply(key, value);
      for (const [key, edit] of pending) apply(key, edit.value);
      return {...sets,...prefs, damaged:damaged.size, unavailable, pending:pending.size, conflicts};
    }
    function superseded(key, edit, current, stamp) {
      // The stamp also catches a newer undo + recheck that leaves the same raw flag.
      if (edit.reset || current !== edit.before || stamp !== edit.stamp) return true;
      // Notifications can arrive after this exact revision has already been
      // read. With a matching stamp, that late delivery is not a newer edit.
      return !!edit.external && (!stamp || edit.unknown);
    }
    function refresh() {
      readDisk();
      if (!unavailable) {
        for (const [key, edit] of pending) {
          const value=last.get(key), stamp=last.get(revision(key));
          // With no readable baseline at launch, discovering an older value does
          // not imply another tab edited it. Rebase once, unless a newer write
          // was observed while this page was unable to read the store.
          if (edit.unknown) {
            const written = Number.parseInt(stamp?.split('-')[0] || '',36);
            if (!edit.external && !(written > edit.time)) {
              if (value === edit.value) { pending.delete(key); continue; }
              edit.before = value;
              edit.stamp = stamp;
              edit.unknown = false;
            } else {
              edit.reset = true;
            }
          }
          if (superseded(key, edit, value, stamp)) {
            if (last.get(key) !== edit.value) conflicts++;
            pending.delete(key);
          }
        }
      }
      return snapshot();
    }
    function write(changes) {
      // New, explicit input supersedes a session-only edit. Never rewrite a damaged key.
      refresh();
      for (const [key, value] of changes) {
        if (!flags.has(key) && key !== filterKey) throw Error('未识别的进度类型');
        if (value === last.get(key)) pending.delete(key);
        else pending.set(key, {value, before:last.get(key), stamp:last.get(revision(key)),
                               unknown:!hasSnapshot, time:Date.now()});
      }
      if (!unavailable) {
        for (const [key, edit] of pending) {
          if (damaged.has(key)) continue;
          try {
            const disk = window.localStorage;
            const current = disk.getItem(key) ?? undefined;
            if (superseded(key, edit, current, disk.getItem(revision(key)) ?? undefined)) {
              if (current !== edit.value) conflicts++;
              pending.delete(key);
              continue;
            }
            disk.setItem(key,edit.value);
            pending.delete(key);
            // Keep the flag format readable by v1. Storage events and the raw value
            // still protect retries when there is no space for an auxiliary stamp.
            try { disk.setItem(revision(key),Date.now().toString(36)+'-'+source+'-'+(++serial)); } catch {}
          } catch { break; }
        }
      }
      return refresh();
    }
    function external(event) {
      if (event.key !== null && event.key !== prefix && !event.key.startsWith(prefix+'.')) return false;
      for (const [key, edit] of pending) {
        if (event.key === null || (event.key === prefix && key.startsWith(keyOf('found')+'.'))) edit.reset = true;
        if (event.key === key || event.key === revision(key)) edit.external = true;
      }
      return true;
    }
    return {keyOf,validBoxes,refresh,write,external};
  };
})();
