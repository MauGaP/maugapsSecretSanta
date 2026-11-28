// The graph changes only presentation: assignment data is never mutated.
const giftGraph = (() => {
  const svg = document.getElementById('giftGraph');
  const selection = document.getElementById('graphSelection');
  const storageKey = 'secretSantaGraphPositions';
  const ns = 'http://www.w3.org/2000/svg';
  let people = [], points = [], nodes = [], edges = [], selected = -1, drag = null, language = 'es';
  const clamp = point => ({ x: Math.max(100, Math.min(800, point.x)), y: Math.max(45, Math.min(515, point.y)) });
  const signature = () => JSON.stringify(people.map(p => [p.name, p.secretSantaFor]));
  function element(tag, attributes = {}) {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  }
  function circleLayout() {
    return people.map((_, i) => {
      const angle = i * Math.PI * 2 / people.length - Math.PI / 2;
      return { x: 450 + 320 * Math.cos(angle), y: 280 + 220 * Math.sin(angle) };
    });
  }
  function save() { sessionStorage.setItem(storageKey, JSON.stringify({ signature: signature(), points })); }
  function connectionText(index) {
    const person = people[index];
    const giver = people.find(p => p.secretSantaFor === person.name);
    return language === 'es'
      ? `${person.name} regala a ${person.secretSantaFor} y recibe de ${giver?.name || '—'}.`
      : `${person.name} gives to ${person.secretSantaFor} and receives from ${giver?.name || '—'}.`;
  }
  function highlight(index) {
    selected = index;
    edges.forEach(({ path, from, to }) => {
      path.classList.toggle('muted', index >= 0 && from !== index && to !== index);
      path.classList.toggle('highlighted', from === index || to === index);
    });
    nodes.forEach((node, i) => node.classList.toggle('selected', i === index));
    selection.textContent = index < 0 ? '' : connectionText(index);
  }
  function draw() {
    nodes.forEach((node, i) => node.setAttribute('transform', `translate(${points[i].x} ${points[i].y})`));
    edges.forEach(({ path, from, to }) => {
      const a = points[from], b = points[to];
      const dx = b.x - a.x, dy = b.y - a.y;
      const distance = Math.hypot(dx, dy) || 1;
      // Opposite directions curve to opposite sides, keeping reciprocal gifts visible.
      const bend = Math.min(65, distance * 0.25);
      const control = { x: (a.x + b.x) / 2 - dy / distance * bend, y: (a.y + b.y) / 2 + dx / distance * bend };
      function boundary(center, toward, padding) {
        const vx = toward.x - center.x, vy = toward.y - center.y;
        const scale = 1 / (Math.sqrt((vx / (86 + padding)) ** 2 + (vy / (29 + padding)) ** 2) || 1);
        return { x: center.x + vx * scale, y: center.y + vy * scale };
      }
      const start = boundary(a, control, 2), end = boundary(b, control, 9);
      path.setAttribute('d', `M ${start.x} ${start.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`);
    });
  }
  function localPoint(event) {
    const matrix = svg.getScreenCTM();
    if (!matrix) return null;
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  }
  function render(assignments, lang) {
    people = assignments;
    language = lang;
    drag = null;
    selected = -1;
    points = circleLayout();
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (saved?.signature === signature() && saved.points?.length === people.length &&
          saved.points.every(p => p && Number.isFinite(p.x) && Number.isFinite(p.y))) points = saved.points.map(clamp);
    } catch { /* Ignore obsolete or malformed layout data. */ }
    svg.replaceChildren();
    nodes = []; edges = [];
    const defs = element('defs');
    const marker = element('marker', { id: 'giftArrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, orient: 'auto', markerUnits: 'userSpaceOnUse' });
    marker.append(element('path', { d: 'M 0 0 L 10 5 L 0 10 Z', fill: '#176136' }));
    defs.append(marker); svg.append(defs);
    const indices = new Map(people.map((p, i) => [p.name, i]));
    people.forEach((person, from) => {
      const to = indices.get(person.secretSantaFor);
      if (to === undefined) return;
      const path = element('path', { class: 'gift-edge', 'marker-end': 'url(#giftArrow)', 'aria-hidden': 'true' });
      svg.append(path); edges.push({ path, from, to });
    });
    people.forEach((person, index) => {
      const node = element('g', { class: 'gift-node', tabindex: 0, role: 'button' });
      const title = element('title'); title.textContent = person.name;
      const label = element('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'aria-hidden': 'true' });
      const letters = Array.from(person.name);
      label.textContent = letters.length > 17 ? letters.slice(0, 16).join('') + '…' : person.name;
      node.append(title, element('ellipse', { rx: 86, ry: 29 }), label);
      node.addEventListener('focus', () => highlight(index));
      node.addEventListener('pointerdown', event => {
        if (event.button !== 0 || drag) return;
        const point = localPoint(event);
        if (!point) return;
        event.preventDefault();
        node.focus({ preventScroll: true }); highlight(index);
        drag = { index, pointer: event.pointerId, dx: points[index].x - point.x, dy: points[index].y - point.y };
        node.setPointerCapture(event.pointerId);
        node.classList.add('dragging');
      });
      node.addEventListener('pointermove', event => {
        if (!drag || drag.pointer !== event.pointerId || drag.index !== index) return;
        const point = localPoint(event);
        if (!point) return;
        points[index] = clamp({ x: point.x + drag.dx, y: point.y + drag.dy }); draw();
      });
      function endDrag(event) {
        if (!drag || drag.pointer !== event.pointerId) return;
        drag = null; node.classList.remove('dragging'); save();
      }
      node.addEventListener('pointerup', endDrag);
      node.addEventListener('pointercancel', endDrag);
      node.addEventListener('lostpointercapture', endDrag);
      node.addEventListener('keydown', event => {
        const movement = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
        if (movement) {
          event.preventDefault();
          const step = event.shiftKey ? 30 : 10;
          points[index] = clamp({ x: points[index].x + movement[0] * step, y: points[index].y + movement[1] * step });
          draw(); save();
        } else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); highlight(index); }
        else if (event.key === 'Escape') highlight(-1);
      });
      svg.append(node); nodes.push(node);
    });
    setLanguage(lang); draw(); highlight(-1);
  }
  function setLanguage(lang) {
    language = lang;
    nodes.forEach((node, i) => node.setAttribute('aria-label', connectionText(i)));
    if (selected >= 0) selection.textContent = connectionText(selected);
  }
  document.getElementById('resetGraphButton').addEventListener('click', () => {
    points = circleLayout(); draw(); save(); highlight(-1);
  });
  svg.addEventListener('pointerdown', event => { if (event.target === svg) highlight(-1); });
  return {
    render, setLanguage,
    clear() {
      people = []; points = []; nodes = []; edges = []; drag = null; selected = -1;
      svg.replaceChildren(); selection.textContent = ''; sessionStorage.removeItem(storageKey);
    },
  };
})();
