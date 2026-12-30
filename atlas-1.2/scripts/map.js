// World coordinates are always in pixels of the original city map. Canvas geometry is in CSS pixels.
(function () {
  'use strict';

  const WIDTH = 6144, HEIGHT = 4096;
  const CITY = [1250, 95, 4750, 3600];
  const CITY_SRC = 'assets/maps/city.webp';
  const MAX_SCALE = 32;
  const SEA = '#192532';
  const GOLD = '#ffcf58', IVORY = '#fff1cb', INK = '#070f19';
  const CYAN = '#8ed4d9';
  const MAX_ROUTE_GAP = 250;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const validPoint = p => p && Number.isFinite(p.x) && Number.isFinite(p.y);
  const validBox = b => b && b.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const midpoint = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const noop = () => {};
  const colors = {
    chest: GOLD, parcel: '#82efca', mail: '#ff9bb9', puzzle: '#9aecca', fight: '#ff8b76',
    memory: '#d8a4ff', rumor: '#f5adcd', music: '#8fd5ff', instance: '#b7acff', entry: IVORY
  };
  // Each pair describes a metal silhouette and the engraving cut into it, in a 24×24 square.
  const symbols = {
    chest: [
      'M2 9L4 5Q4 4 6 4H18Q20 4 20 5L22 9V11H2ZM3 12H21V18Q21 20 19 20H5Q3 20 3 18Z',
      'M9 10V14Q9 15 10 15H14Q15 15 15 14V10ZM5 14V18H19V14M11 12H13'
    ],
    parcel: [
      'M12 1L22 6V17L12 23L2 17V6Z', 'M2 6L12 12L22 6M12 12V23M7 3.5L17 9V13'
    ],
    mail: [
      'M2 5Q2 4 4 4H20Q22 4 22 6V18Q22 20 20 20H4Q2 20 2 18Z',
      'M2 6L12 14L22 6M2 19L9 12M22 19L15 12'
    ],
    puzzle: [
      'M3 6H9C6 -1 17 -1 14 6H20V12C26 9 26 19 20 16V21H14C17 14 6 14 9 21H3V16C9 19 9 9 3 12Z'
    ],
    fight: [
      'M2 1L7 3L18 15L20 13L22 15L19 18L22 21L20 23L17 20L14 23L12 21L15 18L3 6Z' +
      'M22 1L21 6L15 12L12 9L17 3ZM9 12L12 15L9 18L12 21L10 23L7 20L4 23L2 21L5 18L2 15L4 13L6 15Z',
      'M9 8L16 16'
    ],
    memory: [
      'M1 5Q6 1 12 5Q18 1 23 5V20Q18 17 12 21Q6 17 1 20Z',
      'M12 5V21M4 8Q6 7 9 8M15 8Q18 7 20 8M4 16Q6 15 9 16M15 16Q18 15 20 16'
    ],
    rumor: [
      'M1 11Q1 3 12 3Q23 3 23 11Q23 19 12 19H10L5 23V18Q1 16 1 11Z',
      'M6 11H7M11.5 11H12.5M17 11H18'
    ],
    music: [
      'M8 5L21 2V16C21 21 13 22 13 17C13 15 15 14 18 14V8L11 10V18C11 23 2 24 2 19Q2 16 8 16Z'
    ],
    instance: [
      'M2 22V10A10 9 0 0 1 22 10V22H16V10A4 4 0 0 0 8 10V22ZM11 15L8 12H16L13 15V20H11Z',
      'M2 11H8M16 11H22M5 4L9 8M19 4L15 8M12 1V6M2 17H8M16 17H22'
    ],
    entry: ['M1 19H6V14H11V9H16V4H23V7H19V12H14V17H9V22H1ZM2 3H10V11L7 8L3 12L1 10L5 6Z'],
    done: ['M1 12L4 9L10 15L20 4L23 7L10 21Z']
  };
  for (const key of Object.keys(symbols)) symbols[key] = symbols[key].map(path => new Path2D(path));
  const pin = new Path2D('M0 23C-4 16 -15 11 -15 0A15 15 0 1 1 15 0C15 11 4 16 0 23Z');

  function circle(ctx, radius) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
  }

  function pinSprite(dpr, radius, color, icon, selected) {
    const img = document.createElement('canvas');
    const side = Math.ceil(radius * 4 * Math.max(dpr, 2));
    img.height = img.width = side;
    const c = img.getContext('2d');
    c.translate(side / 2, side / 2);
    c.scale(side / 60, side / 60);
    c.lineJoin = c.lineCap = 'round';
    if (selected) {
      const aura = c.createRadialGradient(0, 0, 14, 0, 0, 29);
      aura.addColorStop(0, '#ffcb5599');
      aura.addColorStop(1, '#ffca4400');
      c.fillStyle = aura;
      circle(c, 29);
      c.fill();
      c.strokeStyle = GOLD;
      c.lineWidth = 0.9;
      circle(c, 21.5);
      c.stroke();
      c.fillStyle = IVORY;
      for (let i = 0; i < 4; i++) {
        c.fill(new Path2D('M0 -25L1.45 -21.5L0 -18L-1.45 -21.5Z'));
        c.rotate(Math.PI / 2);
      }
    }
    const face = c.createLinearGradient(0, -15, 0, 17);
    face.addColorStop(0, icon === 'done' ? '#5d636a' : '#203141');
    face.addColorStop(0.52, icon === 'done' ? '#3d4249' : '#0b1521');
    face.addColorStop(1, INK);
    c.fillStyle = face;
    c.shadowColor = '#000c';
    c.shadowBlur = side / 11;
    c.shadowOffsetY = side / 28;
    c.strokeStyle = '#040b10';
    c.lineWidth = 4;
    c.stroke(pin);
    c.shadowColor = 'transparent';
    c.fill(pin);
    c.strokeStyle = selected ? GOLD : color;
    c.lineWidth = selected ? 1.9 : 1.55;
    c.stroke(pin);
    c.translate(-11.5, -11.5);
    c.scale(23 / 24, 23 / 24);
    const [shape, detail] = symbols[icon];
    const metal = c.createLinearGradient(0, 1, 0, 22);
    metal.addColorStop(0, '#fffbed');
    metal.addColorStop(0.35, color);
    metal.addColorStop(1, color);
    c.fillStyle = metal;
    c.fill(shape);
    if (detail) {
      c.strokeStyle = INK;
      c.lineWidth = 1.65;
      c.stroke(detail);
    }
    return img;
  }

  const caption = {
    font: '600 14px "Microsoft YaHei", "PingFang SC", sans-serif',
    height: 30, margin: 22, fill: '#07101bf5', text: IVORY
  };
  const labelStyles = {
    selected: { ...caption, border: GOLD },
    entry: { ...caption, border: IVORY },
    place: {
      font: 'bold 16px "STZhongsong", "Songti SC", "SimSun", serif',
      height: 27, margin: 30, fill: '#09131ee8', text: IVORY, border: '#d9b670a6'
    },
    minor: {
      font: '500 13px "Microsoft YaHei", sans-serif',
      height: 24, margin: 16, fill: '#081728cf', text: '#deebef', border: '#adc4cf73'
    },
    teleport: {
      font: '600 13px "Microsoft YaHei", sans-serif',
      height: 24, margin: 16, fill: '#09212def', text: '#c1f3f5', border: CYAN
    },
    step: {
      font: 'bold 13px "Segoe UI", sans-serif',
      height: 19, margin: 10, fill: '#201c16f0', text: '#ffe4a0', border: '#d9ba75df'
    }
  };
  const isDistrict = p => window.ATLAS?.regions?.includes(p.name) ?? /区$|^(公司分部|中心环塔)$/.test(p.name);
  const offsets = [{ x: 0, y: 0, radius: 0 }];
  for (let radius = 12; radius <= 84; radius += 12) {
    const count = radius < 36 ? 8 : 16;
    for (let i = 0; i < count; i++) {
      const angle = 2 * Math.PI * i / count;
      offsets.push({ x: Math.sin(angle) * radius, y: -Math.cos(angle) * radius, radius });
    }
  }

  function labelSprite(dpr, label) {
    const { w, h, title, type } = label;
    const style = labelStyles[type];
    const img = document.createElement('canvas');
    img.width = Math.ceil((w + 4) * dpr);
    img.height = Math.ceil((h + 4) * dpr);
    const c = img.getContext('2d');
    c.scale(dpr, dpr);
    c.beginPath();
    c.roundRect(2, 2, w, h, type === 'place' ? h / 2 : type === 'step' ? 4 : 6);
    c.fillStyle = style.fill;
    c.fill();
    c.strokeStyle = style.border;
    c.lineWidth = type === 'entry' || type === 'selected' ? 1.4 : 0.95;
    c.stroke();
    if (type === 'place') {
      c.fillStyle = '#ddb879';
      for (const x of [10, w - 6]) {
        c.save();
        c.translate(x, 2 + h / 2);
        c.rotate(Math.PI / 4);
        c.fillRect(-1.35, -1.35, 2.7, 2.7);
        c.restore();
      }
    }
    c.font = style.font;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = style.text;
    c.fillText(title, 2 + w / 2, 2 + h / 2 + 0.5, w - (type === 'step' ? 6 : 12));
    return img;
  }

  function teleportSprite(dpr, r, active) {
    const img = document.createElement('canvas');
    img.height = img.width = Math.ceil(4 * r * Math.max(dpr, 2));
    const c = img.getContext('2d');
    c.translate(img.width / 2, img.height / 2);
    c.scale(img.width / 56, img.height / 56);
    c.lineJoin = c.lineCap = 'round';
    if (active) {
      const halo = c.createRadialGradient(0, 0, 9, 0, 0, 23);
      halo.addColorStop(0, '#78e1edb0');
      halo.addColorStop(1, '#78e1ed00');
      c.fillStyle = halo;
      circle(c, 23);
      c.fill();
      c.strokeStyle = '#b7f4ff';
      c.lineWidth = 1.3;
      circle(c, 17.5);
      c.stroke();
    }
    const diamond = new Path2D('M0 -14L14 0L0 14L-14 0Z');
    c.strokeStyle = '#03101b';
    c.lineWidth = 4;
    c.stroke(diamond);
    c.fillStyle = '#0a2432';
    c.fill(diamond);
    c.strokeStyle = active ? '#d3fcff' : CYAN;
    c.lineWidth = 1.8;
    c.stroke(diamond);
    c.fillStyle = '#cffbff';
    c.fill(new Path2D('M0 -10L2 -3L7 -1L2 1L0 6L-2 1L-7 -1L-2 -3Z'));
    c.lineWidth = 1.5;
    c.stroke(new Path2D('M-6 3Q0 11 6 3'));
    return img;
  }

  // Both strokes are dashed, including the contrast stroke underneath. These
  // are sequence annotations on a map, not turn-by-turn paths through buildings.
  function guideLine(c, a, b, entry, faded) {
    c.save();
    c.globalAlpha = faded ? 0.55 : 1;
    c.lineCap = 'round';
    c.setLineDash(entry ? [2, 5] : [6, 6]);
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.lineWidth = entry ? 2.8 : 3.6;
    c.strokeStyle = '#081321a8';
    c.stroke();
    c.lineWidth = entry ? 1.25 : 1.85;
    c.strokeStyle = entry ? '#f2e7c7' : '#ead293';
    c.stroke();
    c.restore();
  }

  function direction(c, a, b, taken, faded) {
    for (const t of [0.55, 0.4, 0.7, 0.28]) {
      const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
      const box = { x: x - 6, y: y - 6, w: 12, h: 12 };
      if (taken.some(other => overlaps(other, box, 2))) continue;
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(b.y - a.y, b.x - a.x));
      c.globalAlpha = faded ? 0.65 : 1;
      c.beginPath();
      c.moveTo(-3, -4);
      c.lineTo(3, 0);
      c.lineTo(-3, 4);
      c.lineCap = c.lineJoin = 'round';
      c.strokeStyle = '#14181c';
      c.lineWidth = 4;
      c.stroke();
      c.strokeStyle = '#ffe4a3';
      c.lineWidth = 1.9;
      c.stroke();
      c.restore();
      taken.push(box);
      return;
    }
  }

  // Merge nearby centroids in world space. A merge moves the centroid, so reinsert it
  // until its new neighbourhood is clear. Panning never changes membership.
  function groupPoints(points, selected, gap) {
    const cells = new Map();
    const key = (x, y) => x + ',' + y;
    for (const p of points) {
      if (p === selected) continue;
      const node = { x: p.x, y: p.y, points: [p] };
      for (;;) {
        const col = Math.floor(node.x / gap), row = Math.floor(node.y / gap);
        let nearest, nearestCell, best = gap * gap;
        for (let i = col - 1; i <= col + 1; i++) {
          for (let j = row - 1; j <= row + 1; j++) {
            const cell = cells.get(key(i, j));
            if (!cell) continue;
            for (const other of cell) {
              const d = (node.x - other.x) ** 2 + (node.y - other.y) ** 2;
              if (d < best) {
                best = d;
                nearest = other;
                nearestCell = cell;
              }
            }
          }
        }
        if (!nearest) {
          const index = key(col, row);
          if (!cells.has(index)) cells.set(index, new Set());
          cells.get(index).add(node);
          break;
        }
        nearestCell.delete(nearest);
        const weight = nearest.points.length / (node.points.length + nearest.points.length);
        node.x += (nearest.x - node.x) * weight;
        node.y += (nearest.y - node.y) * weight;
        node.points.push(...nearest.points);
      }
    }
    const result = [];
    for (const cell of cells.values()) result.push(...cell);
    return result;
  }

  function badgeSprite(dpr, r, color, done, count) {
    const img = document.createElement('canvas');
    const side = Math.ceil((2 * r + 16) * dpr);
    img.height = img.width = side;
    const c = img.getContext('2d');
    c.translate(side / 2, side / 2);
    c.scale(dpr, dpr);
    circle(c, r + 1.5);
    c.fillStyle = done ? '#303941' : '#091421';
    c.shadowColor = '#020811cb';
    c.shadowOffsetY = 2 * dpr;
    c.shadowBlur = 5 * dpr;
    c.fill();
    c.shadowColor = 'transparent';
    circle(c, r - 0.9);
    c.lineWidth = 1.65;
    c.strokeStyle = color;
    c.stroke();
    circle(c, r - 3.6);
    c.lineWidth = 0.7;
    c.globalAlpha = 0.45;
    c.stroke();
    c.globalAlpha = 1;
    c.fillStyle = color;
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(sign * (r - 1.1), 0);
      c.rotate(Math.PI / 4);
      c.fillRect(-1.6, -1.6, 3.2, 3.2);
      c.restore();
    }
    c.fillStyle = done ? '#d2d7da' : IVORY;
    c.font = 'bold 14px "Segoe UI", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(count, 0, 0.5, 2 * r - 8);
    return img;
  }

  const overlaps = (a, b, pad = 3) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad &&
    a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
  const badgeRadius = n => n < 10 ? 13 : n < 100 ? 15 : n < 1000 ? 18 : 21;

  // Keep the full canvas for the background. All camera operations and labels use
  // the unobscured rectangle in that same canvas's CSS-pixel coordinate system.
  function viewport(width, height, { left = 0, right = 0, top = 0, bottom = 0 }) {
    const edge = n => Number.isFinite(n) && n > 0 ? n : 0;
    const l = edge(left), r = edge(right), t = edge(top), b = edge(bottom);
    // A transient overlap during layout must not produce a negative scale.
    const kx = Math.min(1, (width - 1) / Math.max(1, l + r));
    const ky = Math.min(1, (height - 1) / Math.max(1, t + b));
    const x = l * kx, y = t * ky;
    const w = Math.max(1, width - x - r * kx), h = Math.max(1, height - y - b * ky);
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, inset: w < width || h < height };
  }

  const inside = (box, area, pad = 0) => box.x >= area.x + pad && box.y >= area.y + pad &&
    box.x + box.w <= area.x + area.w - pad && box.y + box.h <= area.y + area.h - pad;
  const inView = (p, area) => p.x >= area.x && p.x <= area.x + area.w &&
    p.y >= area.y && p.y <= area.y + area.h;

  function bounds(item, x, y) {
    const half = item.selected ? 33 : item.r + (item.active ? 6 : 2);
    const tail = item.group || item.teleport ? half : item.r * 23 / 15 + 2;
    return { x: x - half, y: y - half, w: 2 * half, h: half + tail };
  }

  // Only exceptional collisions (a selection, an entrance or a caption) need displacement.
  function placeAround(item, taken, area, steps = 13) {
    for (let step = 0; step <= steps; step++) {
      const n = Math.max(1, step * 6);
      for (let i = 0; i < n; i++) {
        const angle = 2 * Math.PI * i / n;
        const x = item.x + step * 10 * Math.cos(angle);
        const y = item.y + step * 10 * Math.sin(angle);
        const box = bounds(item, x, y);
        if (!inside(box, area, 1)) continue;
        if (!taken.some(b => overlaps(b, box))) {
          item.x = x;
          item.y = y;
          item.box = box;
          return true;
        }
      }
    }
    return false;
  }

  // An extremely dense patch can leave no free slot next to a label. Fold into
  // the closest visible badge without mutating the cached world-space clusters.
  function mergeNearby(item, markers, taken, area) {
    const nearby = markers.filter(other => inside(other.box, area));
    nearby.sort((a, b) => distance(a, item) - distance(b, item));
    for (const other of nearby) {
      const r = badgeRadius(other.points.length + item.points.length);
      const box = bounds({ group: true, r }, other.x, other.y);
      if (taken.some(b => b !== other.box && overlaps(b, box, 1))) continue;
      taken[taken.indexOf(other.box)] = box;
      other.box = box;
      other.r = r;
      other.group = true;
      other.points = other.points.concat(item.points);
      return true;
    }
    return false;
  }

  function pinStem(c, item) {
    if (item.group) return;
    const y = item.y + item.r * 23 / 15;
    const tip = item.tip;
    if (Math.hypot(item.x - tip.x, y - tip.y) < 2) return;
    // A pin's own short stem always ends at its true coordinate, never at another marker.
    c.beginPath();
    c.moveTo(item.x, y);
    c.lineTo(tip.x, tip.y);
    c.lineWidth = 3;
    c.strokeStyle = '#07101dbd';
    c.stroke();
    c.lineWidth = 1.2;
    c.strokeStyle = IVORY;
    c.stroke();
    c.beginPath();
    c.arc(tip.x, tip.y, 2.8, 0, Math.PI * 2);
    c.fillStyle = INK;
    c.fill();
    c.stroke();
  }

  function fadeMargins(c, x, y, scale, w, h) {
    // Let the water fade into the canvas when a wide or tall viewport extends beyond the bitmap.
    const right = x + WIDTH * scale, bottom = y + HEIGHT * scale;
    const fade = Math.min(88, 245 * scale);
    const strip = (x1, y1, x2, y2) => {
      const gradient = c.createLinearGradient(x1, y1, x2, y2);
      gradient.addColorStop(0, SEA);
      gradient.addColorStop(1, SEA + '00');
      c.fillStyle = gradient;
      c.fillRect(Math.floor(Math.min(x1, x2)), Math.floor(Math.min(y1, y2)),
        x1 === x2 ? w : Math.ceil(Math.abs(x1 - x2)) + 2, y1 === y2 ? h : Math.ceil(Math.abs(y1 - y2)) + 2);
    };
    if (x + fade > 0) strip(x, 0, x + fade, 0);
    if (right - fade < w) strip(right, 0, right - fade, 0);
    if (y + fade > 0) strip(0, y, 0, y + fade * 0.6);
    if (bottom - fade < h) strip(0, bottom, 0, bottom - fade);
  }

  class SilverMap {
    constructor(container, { onSelect = noop, onZoom = noop, onGroup = noop, onAssetError = noop, onTeleport = noop } = {}) {
      this.container = container;
      this.onSelect = onSelect;
      this.onZoom = onZoom;
      this.onGroup = onGroup;
      this.onTeleport = typeof onTeleport === 'function' ? onTeleport : noop;
      this.onAssetError = typeof onAssetError === 'function' ? onAssetError : noop;
      this.view = { x: CITY[0] + CITY[2] / 2, y: CITY[1] + CITY[3] / 2, scale: 1 };
      this.home = true;
      this.w = this.h = 0;
      this.insets = {};
      this.area = viewport(1, 1, {});
      this.minScale = 0.01;
      this.homeScale = 1;
      this.pointers = new Map();
      this.sprites = new Map();
      this.hits = [];
      this.events = new AbortController();
      this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.canvas = document.createElement('canvas');
      this.canvas.tabIndex = 0;
      this.canvas.setAttribute('role', 'application');
      this.canvas.setAttribute('aria-label', '城市地图，方向键移动，加减键缩放，Home 键复位');
      this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;' +
        'touch-action:none;user-select:none;cursor:grab;outline-offset:-3px;outline-color:#edc372';
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      container.appendChild(this.canvas);
      this._frame = this._frame.bind(this);
      this._resize = this._resize.bind(this);
      this.base = this._image(CITY_SRC);
      this.setData({});
      this._bind();
      this.observer = new ResizeObserver(this._resize);
      this.observer.observe(container);
      this._resize();
    }

    setData({ points = [], landmarks = [], floor = null, selected = null, entry = null,
      route = [], teleports = [], activeTeleport = null, entryLink = false }) {
      if (this.destroyed) return;
      this.points = points.filter(validPoint);
      this.selected = this.points.find(p => p.id === selected);
      this.districts = [];
      this.landmarks = [];
      for (const p of landmarks) {
        if (validPoint(p) && p.name) (isDistrict(p) ? this.districts : this.landmarks).push(p);
      }
      this.entry = validPoint(entry) ? entry : null;
      this.floor = floor && floor.src && validBox(floor.box) ? floor : null;
      this.entryLink = !!(entryLink && !this.floor && this.entry && this.selected);
      this.teleports = (teleports || []).filter(validPoint);
      this.activeTeleport = activeTeleport;
      this.routeById = new Map();
      this.routeNext = new Map();
      this.links = [];
      // Input is already in demonstration order. Never bridge a hole by
      // removing an unavailable row, or infer sequence from the printed number.
      for (let i = 0; i < (route?.length || 0); i++) {
        const p = route[i], prev = route[i - 1];
        if (!validPoint(p) || p.id == null) continue;
        this.routeById.set(p.id, p);
        if (!validPoint(prev) || prev.id == null || p.id === prev.id ||
          !Number.isInteger(prev.order) || p.order !== prev.order + 1) continue;
        const plan = String(p.plan ?? '');
        if (plan !== String(prev.plan ?? '') || !!plan !== !!this.floor) continue;
        const src = window.ATLAS?.plans?.[plan]?.src;
        if (plan && src && src !== this.floor.src) continue;
        if (distance(p, prev) > MAX_ROUTE_GAP) continue;
        this.links.push([prev, p]);
        this.routeNext.set(prev.id, p.id);
      }
      const source = this.floor && this.floor.src;
      if (source !== this.floorSrc) {
        if (this.overlay) this.overlay.onload = this.overlay.onerror = null;
        this.floorSrc = source;
        this.overlay = source ? this._image(source) : null;
      }
      this.clusters = null;
      this.hits = this.teleportHits = [];
      this.canvas.removeAttribute('title');
      if (!this.pointers.size) this.canvas.style.cursor = 'grab';
      this._drawSoon();
    }

    // Full replacement, in CSS pixels from the container edges. {} clears all four.
    setInsets(insets = {}) {
      if (this.destroyed) return;
      this.insets = { ...insets };
      this._resize();
    }

    // The failed base stays attached while indoors. Returning to the surface
    // can restore the warning synchronously without another request or event.
    getAssetError() {
      const active = this.overlay || this.base;
      if (!active || !active.complete || active.naturalWidth) return '';
      return this.floorSrc || CITY_SRC;
    }

    retryAssets() {
      const src = this.getAssetError();
      if (!src) return;
      if (this.overlay) this.overlay = this._image(src);
      else this.base = this._image(src);
      this._drawSoon();
    }

    // scale is absolute. onZoom instead reports a multiple of the initial city view.
    focus(x, y, scale = 3) {
      if (validPoint({ x, y }) && Number.isFinite(scale) && scale > 0) {
        this._move({ x, y, scale });
      }
    }

    fit(box, padding = 48) {
      if (this.destroyed || !validBox(box)) return;
      this._move(this._fitView(box, padding));
      this.fitted = { box: [...box], padding };
    }

    _fitView(box, padding) {
      const [x, y, w, h] = box;
      const area = this.area;
      const pad = clamp(Number.isFinite(padding) ? padding : 48, 0, Math.min(area.w, area.h) * 0.4);
      const scale = Math.min((area.w - pad * 2) / w, (area.h - pad * 2) / h);
      return { x: x + w / 2, y: y + h / 2, scale };
    }

    reset() {
      this._move(this._homeView(), 320, true);
    }

    zoomBy(factor) {
      this._zoom(factor, this.area.cx, this.area.cy, 220);
    }

    getView(destination = false) {
      // A filter can hide a selection while a pan or zoom is still running.
      return { ...(destination && this.motion ? this.motion.to : this.view) };
    }

    destroy() {
      if (this.destroyed) return;
      this.destroyed = true;
      this.events.abort();
      this.observer.disconnect();
      this._stop();
      cancelAnimationFrame(this.raf);
      for (const img of [this.base, this.overlay]) {
        if (img) img.onload = img.onerror = null;
      }
      this.pointers.clear();
      this.sprites.clear();
      this.canvas.remove();
      this.canvas.width = this.canvas.height = 0;
      this.base = this.overlay = this.clusters = null;
      this.points = this.districts = this.landmarks = this.links = this.teleports = this.hits = this.teleportHits = [];
      this.routeById.clear();
      this.routeNext.clear();
      this.onSelect = this.onZoom = this.onGroup = this.onAssetError = this.onTeleport = noop;
    }

    _image(src) {
      // Do not fetch, set crossOrigin, or read pixels. Local file URLs can have opaque origins.
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => this._drawSoon();
      image.onerror = () => {
        if (this.destroyed || (image !== this.base && image !== this.overlay)) return;
        image.onload = image.onerror = null;
        if (image === (this.overlay || this.base)) this.hits = this.teleportHits = [];
        this._drawSoon();
        this.onAssetError(src);
      };
      image.src = src;
      return image;
    }

    _homeView() {
      return { x: CITY[0] + CITY[2] / 2, y: CITY[1] + CITY[3] / 2, scale: this.homeScale };
    }

    _resize() {
      const w = this.container.clientWidth, h = this.container.clientHeight;
      const dpr = window.devicePixelRatio || 1;
      if (!w || !h || this.destroyed) return;
      const prev = this.area;
      const area = viewport(w, h, this.insets);
      const firstSize = !this.w;
      const pixelsChanged = w !== this.w || h !== this.h || dpr !== this.dpr;
      if (!pixelsChanged && prev.x === area.x && prev.y === area.y && prev.w === area.w && prev.h === area.h) return;
      this.area = area;
      if (pixelsChanged) {
        this.w = w;
        this.h = h;
        if (this.dpr !== dpr) {
          this.dpr = dpr;
          this.sprites.clear();
          this._watchDpr();
        }
        this.canvas.width = Math.round(w * dpr);
        this.canvas.height = Math.round(h * dpr);
        this.ctx.setTransform(this.canvas.width / w, 0, 0, this.canvas.height / h, 0, 0);
      }
      const pad = Math.min(20, area.w * 0.027, area.h * 0.027);
      const margin = Math.min(48, area.w * 0.15, area.h * 0.15);
      this.minScale = Math.min((area.w - 2 * margin) / WIDTH, (area.h - 2 * margin) / HEIGHT);
      const crop = area.w < 600 && area.w < area.h ? 0.93 : 1;
      this.homeScale = Math.min((area.w - 2 * pad) / (CITY[2] * crop), (area.h - 2 * pad) / CITY[3]);
      // Reframe an untouched overview or explicit fit. Manual navigation keeps
      // the world center and absolute scale, subject only to the new bounds.
      if (this.home) {
        this.view = this._homeView();
        this._stop();
      } else {
        const fit = this.fitted && (firstSize || area.inset || prev.inset) &&
          this._fitView(this.fitted.box, this.fitted.padding);
        this.view = this._limit(!this.motion && fit ? fit : this.view);
        if (this.motion) this.motion.to = this._limit(fit || this.motion.to);
      }
      this.hits = this.teleportHits = [];
      if (this.pointers.size) {
        this.tap = null;
        this._beginGesture();
      }
      this._drawSoon();
    }

    _watchDpr() {
      const query = window.matchMedia('(resolution: ' + this.dpr + 'dppx)');
      query.addEventListener('change', this._resize, { once: true, signal: this.events.signal });
    }

    _limit({ x, y, scale }) {
      scale = clamp(scale, this.minScale, MAX_SCALE);
      const limit = (pos, size, total) => {
        const edge = Math.min(total * 0.4, size * 0.39 / scale);
        return clamp(pos, edge, total - edge);
      };
      return { x: limit(x, this.area.w, WIDTH), y: limit(y, this.area.h, HEIGHT), scale };
    }

    _stop(interrupted = false) {
      if (interrupted && this.motion) {
        this.fitted = null;
        this.home = false;
      }
      this.motion = null;
    }

    _move(view, duration = 310, home = false) {
      if (this.destroyed) return;
      this.home = home;
      this.fitted = null;
      const to = this._limit(view);
      this._stop();
      if (this.reduceMotion.matches || !duration || !this.w) {
        this.view = to;
      } else {
        this.motion = { from: this.view, to, start: performance.now(), duration };
      }
      this._drawSoon();
    }

    _zoom(factor, x, y, ms) {
      if (!Number.isFinite(factor) || factor <= 0) return;
      const v = this.view;
      const scale = clamp((this.motion ? this.motion.to.scale : v.scale) * factor, this.minScale, MAX_SCALE);
      const shift = 1 / v.scale - 1 / scale;
      this._move({ x: v.x + (x - this.area.cx) * shift, y: v.y + (y - this.area.cy) * shift, scale }, ms);
    }

    _drawSoon() {
      if (!this.raf && !this.destroyed) this.raf = requestAnimationFrame(this._frame);
    }

    _frame(now) {
      this.raf = null;
      if (!this.w || !this.h || this.destroyed) return;
      if (this.motion) {
        const { from, to, start, duration } = this.motion;
        const t = clamp((now - start) / duration, 0, 1);
        const ease = 1 - (1 - t) ** 3;
        // Interpolating centers in reciprocal scale keeps a cursor anchor fixed on every frame.
        const scale = from.scale * (to.scale / from.scale) ** ease;
        const u = Math.abs(to.scale - from.scale) < 1e-8 ? ease :
          (1 - from.scale / scale) / (1 - from.scale / to.scale);
        this.view = { x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u, scale };
        if (t < 1) this._drawSoon();
        else {
          this.view = to;
          this._stop();
        }
      }
      this._paint();
      const factor = this.view.scale / this.homeScale;
      if (this.lastZoom !== factor) {
        this.lastZoom = factor;
        this.onZoom(factor);
      }
    }

    _project(p) {
      const v = this.view;
      return { x: (p.x - v.x) * v.scale + this.area.cx, y: (p.y - v.y) * v.scale + this.area.cy };
    }

    _paint() {
      const ctx = this.ctx;
      const scale = this.view.scale;
      const { x, y } = this._project({ x: 0, y: 0 });
      ctx.fillStyle = SEA;
      ctx.fillRect(0, 0, this.w, this.h);
      ctx.imageSmoothingQuality = this.motion || this.pointers.size ? 'medium' : 'high';
      if (this.base.complete && this.base.naturalWidth) {
        ctx.drawImage(this.base, x, y, WIDTH * scale, HEIGHT * scale);
        fadeMargins(ctx, x, y, scale, this.w, this.h);
      }
      const dim = this.floor ? 0.68 : 0.06 + 0.24 * clamp(1 - scale / 0.85, 0, 1);
      ctx.fillStyle = 'rgba(5,15,28,' + dim + ')';
      ctx.fillRect(0, 0, this.w, this.h);
      if (scale < 0.6) {
        const radius = Math.hypot(this.w, this.h) / 2;
        const vignette = ctx.createRadialGradient(this.w / 2, this.h / 2, radius * 0.48,
          this.w / 2, this.h / 2, radius);
        vignette.addColorStop(0, '#03122500');
        vignette.addColorStop(1, 'rgba(3,14,26,' + 0.48 * (1 - scale / 0.6) + ')');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, this.w, this.h);
      }
      // Do not display or activate underground points on the surface while a floor
      // is loading or has failed. A loaded floor is usable even if the city fails.
      const active = this.overlay || this.base;
      if (!active.complete || !active.naturalWidth || this.area.w < 36 || this.area.h < 42) {
        this.hits = this.teleportHits = [];
        if (active.complete && !active.naturalWidth && this.onAssetError === noop && this.area.w >= 140) {
          const text = this.overlay ? '楼层图加载失败' : '城市底图加载失败';
          this._drawLabel(this._label(text, this.area.cx, this.area.cy, 'entry'));
        }
        return;
      }
      if (this.overlay) {
        const [left, top, width, height] = this.floor.box;
        const surface = window.silverFloorSurface?.(this.overlay) || this.overlay;
        ctx.drawImage(surface, x + left * scale, y + top * scale, width * scale, height * scale);
      }
      this._markers();
    }

    _bind() {
      const { signal } = this.events;
      const listen = (type, fn) => this.canvas.addEventListener(type, fn, { signal });
      window.addEventListener('resize', this._resize, { signal });
      // pointerup already activates the marker. A compatibility click synthesized after
      // touchend could otherwise land on a menu that onGroup just put under the finger.
      this.canvas.addEventListener('touchend', e => {
        if (e.cancelable) e.preventDefault();
      }, { signal, passive: false });
      this.canvas.addEventListener('wheel', e => {
        e.preventDefault();
        if (this.pointers.size || !e.deltaY) return;
        const p = this._local(e);
        const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? this.area.h : 1;
        const delta = e.deltaY * unit * (e.ctrlKey ? 0.009 : 0.0025);
        this._zoom(Math.exp(-clamp(delta, -1.35, 1.35)), p.x, p.y, 155);
      }, { signal, passive: false });
      listen('dblclick', e => {
        e.preventDefault();
        const p = this._local(e);
        if (!this._hit(p) && !e.sourceCapabilities?.firesTouchEvents) this._zoom(e.shiftKey ? 0.5 : 2, p.x, p.y, 235);
      });
      listen('pointerdown', e => {
        if (e.button !== 0) return;
        this._stop(true);
        const p = this._local(e);
        this.pointers.set(e.pointerId, p);
        if (e.isTrusted) this.canvas.setPointerCapture(e.pointerId);
        this.canvas.focus({ preventScroll: true });
        this.canvas.style.cursor = 'grabbing';
        this.canvas.removeAttribute('title');
        this.tap = this.pointers.size === 1 ? p : null;
        if (!this.tap) this.lastTap = null;
        this._beginGesture();
      });
      listen('pointermove', e => {
        const p = this._local(e);
        if (!this.pointers.has(e.pointerId)) {
          if (!this.pointers.size && e.pointerType !== 'touch') this._hover(p);
          return;
        }
        this.pointers.set(e.pointerId, p);
        if (this.tap && distance(p, this.tap) < (e.pointerType === 'touch' ? 7 : 4)) return;
        this.tap = this.lastTap = null;
        const { start, center, span } = this.gesture;
        const [a, b] = this.pointers.values();
        const now = b ? midpoint(a, b) : a;
        const scale = b ? clamp(start.scale * distance(a, b) / span, this.minScale, MAX_SCALE) : start.scale;
        this.home = false;
        this.fitted = null;
        this._stop();
        this.view = this._limit({
          x: start.x + (center.x - this.area.cx) / start.scale - (now.x - this.area.cx) / scale,
          y: start.y + (center.y - this.area.cy) / start.scale - (now.y - this.area.cy) / scale,
          scale
        });
        this._drawSoon();
      });
      const release = e => {
        if (!this.pointers.delete(e.pointerId)) return;
        const tap = this.tap;
        this.tap = null;
        if (this.pointers.size) {
          this._beginGesture();
          return;
        }
        this.gesture = null;
        this.canvas.style.cursor = 'grab';
        this._drawSoon();
        if (e.type !== 'pointerup' || !tap) return;
        const p = this._local(e);
        if (distance(tap, p) > 7) return;
        const hit = this._hit(p);
        if (hit) {
          this.lastTap = null;
          this._activate(hit);
        } else if (e.pointerType === 'touch') {
          const time = performance.now();
          if (this.lastTap && time - this.lastTap.time < 310 && distance(this.lastTap, p) < 25) {
            this.lastTap = null;
            this._zoom(2, p.x, p.y, 235);
          } else this.lastTap = { ...p, time };
        }
      };
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(type, release);
      listen('keydown', e => {
        if (e.altKey || e.ctrlKey || e.metaKey || this.pointers.size) return;
        const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        if (['=', '+', 'Add'].includes(e.key)) this.zoomBy(1.5);
        else if (['-', '_', 'Subtract'].includes(e.key)) this.zoomBy(1 / 1.5);
        else if (e.key === '0' || e.key === 'Home') this.reset();
        else if (e.key === 'Escape') this._stop(true);
        else if (Object.hasOwn(move, e.key)) {
          const [dx, dy] = move[e.key];
          const { x, y, scale } = this.motion ? this.motion.to : this.view;
          this._move({ x: x + dx * 100 / scale, y: y + dy * 100 / scale, scale }, 160);
        } else return;
        e.preventDefault();
      });
    }

    _local(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * this.w / rect.width,
        y: (e.clientY - rect.top) * this.h / rect.height
      };
    }

    _beginGesture() {
      const [a, b] = this.pointers.values();
      this.gesture = {
        start: this.view, center: b ? midpoint(a, b) : a,
        span: b ? Math.max(1, distance(a, b)) : 1
      };
    }

    _hit(p) {
      for (let i = this.hits.length - 1; i >= 0; i--) {
        const item = this.hits[i];
        const dx = Math.abs(p.x - item.x), dy = p.y - item.y;
        if (dx * dx + dy * dy < (item.r + 6) ** 2) return item;
        if (!item.group && dx < item.r * 0.75 && dy > 0 && dy < item.r * 1.55 + 5) return item;
        const l = item.label;
        if (l && p.x >= l.x && p.x <= l.x + l.w && p.y >= l.y && p.y <= l.y + l.h) return item;
      }
      // Transport symbols never steal a point, cluster, entrance or caption hit.
      for (const item of this.teleportHits) {
        if (distance(item, p) <= item.r + 6) return item;
        const l = item.label;
        if (l && p.x >= l.x && p.x <= l.x + l.w && p.y >= l.y && p.y <= l.y + l.h) return item;
      }
    }

    _hover(p) {
      const hit = this._hit(p);
      this.canvas.style.cursor = hit && (hit.teleport || hit.points.length) ? 'pointer' : 'grab';
      const title = !hit ? '' : hit.group ? hit.points.length + ' 个点位' :
        (hit.teleport || hit.points[0] || this.entry).name || '';
      if (title !== this.canvas.title) this.canvas.title = title;
    }

    _activate(item) {
      if (item.teleport) {
        this.onTeleport(item.teleport.id);
        return;
      }
      const { points } = item;
      if (!points.length) return;
      if (points.length === 1) {
        this.onSelect(points[0].id);
        return;
      }
      const xs = points.map(p => p.x), ys = points.map(p => p.y);
      const left = Math.min(...xs), top = Math.min(...ys);
      const w = Math.max(...xs) - left, h = Math.max(...ys) - top;
      const current = this.view.scale;
      if (current >= MAX_SCALE || Math.hypot(w, h) * MAX_SCALE < 45 + 12 / MAX_SCALE) {
        const members = new Set(points);
        this.onGroup(this.points.filter(p => members.has(p)).map(p => p.id));
        return;
      }
      const fit = Math.min((this.area.w - 100) / (w || 1), (this.area.h - 110) / (h || 1));
      const scale = Math.max(current * 1.75, Math.min(current * 4, fit));
      this.focus(left + w / 2, top + h / 2, scale);
    }

    _drawMarker({ points, x, y, r, group, selected, label }) {
      const p = points[0] || { icon: 'entry' };
      const done = group ? points.every(point => point.done) : p.done;
      const icon = done ? 'done' : Object.hasOwn(symbols, p.icon) ? p.icon : 'chest';
      const mixed = group && !points.every(point => point.icon === p.icon);
      const color = done ? '#c2c7cb' : mixed ? '#e9bc6c' : p.color || colors[icon];
      const key = [group ? 'badge-' + points.length : icon, color, r, selected, !!done].join('/');
      if (!this.sprites.has(key)) {
        const sprite = group ? badgeSprite(this.dpr, r, color, done, points.length) :
          pinSprite(this.dpr, r, color, icon, selected);
        this._cacheSprite(key, sprite);
      }
      const half = group ? r + 8 : 2 * r;
      const left = Math.round((x - half) * this.dpr) / this.dpr;
      const top = Math.round((y - half) * this.dpr) / this.dpr;
      this.ctx.drawImage(this.sprites.get(key), left, top, 2 * half, 2 * half);
      if (label) this._drawLabel(label);
    }

    _cacheSprite(key, sprite) {
      if (this.sprites.size >= 256) this.sprites.delete(this.sprites.keys().next().value);
      this.sprites.set(key, sprite);
    }

    _drawLabel(label) {
      const { x, y, w, h, title, type } = label;
      const key = [type, w, title].join('/');
      if (!this.sprites.has(key)) this._cacheSprite(key, labelSprite(this.dpr, label));
      const left = Math.round((x - 2) * this.dpr) / this.dpr;
      const top = Math.round((y - 2) * this.dpr) / this.dpr;
      this.ctx.drawImage(this.sprites.get(key), left, top, w + 4, h + 4);
    }

    _label(title, x, y, type) {
      const { font, height: h, margin } = labelStyles[type];
      this.ctx.font = font;
      const area = this.area;
      const max = Math.min(290, area.w - 34);
      if (this.ctx.measureText(title).width > max) {
        let short = '';
        for (const char of title) {
          if (this.ctx.measureText(short + char + '…').width > max) break;
          short += char;
        }
        title = short + '…';
      }
      const w = Math.min(area.w - 8, Math.max(19, Math.ceil(this.ctx.measureText(title).width) + margin));
      return { x: clamp(x - w / 2, area.x + 4, area.x + area.w - w - 4), y: y - h / 2, w, h, type, title };
    }

    _caption(item, taken) {
      const { x, y, box, selected, points } = item;
      const title = selected ? points[0].name : this.entry.name || '入口';
      if (!title) return;
      const label = this._label(title, x, box.y - 22, selected ? 'selected' : 'entry');
      const sides = [[box.x + box.w + 7, y - 15], [box.x - label.w - 7, y - 15]];
      const vertical = [[label.x, label.y], [label.x, box.y + box.h + 7]];
      for (const [left, top] of selected ? vertical.concat(sides) : sides.concat(vertical)) {
        label.x = left;
        label.y = top;
        if (inside(label, this.area, 2) && !taken.some(b => overlaps(b, label))) return label;
      }
    }

    _guides(taken) {
      if (this.entryLink) {
        const a = this._project(this.entry), b = this._project(this.selected);
        if (inView(a, this.area) && inView(b, this.area) && distance(a, b) > 12) {
          guideLine(this.ctx, a, b, true, false);
        }
        return;
      }
      if (!this.links.length) return;
      // Follow each point's original ground coordinate, never the moving center
      // of a cluster. A collapsed segment inside one badge has no direction.
      const visible = new Map();
      for (const h of this.hits) for (const p of h.points) visible.set(p.id, h);
      const max = Math.min(440, Math.hypot(this.area.w, this.area.h) * 0.62);
      for (const [from, to] of this.links) {
        const start = visible.get(from.id), end = visible.get(to.id);
        if (!start || !end || start === end) continue;
        const a = this._project(from), b = this._project(to);
        if (!inView(a, this.area) || !inView(b, this.area)) continue;
        const length = distance(a, b);
        if (length < 28 || length > max) continue;
        const faded = start.group || end.group || (from.done && to.done);
        guideLine(this.ctx, a, b, false, faded);
        if (length >= 45) direction(this.ctx, a, b, taken, faded);
      }
    }

    _sideLabel(item, title, type, taken) {
      const { x, y, box } = item;
      const label = this._label(title, x, y, type);
      const { w, h } = label;
      const cy = y - h / 2 + (type === 'step' ? 5 : 0);
      const sides = [[box.x + box.w + 4, cy], [box.x - w - 4, cy],
        [x - w / 2, box.y + box.h + 4], [x - w / 2, box.y - h - 4]];
      if (item.active) {
        // Slide a selected name along its diamond before giving up on the
        // caption. Adjacent pins are never pushed away to make room.
        for (const shift of [0.25, -0.25, 0.45, -0.45]) {
          const left = x + w * (shift - 0.5);
          sides.push([left, box.y - h - 4], [left, box.y + box.h + 4],
            [box.x - w - 4, cy + shift * box.h], [box.x + box.w + 4, cy + shift * box.h]);
        }
      }
      for (const [left, top] of sides) {
        label.x = left;
        label.y = top;
        if (inside(label, this.area, 2) && !taken.some(b => overlaps(b, label))) {
          taken.push(label);
          return label;
        }
      }
    }

    _steps(taken) {
      if (!this.routeById.size) return;
      for (const item of this.hits) {
        if (!item.points.length) continue;
        const members = item.points.map(p => this.routeById.get(p.id));
        if (members.some(p => !p || !Number.isInteger(p.n) || p.n < 1)) continue;
        // A count stays inside the badge. A separate range is only accurate
        // when every member follows both the video order and the printed numbers.
        members.sort((a, b) => a.order - b.order);
        if (members.some((p, i) => i && (this.routeNext.get(members[i - 1].id) !== p.id ||
          p.n !== members[i - 1].n + 1))) continue;
        const text = item.group ? members[0].n + '–' + members[members.length - 1].n : String(members[0].n);
        item.step = this._sideLabel(item, text, 'step', taken);
      }
    }

    _teleports(taken, active) {
      const scale = this.view.scale;
      const start = this.teleportHits.length;
      for (const teleport of this.teleports) {
        if (teleport.id == null) continue;
        const selected = this.activeTeleport != null && String(teleport.id) === String(this.activeTeleport);
        if (selected !== active) continue;
        const tip = this._project(teleport);
        if (!inView(tip, this.area)) continue;
        const r = active ? 17 : scale < 0.45 ? 11 : 13;
        const item = { teleport, active, tip, x: tip.x, y: tip.y, r };
        const steps = active ? 10 : scale >= 0.6 ? 3 : this.area.w >= 640 ? 2 : 0;
        if (!placeAround(item, taken, this.area, steps)) continue;
        taken.push(item.box);
        this.teleportHits.push(item);
      }
      // Allocate the symbols before their names, so a long caption cannot
      // displace the next teleport. Unlabelled diamonds still have tooltips.
      if (!active && scale < 0.7) return;
      for (let i = start; i < this.teleportHits.length; i++) {
        const item = this.teleportHits[i];
        if (item.teleport.name) item.label = this._sideLabel(item, item.teleport.name, 'teleport', taken);
      }
    }

    _drawTeleport({ x, y, r, tip, active, label }) {
      const key = 'teleport/' + r + '/' + active;
      if (!this.sprites.has(key)) this._cacheSprite(key, teleportSprite(this.dpr, r, active));
      const c = this.ctx;
      if (Math.hypot(tip.x - x, tip.y - y) > r) {
        c.save();
        c.strokeStyle = CYAN;
        c.lineWidth = 1.3;
        c.setLineDash([2, 4]);
        c.beginPath();
        c.moveTo(tip.x, tip.y);
        c.lineTo(x, y);
        c.stroke();
        c.restore();
      }
      c.drawImage(this.sprites.get(key), x - r * 2, y - r * 2, r * 4, r * 4);
      if (label) this._drawLabel(label);
    }

    _districtLabels(taken) {
      if (!this.districts.length) return [];
      const area = this.area, scale = this.view.scale;
      // On tall screens the city only occupies a strip of the canvas. Estimate
      // capacity from the projected city, excluding the sea and control panels.
      const footprint = Math.min(area.w, CITY[2] * scale) * Math.min(area.h, CITY[3] * scale);
      const limit = clamp(Math.floor(footprint / 18000), 2, 12);
      const radius = clamp(470 * scale, 30, 84);
      const candidates = [];
      for (const p of this.districts) {
        const { x, y } = this._project(p);
        if (!inView({ x, y }, area)) continue;
        const label = this._label(p.name, x, y, 'place');
        const options = [];
        for (const offset of offsets) {
          if (offset.radius > radius) break;
          const box = { ...label, x: x + offset.x - label.w / 2, y: label.y + offset.y };
          if (inside(box, area, 5) && !taken.some(b => overlaps(b, box, 5))) options.push(box);
        }
        if (options.length) candidates.push({ x, y, options });
      }
      // Give constrained districts first choice. If there is not room for
      // everyone, pick across the city instead of favouring input order.
      candidates.sort((a, b) => a.options.length - b.options.length);
      const spread = candidates.length > limit;
      const labels = [];
      while (candidates.length && labels.length < limit) {
        const candidate = candidates.shift();
        const label = candidate.options.find(l => !labels.some(other => overlaps(l, other, 11)));
        if (!label) continue;
        labels.push(label);
        taken.push(label);
        if (spread) {
          for (const next of candidates) next.free = Math.min(next.free ?? Infinity, distance(candidate, next));
          candidates.sort((a, b) => b.free - a.free);
        }
      }
      return labels;
    }

    _landmarks(taken, labels) {
      const area = this.area;
      const limit = clamp(Math.floor(area.w * area.h / 130000), 2, 8);
      let count = 0;
      for (const p of this.landmarks) {
        const { x, y } = this._project(p);
        if (!p.name || x < area.x + 14 || x > area.x + area.w - 14 ||
          y < area.y + 14 || y > area.y + area.h - 14) continue;
        const label = this._label(p.name, x, y, 'minor');
        for (const offset of [0, -20, 20, -35, 35]) {
          label.y = y - label.h / 2 + offset;
          if (!inside(label, area, 3) || taken.some(b => overlaps(b, label, b.type === 'place' || b.type === 'minor' ? 20 : 5))) continue;
          labels.push(label);
          taken.push(label);
          count++;
          break;
        }
        if (count === limit) break;
      }
    }

    _item(node, r, selected = false) {
      const { x, y } = this._project(node);
      const group = node.points.length > 1;
      const cy = y - (group ? r - 1 : r * 23 / 15);
      const item = { x, y: cy, r, group, selected, points: node.points, tip: { x, y } };
      item.box = bounds(item, x, cy);
      return item;
    }

    _markers() {
      const scale = this.view.scale;
      const screen = this.area;
      // Four discrete bands per octave avoid rebuilding a spatial index every frame.
      const band = 2 ** (Math.floor(Math.log2(scale) * 4) / 4);
      const gap = (45 + Math.min(Math.min(screen.w, screen.h) * 0.04, 46, 12 / band)) / band;
      if (!this.clusters || this.lastGap !== gap) {
        this.clusters = groupPoints(this.points, this.selected, gap);
        this.lastGap = gap;
      }
      const taken = [], priority = [], normal = [], pending = [];
      for (const [p, selected] of [[this.selected, true], [this.entry, false]]) {
        if (!p) continue;
        const item = this._item({ x: p.x, y: p.y, points: selected ? [p] : [] }, selected ? 21 : 15, selected);
        if (!overlaps(item.box, screen, 0)) continue;
        placeAround(item, taken, screen);
        taken.push(item.box);
        item.label = this._caption(item, taken);
        if (item.label) taken.push(item.label);
        priority.unshift(item);
      }
      const reserved = taken.slice();
      const radius = scale < 0.35 ? 12 : scale < 0.75 ? 14 : 15;
      for (const node of this.clusters) {
        const size = node.points.length;
        const r = size === 1 ? radius : badgeRadius(size);
        const item = this._item(node, r);
        if (!overlaps(item.box, screen, 0)) continue;
        if ((screen.inset && !inside(item.box, screen, 1)) || reserved.some(b => overlaps(b, item.box))) {
          pending.push(item);
        } else {
          normal.push(item);
          taken.push(item.box);
        }
      }
      for (const item of pending) {
        if (!placeAround(item, taken, screen, 6)) {
          if (mergeNearby(item, normal, taken, screen)) continue;
          placeAround(item, taken, screen);
        }
        normal.push(item);
        taken.push(item.box);
      }
      this.hits = normal.concat(priority);
      this.teleportHits = [];
      this._teleports(taken, true);
      this._steps(taken);
      const overview = scale < Math.max(0.35, 1.4 * this.homeScale);
      if (!overview) this._teleports(taken, false);
      const names = this._districtLabels(taken);
      if (overview) this._teleports(taken, false);
      if (!overview || !this.districts.length) this._landmarks(taken, names);
      this._guides(taken);
      for (const label of names) this._drawLabel(label);
      for (const tp of this.teleportHits) this._drawTeleport(tp);
      for (const item of this.hits) if (item.step) this._drawLabel(item.step);
      for (const item of this.hits) pinStem(this.ctx, item);
      for (const item of this.hits) this._drawMarker(item);
    }
  }

  window.SilverMap = SilverMap;
})();
