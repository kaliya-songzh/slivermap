// Offline classic script. Search results retain the original point and the actual
// index in its photos array, including any intervening key or combination shots.
(function () {
  'use strict';

  const aliases = {
    mail: '邮筒 邮箱 信箱', parcel: '遗失包裹 迷失包裹 包裹', rumor: '坊间流言 留言 观察点 眼睛',
    chest: '宝箱 箱子 宝藏', fight: '清剿 清缴 强敌 侵蚀', memory: '记忆 线索 记忆宫殿',
    puzzle: '解谜 谜题 委托', music: '唱片 音乐 画作 收集', instance: '危机 副本 噩梦'
  };
  const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase()
    .replace(/[·•#:/、,.・_\-–—()“”「」【】\s]+/g, ' ').trim()
    .replace(/雀鸟邮局/g, '雀鸟邮政处').replace(/河滨公园/g, '滨河公园').replace(/花坊/g, '花房').replace(/坊间留言/g, '坊间流言');
  const compact = value => normalize(value).replace(/ /g, '');
  const numeral = text => /^\d+$/.test(text) ? Number(text) : '〇一二三四五六七八九十'.indexOf(text);

  // Only a plan's own label defines its level. Access instructions can mention
  // several other floors, and even a basement may have below=false in the data.
  function planLevel(plan) {
    if (!plan) return '';
    const label = compact(plan.label);
    if (label === '地下室') return 'b1';
    const m = label.match(/^(地下|地上)?第?(\d+|[一二三四五六七八九十])[楼层]$/);
    return m ? (m[1] === '地下' ? 'b' : 'f') + numeral(m[2]) : label;
  }

  function indexPoint(p, plan) {
    const boxes = [];
    let chartPic = -1;
    p.photos.forEach((photo, pic) => {
      if (photo.box) {
        const label = '第' + photo.box + '箱';
        boxes.push({
          pic, number: Number(photo.box), hint: compact(photo.hint),
          kind: compact(photo.kind), code: photo.code, match: [label, photo.hint].filter(Boolean).join(' · ')
        });
      }
      if (photo.label === '编号图' && Number.isInteger(p.chart) && p.chart > 0) chartPic = pic;
    });
    const code = p.code || p.subcode || '';
    const fields = [p.name, p.region, p.where, p.actualHeight, p.series, p.category, plan?.building, plan?.name,
      p.guide, p.access, ...(aliases[p.icon] || '').split(' ')];
    const safe = !!code || p.name.endsWith('保险箱') ||
      (p.name.includes('锁箱') && p.guide?.includes('保险箱')) || boxes.some(b => b.kind === '保险箱');
    return {
      p, name: compact(p.name), words: fields.map(compact).join('\n'), code, safe,
      level: planLevel(plan), building: compact(plan?.building), entry: compact(p.entry?.name),
      entryLabel: compact(p.entry?.label),
      height: compact(p.actualHeight), boxes, chartPic
    };
  }

  // Consume qualified numbers first. In particular, a chart or box number must
  // never also become a time-bar point number or be inferred from array order.
  function parse(text, {names, entries, hints, regions, buildings, parts, heights}) {
    let rest = normalize(text);
    if (!rest) return null;
    const q = { clean: compact(rest), words: [] };
    // Literal titles such as “二楼危机与六只箱子” take precedence over search grammar.
    if (names.has(q.clean)) {
      q.words.push(q.clean);
      return q;
    }
    let invalid = false;
    function set(field, value) {
      if (q[field] !== undefined && q[field] !== value) invalid = true;
      q[field] = value;
      return ' ';
    }
    // Protect literal hints before parsing a preceding point number. In
    // “P16 37 楼梯下木桶旁”, “37 楼” must not be interpreted as a floor.
    rest = rest.replace(/\S+/g, word => {
      // A platform named “仓库二楼” is a real-world height within the warehouse's
      // one plan. Bare floor codes and building + floor keep strict plan semantics.
      if (heights.has(word)) return set('height', word);
      if (word !== '地表入口' && entries.has(word)) return set('entry', word);
      if (hints.has(word)) return set('hint', word);
      if (names.has(word)) {
        q.words.push(word);
        return ' ';
      }
      return word;
    });
    rest = rest.replace(/\bp\s*(\d+)(?:\s*集(?!群))?|第?\s*(\d+)\s*(?:集(?!群)|p\b)/g,
      (_, a, b) => set('part', Number(a || b)));
    rest = rest.replace(/(?:开场(?:编号)?图|编号图|图号?)\s*第?\s*(\d+)(?:\s*号)?|第\s*(\d+)\s*号?图|(\d+)\s*号图/g,
      (_, a, b, c) => set('chart', Number(a || b || c)));
    rest = rest.replace(/(?:^|\s)(?:副本|子)?箱号?\s*(\d+)/g, (_, n) => set('box', Number(n)));
    rest = rest.replace(/(?:副本|子)?第\s*(\d+|[一二三四五六七八九十])\s*(?:号|个|只)?\s*宝?箱(?:子)?|(\d+)\s*(?:号宝?)?箱/g,
      (_, a, b) => set('box', numeral(a || b)));
    rest = rest.replace(/地下室|(?:(地下|地上)\s*)?第?\s*(\d+|[一二三四五六七八九十])\s*[层楼]|([bf])\s*(\d+)(?:[层楼])?|(\d+)\s*([fb])\b/g,
      (all, prefix, cn, before, n, suffixN, after) => {
        const side = before || after || (prefix === '地下' || all === '地下室' ? 'b' : 'f');
        return set('level', side + numeral(cn || n || suffixN || '1'));
      });
    rest = rest.replace(/(?:时间栏|底栏|栏号?)\s*第?\s*(\d+)(?:\s*号)?|第?\s*(\d+)\s*号/g,
      (_, a, b) => set('number', Number(a || b)));
    rest = rest.replace(/密码(?:盘)?(?:\s*(\d+))?/g, (_, digits) => {
      q.password = true;
      return digits ? set('code', digits) : ' ';
    });
    for (let word of rest.match(/\d+|[^\s\d]+/g) || []) {
      if (/^\d+$/.test(word)) {
        // A bare four-digit code is a string (0009 is not point 9). A scoped,
        // zero-padded point such as P08-0070 is valid only if that point exists.
        const n = Number(word);
        if (word.length === 4 && !parts.get(q.part)?.some(r => r.p.n === n)) set('code', word);
        else set('number', n);
        continue;
      }
      if (q.level && buildings.has(word)) {
        set('building', word);
        continue;
      }
      const region = regions.find(r => word.startsWith(r));
      if (region) {
        set('region', region);
        word = word.slice(region.length);
        if (!word) continue;
      }
      if (word === '副本箱' || word === '副本宝箱' || word === '子箱') {
        q.allBoxes = true;
      } else if (word === '保险箱' || word === '副本保险箱') {
        q.safe = true;
        if (word === '副本保险箱') q.allBoxes = true;
      } else if (word === '入口' || word === '地表入口') {
        q.entry ||= '入口';
      } else if (entries.has(word)) {
        if (q.entry === '入口') q.entry = word;
        else set('entry', word);
      } else if (hints.has(word)) {
        set('hint', word);
      } else {
        q.words.push(word);
      }
    }
    const boxQuery = q.box !== undefined || q.allBoxes || q.hint;
    if (invalid || (q.chart !== undefined && (boxQuery || q.entry)) || (boxQuery && q.entry)) return null;
    q.boxQuery = !!boxQuery;
    return q;
  }

  function createSilverSearch(A) {
    const rows = A.points.map(p => indexPoint(p, A.plans?.[p.plan]));
    const names = new Set(rows.map(r => r.name));
    const entries = new Set(rows.flatMap(r => [r.entry,r.entryLabel]).filter(Boolean));
    const hints = new Set(rows.flatMap(r => r.boxes.map(b => b.hint)).filter(Boolean));
    const regions = (A.regions || []).map(compact).sort((a,b) => b.length - a.length);
    const buildings = new Set(Object.values(A.plans || {}).map(f => compact(f.building)));
    const parts = new Map();
    for (const row of rows) {
      if (!parts.has(row.p.p)) parts.set(row.p.p, []);
      parts.get(row.p.p).push(row);
    }

    const heights = new Set();
    for (const {height} of rows) {
      if (!height) continue;
      heights.add(height);
      const short = height.match(/^(.+?[一二三四]楼)/);
      if (short) heights.add(short[1]);
    }
    const vocabulary = {names, entries, hints, regions, buildings, parts, heights};
    return function search(text, { stars, region, part } = {}) {
      const q = parse(text, vocabulary);
      if (!q) return [];
      const marked = Array.isArray(stars) ? new Set(stars) : stars;
      const source = q.part === undefined ? rows : parts.get(q.part) || [];
      const matches = [];
      const preferRegular = q.number !== undefined && !q.level && !/流言|留言|地下|下水道/.test(q.clean);
      for (const row of source) {
        const { p, name, words, code, boxes, chartPic } = row;
        if (q.region && p.region !== q.region) continue;
        if (q.height && !row.height.startsWith(q.height)) continue;
        if (q.level && row.level !== q.level) continue;
        if (q.building && row.building !== q.building) continue;
        if (q.number !== undefined && p.n !== q.number) continue;
        if (q.chart !== undefined && (p.chart !== q.chart || chartPic < 0)) continue;
        if ((q.password && !code) || (q.code && code !== q.code)) continue;
        if (q.safe && !row.safe) continue;
        if (q.entry && (!row.entry || (q.entry !== '入口' && row.entry !== q.entry && row.entryLabel !== q.entry))) continue;
        if (q.boxQuery && !boxes.length) continue;

        const missing = q.words.filter(w => !words.includes(w));
        if (missing.length && (!boxes.length || q.entry || q.chart !== undefined)) continue;
        // Text relevance applies to free words. Equivalent structured queries
        // (e.g. 二楼 and F2) keep exactly the same demonstration order.
        let rank = !q.words.length ? 0 : name === q.clean ? 1000 : name.includes(q.clean) ? 500 : 0;
        if (!rank) for (const w of q.words) {
          if (name.includes(w)) rank += 20;
          if (p.region.includes(w)) rank += 8;
        }
        if (preferRegular && p.series === '常规') rank += 45;
        if (marked?.has(p.id)) rank += 2;
        if (region && p.region === region) rank++;
        if (p.p === Number(part)) rank++;
        const add = (pic, entry, match) => matches.push({ p, pic, entry, match, rank });
        if (q.boxQuery || missing.length) {
          for (const box of boxes) {
            if (q.box !== undefined && box.number !== q.box) continue;
            if (q.hint && box.hint !== q.hint) continue;
            if (q.safe && box.kind !== '保险箱') continue;
            if ((q.password && !box.code) || (q.code && box.code !== q.code)) continue;
            if (missing.every(w => box.hint.includes(w) || box.kind.includes(w))) add(box.pic, false, box.match);
          }
        } else if (q.chart !== undefined) {
          add(chartPic, false, '图' + q.chart);
        } else if (q.entry) {
          add(0, true, row.entryLabel === q.entry && q.entry !== row.entry ? p.entry.label : p.entry.name);
        } else {
          add(0, false, q.height ? '实景 · ' + p.actualHeight : '');
        }
      }
      matches.sort((a, b) => b.rank - a.rank || a.p.order - b.p.order || a.pic - b.pic);
      return matches.map(({p, pic, entry, match}) => ({p, pic, entry, match}));
    };
  }

  window.createSilverSearch = createSilverSearch;
})();
