// Data OS • simple undirected edge lists. The drawing is bounded independently of the analysis.
const Net = (() => {
  "use strict";
  const colors = ["#0caa88", "#8970e7", "#f3a23c", "#4194ee"];
  const nodeLimit = 220,
    edgeLimit = 1100;
  const compareNodes = (a, b) =>
    b.degree - a.degree ||
    b.frequency - a.frequency ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  function build(rows, source, target, regions) {
    const byId = new Map(),
      pairs = new Map(),
      edges = [];
    let skipped = 0;
    function node(id) {
      if (!byId.has(id))
        byId.set(id, {
          id,
          degree: 0,
          group: 0,
          frequency: 0,
          neighbors: [],
          visible: false,
        });
      return byId.get(id);
    }
    for (const row of rows) {
      let a = String(row[source] ?? "").trim(),
        b = String(row[target] ?? "").trim();
      if (!a || !b || a === b) {
        skipped++;
        continue;
      }
      if (a > b) [a, b] = [b, a];
      const u = node(a),
        v = node(b);
      u.frequency++;
      v.frequency++;
      if (!pairs.has(a)) pairs.set(a, new Map());
      const outgoing = pairs.get(a);
      if (outgoing.has(b)) {
        outgoing.get(b).count++;
        continue;
      }
      const edge = { source: a, target: b, count: 1, visible: false };
      outgoing.set(b, edge);
      edges.push(edge);
      u.neighbors.push(b);
      v.neighbors.push(a);
      u.degree++;
      v.degree++;
    }
    const nodes = [...byId.values()].sort(compareNodes);
    let components = 0;
    for (const n of nodes) {
      if (n.component !== undefined) continue;
      const queue = [n];
      n.component = components;
      for (let i = 0; i < queue.length; i++) {
        for (const id of queue[i].neighbors) {
          const nbr = byId.get(id);
          if (nbr.component === undefined) {
            nbr.component = components;
            queue.push(nbr);
          }
        }
      }
      components++;
    }
    // For unlabeled data, use a deterministic local modularity pass for layout groups.
    if (regions && nodes.every((n) => Number.isInteger(regions.get(n.id)))) {
      for (const n of nodes) n.group = regions.get(n.id);
    } else {
      const sums = nodes.map((n, i) => {
        n.group = i;
        return n.degree;
      });
      for (let round = 0; round < 8; round++) {
        let changed = false;
        for (let i = nodes.length - 1; i >= 0; i--) {
          const n = nodes[i],
            votes = new Map(),
            prev = n.group;
          for (const id of n.neighbors) {
            const label = byId.get(id).group;
            votes.set(label, (votes.get(label) || 0) + 1);
          }
          sums[prev] -= n.degree;
          const score = (k) =>
            (votes.get(k) || 0) - (n.degree * sums[k]) / (2 * edges.length);
          let best = score(prev);
          for (const k of votes.keys()) {
            const s = score(k);
            if (s > best + 1e-10) {
              n.group = k;
              best = s;
            }
          }
          sums[n.group] += n.degree;
          changed ||= n.group !== prev;
        }
        if (!changed) break;
      }
      const remap = new Map();
      for (const n of nodes) {
        if (!remap.has(n.group)) remap.set(n.group, remap.size);
        n.group = remap.get(n.group);
      }
    }

    // Include full endpoint pairs even when the input has many disconnected components.
    edges.sort(
      (a, b) =>
        b.count - a.count ||
        byId.get(b.source).degree +
          byId.get(b.target).degree -
          byId.get(a.source).degree -
          byId.get(a.target).degree,
    );
    let displayed = 0,
      visibleEdges = 0;
    for (const e of edges) {
      const a = byId.get(e.source),
        b = byId.get(e.target);
      const cost = Number(!a.visible) + Number(!b.visible);
      if (!cost || displayed + cost > nodeLimit) continue;
      a.visible = b.visible = e.visible = true;
      displayed += cost;
      visibleEdges++;
      if (displayed === nodeLimit) break;
    }
    for (const e of edges) {
      if (visibleEdges >= edgeLimit) break;
      if (
        !e.visible &&
        byId.get(e.source).visible &&
        byId.get(e.target).visible
      ) {
        e.visible = true;
        visibleEdges++;
      }
    }
    const density =
      nodes.length < 2
        ? 0
        : (2 * edges.length) / (nodes.length * (nodes.length - 1));
    return {
      nodes,
      edges,
      components,
      skipped,
      density,
      displayed,
      visibleEdges,
      groups: new Set(nodes.map((n) => n.group)).size,
    };
  }

  // Fit a deterministic spring layout to the current viewport. Positions are cached per graph.
  const layouts = new WeakMap();
  function layout(graph, w, h, compact) {
    const key = w + "x" + h + ":" + compact;
    const previous = layouts.get(graph);
    if (previous?.key === key) return previous;
    const nodes = graph.nodes.filter((n) => n.visible),
      max = nodes[0].degree;
    const groups = [...new Set(nodes.map((n) => n.group))].sort(
      (a, b) => a - b,
    );
    const k = groups.length,
      people = new Map(groups.map((g) => [g, 0]));
    const slots = [
      [],
      [[0.5, 0.5]],
      [
        [0.26, 0.42],
        [0.74, 0.58],
      ],
      [
        [0.22, 0.37],
        [0.76, 0.35],
        [0.48, 0.76],
      ],
      [
        [0.205, 0.36],
        [0.8, 0.62],
        [0.638, 0.207],
        [0.356, 0.79],
      ],
    ];
    const unit = clamp(Math.sqrt((w * h) / nodes.length), 8, compact ? 45 : 75);
    const dot = clamp(unit / 35, 0.49, compact ? 1.07 : 1.6);
    const data = nodes.map((n) => {
      const g = groups.indexOf(n.group),
        i = people.get(n.group);
      people.set(n.group, i + 1);
      const angle = g * 2.39996,
        d = Math.sqrt(g / k) * 0.43;
      const [fx, fy] = slots[k]?.[g] || [
        0.5 + Math.cos(angle) * d,
        0.5 + Math.sin(angle) * d,
      ];
      const cx = fx * w,
        cy = fy * h,
        a = i * 2.39996 + g * 1.65 + 0.4;
      const dist = unit * 0.48 * Math.sqrt(i + 0.1);
      const r =
        dot *
        (3.05 +
          7.6 * Math.pow((n.degree - 0.75) / Math.max(2, max - 0.75), 0.85));
      return {
        n,
        cx,
        cy,
        r,
        x: cx + Math.cos(a) * dist,
        y: cy + Math.sin(a) * dist,
        vx: 0,
        vy: 0,
        color: colors[n.group % colors.length],
      };
    });
    const byId = new Map(data.map((a) => [a.n.id, a]));
    const links = graph.edges
      .filter((e) => e.visible)
      .map((e) => ({ e, a: byId.get(e.source), b: byId.get(e.target) }));
    const repulse = unit ** 3 * 0.05,
      lim = unit * 0.27;
    for (let pass = 0; pass < 142; pass++) {
      const t = 1 - pass / 158;
      for (let i = 0; i < data.length; i++) {
        const u = data[i];
        for (let j = 0; j < i; j++) {
          const v = data[j],
            dx = u.x - v.x,
            dy = u.y - v.y;
          const d2 = dx * dx + dy * dy + 1;
          const f = Math.min(3.5, repulse / (d2 * Math.sqrt(d2)));
          u.vx += dx * f;
          u.vy += dy * f;
          v.vx -= dx * f;
          v.vy -= dy * f;
        }
      }
      for (const { a, b } of links) {
        const dx = b.x - a.x,
          dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy + 1);
        const stiff = a.n.group === b.n.group ? 0.098 : 0.016;
        const f = stiff * (1 - (unit * 0.68 + a.r + b.r) / dist);
        a.vx += dx * f;
        a.vy += dy * f;
        b.vx -= dx * f;
        b.vy -= dy * f;
      }
      for (const p of data) {
        const gravity = k > 1 ? 0.074 : 0.031;
        p.vx = (p.vx + (p.cx - p.x) * gravity) * 0.64;
        p.vy = (p.vy + (p.cy - p.y) * gravity) * 0.64;
        p.x += clamp(p.vx, -lim, lim) * t;
        p.y += clamp(p.vy, -lim, lim) * t;
      }
    }
    for (const [axis, span] of [
      ["x", w],
      ["y", h],
    ]) {
      const values = data.map((p) => p[axis]),
        min = Math.min(...values),
        range = Math.max(...values) - min;
      const pad = Math.min(span / 4, Math.max(11, dot * 15));
      const factor = Math.min(
        (span - pad * 2) / Math.max(0.1, range),
        nodes.length < 12 ? 1.35 : 2.8,
      );
      for (const p of data)
        p[axis] = span * 0.5 + (p[axis] - min - range * 0.5) * factor;
    }
    // Resolve collisions after scaling, especially on narrow mobile displays.
    const gap = dot * 6;
    let clearances = [];
    for (let pass = 0; pass < 24; pass++) {
      if (
        pass === 7 &&
        k <= 5 &&
        compact &&
        data.every((p) => p.n.id.length <= 5)
      ) {
        clearances = labelPositions(data, w, h, true, null, true, true);
      }
      for (let i = 0; i < data.length; i++) {
        const u = data[i];
        for (let j = 0; j < i; j++) {
          const v = data[j],
            dx = u.x - v.x,
            dy = u.y - v.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > 0 && d < u.r + v.r + gap) {
            const f = 0.51 * ((u.r + v.r + gap) / d - 1);
            u.x += dx * f;
            u.y += dy * f;
            v.x -= dx * f;
            v.y -= dy * f;
          }
        }
        for (const label of clearances) {
          if (label.point === u) continue;
          const dx = u.x - label.x,
            dy = u.y - label.y;
          const x = label.width * 0.5 + u.r + 1 - Math.abs(dx),
            y = label.size * 0.5 + u.r + 1 - Math.abs(dy);
          if (x <= 0 || y <= 0) continue;
          if (x < y) u.x += Math.sign(dx || 1) * x * 0.7;
          else u.y += Math.sign(dy || 1) * y * 0.7;
        }
        u.x = clamp(u.x, u.r + 4, w - u.r - 4);
        u.y = clamp(u.y, u.r + 4, h - u.r - 4);
      }
    }
    const result = { key, data, links, byId };
    layouts.set(graph, result);
    return result;
  }

  function svgEl(parent, name, attrs = {}, content) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    if (content !== undefined) el.textContent = content;
    parent.append(el);
    return el;
  }

  // Label the main hub in each cluster, then fit more labels when space permits.
  function labelPositions(
    data,
    w,
    h,
    compact,
    active,
    enabled,
    reserve = false,
  ) {
    const max = enabled ? Math.floor((w * h) / (compact ? 21500 : 17000)) : 0;
    const candidates = [],
      groups = new Set(),
      labels = [];
    if (active) candidates.push(active);
    if (enabled) {
      for (const p of data)
        if (!groups.has(p.n.group)) {
          candidates.push(p);
          groups.add(p.n.group);
        }
      candidates.push(...data);
    }
    const size = compact ? 12 : 13,
      limit = compact ? 13 : 22;
    for (const p of new Set(candidates)) {
      if (
        labels.length >=
          Math.min(
            compact ? 5 : 24,
            Math.max(enabled ? Math.min(4, groups.size) : 0, max),
          ) &&
        p !== active
      )
        break;
      const name = Array.from(p.n.id.slice(0, limit * 2 + 2));
      const text =
        name.length > limit ? name.slice(0, limit - 1).join("") + "…" : p.n.id;
      const width =
        Array.from(text).reduce(
          (a, c) => a + (/[MW]|[^\x00-\x7f]/.test(c) ? 1 : 0.668),
          0,
        ) *
          size +
        4;
      const dx = p.r + width / 2 + 3,
        dy = p.r + size / 2 + 4;
      const offsets = [
        [dx, 0],
        [-dx, 0],
        [0, -dy],
        [0, dy],
        [dx * 0.8, -dy * 0.8],
        [-dx * 0.8, -dy * 0.8],
        [dx * 0.8, dy * 0.8],
        [-dx * 0.8, dy * 0.8],
      ];
      if (groups.size <= 5 && text.length <= 5) {
        for (const side of [-1, 1])
          for (const shift of [-0.72, -0.38, 0.38, 0.72]) {
            offsets.push([dx * shift, side * dy], [side * dx, dy * shift]);
          }
      }
      let best = null;
      for (const [ox, oy] of offsets) {
        const x = clamp(p.x + ox, width / 2 + 1, w - width / 2 - 1),
          y = clamp(p.y + oy, size / 2 + 3, h - size / 2 - 3);
        let cost = 0;
        for (const area of labels) {
          if (
            Math.abs(x - area.x) < (width + area.width) / 2 + 3 &&
            Math.abs(y - area.y) < size + 6
          )
            cost += 500;
        }
        for (const d of data) {
          const rx = Math.max(Math.abs(d.x - x) - width / 2, 0),
            ry = Math.max(Math.abs(d.y - y) - size / 2 - 1, 0);
          cost += Math.max(0, d.r + 2 - Math.hypot(rx, ry)) ** 2;
        }
        if (!best || cost < best.cost)
          best = { x, y, text, size, width, cost, point: p };
        if (!cost) break;
      }
      if (best && (best.cost < (reserve ? 95 : 22) || p === active))
        labels.push(best);
    }
    return labels;
  }

  const instances = new WeakMap();
  function draw(
    el,
    graph,
    {
      compact = false,
      onSelect = (_node) => {},
      selected = null,
      labels = true,
    } = {},
  ) {
    instances.get(el)?.destroy();
    el.replaceChildren();
    let w = 0,
      h = 0,
      scale = 1,
      tx = 0,
      ty = 0,
      drag = null,
      moved = false,
      hover = null,
      focus = null;
    let scene,
      svg,
      viewport,
      labelLayer,
      ring,
      live = true;
    const markers = [],
      paths = [];
    function transform() {
      if (!viewport) return;
      tx = clamp(tx, w * (1 - scale), 0);
      ty = clamp(ty, h * (1 - scale), 0);
      viewport.setAttribute(
        "transform",
        "translate(" + tx + " " + ty + ") scale(" + scale + ")",
      );
      svg.style.cursor = scale === 1 ? "default" : drag ? "grabbing" : "grab";
      svg.style.touchAction = scale === 1 ? "pan-y" : "none";
    }
    function zoom(factor) {
      if (compact || !(factor > 0)) return;
      const next = clamp(scale * factor, 1, 5);
      tx = w / 2 + ((tx - w / 2) * next) / scale;
      ty = h / 2 + ((ty - h / 2) * next) / scale;
      scale = next;
      transform();
    }
    function reset() {
      scale = 1;
      tx = ty = 0;
      transform();
    }

    function highlight() {
      if (!scene) return;
      const active = scene.byId.get(focus ?? hover ?? selected);
      const nearby = active ? new Set(active.n.neighbors) : null;
      const entry = active || scene.data[0];
      for (const [p, elem] of markers) {
        elem.setAttribute(
          "opacity",
          !active || p === active || nearby.has(p.n.id) ? 1 : 0.24,
        );
        elem.setAttribute("tabindex", p === entry ? "0" : "-1");
        elem.setAttribute("aria-pressed", String(selected === p.n.id));
      }
      for (const [{ a, b }, line, alpha] of paths) {
        const involved = active === a || active === b;
        line.setAttribute(
          "stroke-opacity",
          !active ? alpha : involved ? 0.83 : 0.075,
        );
        line.setAttribute(
          "stroke",
          involved ? active.color : a.color === b.color ? a.color : "#8998ac",
        );
        line.setAttribute("stroke-width", involved ? 1.75 : compact ? 1 : 1.25);
      }
      ring.setAttribute("visibility", active ? "visible" : "hidden");
      if (active) {
        ring.setAttribute("cx", active.x);
        ring.setAttribute("cy", active.y);
        ring.setAttribute("r", active.r + 2.6);
        ring.setAttribute("stroke", active.color);
      }
      labelLayer.replaceChildren();
      for (const l of labelPositions(
        scene.data,
        w,
        h,
        compact,
        active,
        labels,
      )) {
        svgEl(
          labelLayer,
          "text",
          { x: l.x, y: l.y + l.size * 0.35, "font-size": l.size },
          l.text,
        );
      }
    }
    function select(id) {
      selected = id;
      highlight();
    }

    function render() {
      const width = el.clientWidth,
        height = el.clientHeight;
      if (!live || width < 15 || height < 15 || (width === w && height === h))
        return;
      const oldW = w,
        oldH = h;
      w = width;
      h = height;
      if (oldW) {
        tx *= w / oldW;
        ty *= h / oldH;
      }
      el.replaceChildren();
      markers.length = paths.length = 0;
      focus = hover = drag = null;
      svg = svgEl(el, "svg", {
        width: "100%",
        height: "100%",
        viewBox: "0 0 " + w + " " + h,
        role: "group",
        "aria-label":
          "Undirected network. Use arrow keys to move between nodes, Enter to select.",
      });
      svg.style.cssText = "display:block;user-select:none;overflow:hidden";
      if (!graph.nodes.length) {
        svgEl(
          svg,
          "text",
          {
            x: w / 2,
            y: h / 2,
            "text-anchor": "middle",
            fill: "#526073",
            "font-size": 14,
          },
          "No valid connections",
        );
        return;
      }
      scene = layout(graph, w, h, compact);
      viewport = svgEl(svg, "g");
      const lines = svgEl(viewport, "g", { "pointer-events": "none" });
      const dots = svgEl(viewport, "g");
      ring = svgEl(viewport, "circle", {
        fill: "none",
        "stroke-width": 1.6,
        "pointer-events": "none",
      });
      labelLayer = svgEl(viewport, "g", {
        "pointer-events": "none",
        "aria-hidden": "true",
        "text-anchor": "middle",
        "font-weight": 600,
        fill: "#233248",
        stroke: "white",
        "stroke-width": 3.6,
        "stroke-linejoin": "round",
        "paint-order": "stroke",
      });
      const factor = clamp(
        (2.8 * scene.data.length) / scene.links.length,
        0.48,
        1,
      );
      for (const link of scene.links) {
        const { a, b } = link;
        const path = svgEl(lines, "line", {
          x1: a.x,
          y1: a.y,
          x2: b.x,
          y2: b.y,
        });
        paths.push([link, path, (a.color === b.color ? 0.4 : 0.49) * factor]);
      }
      for (const p of scene.data) {
        const { n, x, y, r, color } = p;
        const info =
          n.id +
          " · " +
          n.degree.toLocaleString() +
          " connection" +
          (n.degree === 1 ? "" : "s") +
          " · " +
          n.frequency.toLocaleString() +
          " row" +
          (n.frequency === 1 ? "" : "s");
        const dot = svgEl(dots, "g", {
          role: "button",
          "aria-label": info,
          style: "cursor:pointer;outline:none",
        });
        markers.push([p, dot]);
        svgEl(dot, "title", {}, info);
        svgEl(dot, "circle", {
          cx: x,
          cy: y,
          r: Math.max(r + 2, 8),
          fill: "transparent",
        });
        svgEl(dot, "circle", {
          cx: x,
          cy: y,
          r,
          fill: color,
          stroke: "white",
          "stroke-width": compact ? 1.15 : 1.6,
        });
        dot.addEventListener("pointerenter", (e) => {
          if (!drag && e.pointerType !== "touch") {
            hover = n.id;
            highlight();
          }
        });
        dot.addEventListener("pointerleave", () => {
          if (hover === n.id) {
            hover = null;
            highlight();
          }
        });
        dot.addEventListener("focus", () => {
          if (dot.matches(":focus-visible")) {
            focus = n.id;
            highlight();
          }
        });
        dot.addEventListener("blur", () => {
          focus = null;
          highlight();
        });
        function choose() {
          select(n.id);
          onSelect(n);
        }
        dot.addEventListener("click", () => {
          if (!moved) choose();
        });
        dot.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            choose();
            return;
          }
          const axis = {
            ArrowRight: [1, 0],
            ArrowLeft: [-1, 0],
            ArrowUp: [0, -1],
            ArrowDown: [0, 1],
          }[e.key];
          if (!axis) return;
          e.preventDefault();
          let closest = Infinity,
            next;
          for (const [q, button] of markers) {
            const dx = q.x - x,
              dy = q.y - y;
            const proj = dx * axis[0] + dy * axis[1];
            if (proj <= 0) continue;
            const distance = (dx * dx + dy * dy) / proj;
            if (distance < closest) {
              closest = distance;
              next = [q, button];
            }
          }
          if (next) {
            if (scale > 1) {
              tx = w / 2 - next[0].x * scale;
              ty = h / 2 - next[0].y * scale;
              transform();
            }
            next[1].focus({ preventScroll: true });
          }
        });
      }
      svg.addEventListener("pointerdown", (e) => {
        moved = false;
        if (compact || scale <= 1 || e.button !== 0) return;
        drag = {
          x: e.clientX,
          y: e.clientY,
          startX: tx,
          startY: ty,
          pointer: e.pointerId,
        };
      });
      svg.addEventListener("pointermove", (e) => {
        if (!drag || drag.pointer !== e.pointerId) return;
        const dx = e.clientX - drag.x,
          dy = e.clientY - drag.y;
        if (!moved && Math.hypot(dx, dy) < 4) return;
        if (!moved) svg.setPointerCapture(e.pointerId);
        moved = true;
        tx = drag.startX + dx;
        ty = drag.startY + dy;
        transform();
      });
      for (const type of [
        "pointerup",
        "pointercancel",
        "lostpointercapture",
        "pointerleave",
      ]) {
        svg.addEventListener(type, () => {
          drag = null;
          transform();
        });
      }
      transform();
      highlight();
    }
    const observer = new ResizeObserver(render);
    const api = {
      select,
      zoom,
      reset,
      destroy() {
        live = false;
        observer.disconnect();
        if (instances.get(el) === api) {
          instances.delete(el);
          el.replaceChildren();
        }
      },
    };
    instances.set(el, api);
    render();
    observer.observe(el);
    return api;
  }
  return { build, draw, colors };
})();

export default Net;
