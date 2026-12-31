// A rounded lens normal map for CSS backdrop-filter. The flat centre samples
// straight through. A short curved shoulder bends only the pixels near the rim.
// Generate once per size, never during a scroll or pointer update.
function fitLens(element) {
  if (
    !window.SVGFEDisplacementMapElement ||
    !CSS.supports("backdrop-filter", "url(#lens)")
  )
    return;
  const ns = "http://www.w3.org/2000/svg",
    id = "lens-" + (element.id || "bar");
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", 0);
  svg.setAttribute("height", 0);
  svg.style.position = "absolute";
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = `<defs><filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feImage preserveAspectRatio="none" x="0" y="0" width="100%" height="100%" result="field"/>
    <feDisplacementMap in="SourceGraphic" in2="field" xChannelSelector="R" yChannelSelector="G" scale="24"/>
  </filter></defs>`;
  document.body.append(svg);
  const field = svg.querySelector("feImage");
  const buffer = document.createElement("canvas");
  const ctx = buffer.getContext("2d");
  function draw() {
    const w = element.offsetWidth,
      h = element.offsetHeight;
    if (!w || !h || (buffer.width === w && buffer.height === h)) return;
    buffer.width = w;
    buffer.height = h;
    const pixels = ctx.createImageData(w, h),
      radius = h / 2;
    for (let y = 0; y < h; y++) {
      const dy = y + 0.5 - radius;
      for (let x = 0; x < w; x++) {
        const dx = x + 0.5 - Math.max(radius, Math.min(w - radius, x + 0.5));
        const r = Math.sqrt(dx * dx + dy * dy);
        const t = Math.min(1, Math.max(0, (radius - r) / 10));
        const strength =
          ((0.65 * (1 - t) ** 2 + Math.sin(Math.PI * t)) * 74) / Math.max(1, r);
        const i = (y * w + x) * 4;
        pixels.data[i] = 128 - dx * strength;
        pixels.data[i + 1] = 128 - dy * strength;
        pixels.data[i + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    field.setAttribute("href", buffer.toDataURL());
    element.style.backdropFilter =
      "url(#" +
      id +
      ") blur(" +
      (element.id ? 1.4 : 5.3) +
      "px) saturate(1.15)";
  }
  const size = new ResizeObserver(draw);
  size.observe(element);
  return () => {
    size.disconnect();
    svg.remove();
    element.style.removeProperty("backdrop-filter");
  };
}

// Decorations run only while a surface is being handled or settling.
// Distinct transforms for the capsule and its indicator keep the text sharp.
function createGlass() {
  const fine = matchMedia("(hover:hover) and (pointer:fine)");
  const desktop = matchMedia("(min-width:1051px) and (pointer:fine)");
  const bar = $(".bar"),
    drop = $(".droplet"),
    nav = $("#nav");
  const events = new AbortController(),
    signal = events.signal;
  const listen = (el, type, fn) => el.addEventListener(type, fn, { signal });
  const links = [...nav.querySelectorAll("a")];
  let filters = [],
    enabled,
    drag,
    blocked,
    tab,
    tabSizes,
    tabMotion;
  const active = new Map();
  const controls = ".pill, .circle, .chip, .card, .glass.demo-panel, .bar";
  function optics() {
    for (const dispose of filters) dispose();
    filters = [];
    if (desktop.matches) {
      filters = [bar, $("#resume")].map(fitLens).filter(Boolean);
    }
  }
  listen(desktop, "change", optics);
  optics();

  function indicator(index, instant = false) {
    if (index === tab && !instant) return;
    tab = index;
    tabMotion?.kill();
    const target = tabSizes?.[tab];
    const props = target
      ? { x: target.x, scaleX: target.scale, opacity: 1 }
      : { opacity: 0 };
    if (!enabled || instant) gsap.set(drop, props);
    else
      tabMotion = gsap.to(drop, {
        ...props,
        duration: target ? 0.48 : 0.22,
        ease: target ? "back.out(.64)" : "power2.out",
      });
  }
  function measure() {
    tabSizes = desktop.matches
      ? links.map((el) => ({
          x: el.offsetLeft - 12,
          scale: (el.offsetWidth + 24) / 96,
        }))
      : [];
    indicator(tab, true);
  }
  function reset(obj) {
    const el = obj.el;
    for (const prop of ["--mx", "--my"]) el.style.removeProperty(prop);
    // The scroll timeline owns the editor transform, even during hover.
    if (obj.flexible) el.style.removeProperty("transform");
    el.classList.remove("pulse");
    active.delete(el);
  }
  function enable(value) {
    enabled = value;
    if (!enabled) {
      for (const obj of active.values()) reset(obj);
      drag = null;
      indicator(tab, true);
    }
  }
  function acquire(el) {
    if (active.has(el)) return active.get(el);
    const rect = el.getBoundingClientRect();
    const state = {
      el,
      rect,
      scroll: scrollY,
      fixed: el === bar || bar.contains(el) || modal.contains(el),
      card: el.matches(".card"),
      flexible: el !== bar && !el.matches(".demo-panel"),
      chip: el.matches(".chip"),
      lift: 0,
      x: 0,
      y: 0,
      s: 1,
      mx: 24,
      my: 0,
      tx: 0,
      ty: 0,
      scale: 1,
      lx: 24,
      ly: 0,
      vx: 0,
      vy: 0,
      vs: 0,
      down: false,
      over: false,
    };
    active.set(el, state);
    return state;
  }
  function aim(obj, e) {
    const r = obj.rect;
    const x = gsap.utils.clamp(0, 1, (e.clientX - r.left) / r.width);
    const y = gsap.utils.clamp(
      0,
      1,
      (e.clientY - r.top + (obj.fixed ? 0 : scrollY - obj.scroll)) / r.height,
    );
    obj.lx = x * 100;
    obj.ly = y * 100;
    if (!obj.flexible) return;
    obj.tx = obj.card ? (x - 0.5) * 2 : (x - 0.5) * 5;
    obj.ty = obj.card ? -4 : (y - 0.5) * 4;
    obj.scale = obj.down ? 0.965 : obj.card ? 1.003 : 1.018;
  }
  function release(obj) {
    if (!obj) return;
    Object.assign(obj, {
      tx: 0,
      ty: 0,
      scale: 1,
      lx: 24,
      ly: 0,
      over: false,
      down: false,
    });
  }
  for (const el of document.querySelectorAll(controls)) {
    // Scrolling a card under a stationary cursor also fires pointerenter.
    // Follow actual movement only, so a passing panel doesn't start a spring.
    listen(el, "pointerleave", () => {
      if (el !== drag?.obj.el) release(active.get(el));
    });
    listen(el, "pointermove", (e) => {
      if (enabled && !drag && fine.matches && e.pointerType === "mouse") {
        const obj = acquire(el);
        obj.over = true;
        aim(obj, e);
      }
    });
    listen(el, "pointerdown", (e) => {
      if (
        !enabled ||
        e.button !== 0 ||
        !e.isPrimary ||
        el === bar ||
        el.matches(".demo-panel")
      )
        return;
      const obj = acquire(el);
      obj.down = true;
      aim(obj, e);
      if (obj.chip) {
        el.setPointerCapture(e.pointerId);
        // A chip compresses the two nearest gaps and cannot cross a neighbour.
        const group = [...el.parentElement.children];
        const index = group.indexOf(el),
          r = obj.rect;
        const nearby = (other) =>
          other && Math.abs(other.offsetTop - el.offsetTop) < 6
            ? acquire(other)
            : null;
        drag = {
          obj,
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          prev: nearby(group[index - 1]),
          next: nearby(group[index + 1]),
          moved: false,
          left: Math.min(32, r.left - 6),
          right: Math.min(32, innerWidth - r.right - 6),
        };
      }
    });
    listen(el, "animationend", (e) => {
      if (e.animationName === "release") el.classList.remove("pulse");
    });
  }
  listen(document, "pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    const { obj, next, prev } = drag;
    const x =
      (dx < 0 ? (prev ? 14 : drag.left) : next ? 14 : drag.right) *
      Math.tanh(dx / 32);
    obj.tx = x;
    obj.ty = 6 * Math.tanh(dy / 30);
    obj.scale = 1.025;
    if (prev) prev.tx = Math.min(0, x + 6);
    if (next) next.tx = Math.max(0, x - 6);
  });
  function up(e) {
    if (drag && drag.id === e.pointerId) {
      if (drag.moved && e.type === "pointerup") {
        blocked = drag.obj.el;
        setTimeout(() => (blocked = null), 0);
      }
      release(drag.obj);
      release(drag.prev);
      release(drag.next);
      drag = null;
    }
    for (const obj of active.values()) {
      if (!obj.down) continue;
      if (e.type === "pointerup" && obj.over) {
        obj.down = false;
        aim(obj, e);
      } else release(obj);
    }
  }
  listen(document, "pointerup", up);
  listen(document, "pointercancel", up);
  document.addEventListener(
    "click",
    (e) => {
      if (blocked === e.target) {
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      if (enabled)
        e.target.closest(".pill,.circle,.chip")?.classList.add("pulse");
    },
    { capture: true, signal },
  );
  listen(window, "blur", () => {
    drag = null;
    for (const obj of active.values()) release(obj);
  });
  // Closed-form damped spring. Identical settling time on 60 and 144 Hz displays.
  function settle(obj, key, v, target, dt) {
    const d = obj[key] - target,
      omega = 23,
      decay = 21;
    const k = (obj[v] + decay * d) / omega;
    const c = Math.cos(omega * dt),
      s = Math.sin(omega * dt),
      a = Math.exp(-decay * dt);
    const z = (d * c + k * s) * a;
    obj[key] = target + z;
    obj[v] = (k * c - d * s) * omega * a - decay * z;
    if (Math.abs(z) + Math.abs(obj[v]) * 0.02 < 0.0003) {
      obj[key] = target;
      obj[v] = 0;
    }
  }
  function frame(dt, scrolling) {
    const smooth = 1 - Math.exp(-19 * dt);
    for (const obj of active.values()) {
      const { el } = obj;
      if (scrolling && !obj.fixed && !obj.down && !drag) {
        reset(obj);
        continue;
      }
      const lift = Number(obj.card && obj.over);
      if (
        obj.still &&
        obj.lift === lift &&
        obj.x === obj.tx &&
        obj.y === obj.ty &&
        obj.s === obj.scale &&
        obj.mx === obj.lx &&
        obj.my === obj.ly
      ) {
        if (
          !obj.over &&
          !obj.down &&
          el !== drag?.obj.el &&
          obj !== drag?.prev &&
          obj !== drag?.next
        )
          reset(obj);
        continue;
      }
      settle(obj, "x", "vx", obj.tx, dt);
      settle(obj, "y", "vy", obj.ty, dt);
      settle(obj, "s", "vs", obj.scale, dt);
      obj.mx =
        Math.abs(obj.lx - obj.mx) < 0.08
          ? obj.lx
          : obj.mx + (obj.lx - obj.mx) * smooth;
      obj.my =
        Math.abs(obj.ly - obj.my) < 0.08
          ? obj.ly
          : obj.my + (obj.ly - obj.my) * smooth;
      el.style.setProperty("--mx", obj.mx.toFixed(1) + "%");
      el.style.setProperty("--my", obj.my.toFixed(1) + "%");
      if (obj.flexible) {
        // Ease the card's angle back to level along with its reflection.
        obj.lift =
          Math.abs(obj.lift - lift) < 0.001
            ? lift
            : obj.lift + (lift - obj.lift) * smooth;
        const tilt = obj.lift
          ? "perspective(1200px) rotateX(" +
            (50 - obj.my) * 0.024 * obj.lift +
            "deg) rotateY(" +
            (obj.mx - 50) * 0.026 * obj.lift +
            "deg) "
          : "";
        el.style.transform =
          tilt +
          "translate3d(" +
          obj.x +
          "px," +
          obj.y +
          "px,0) scale(" +
          obj.s +
          "," +
          (obj.s - obj.x * 0.0009) +
          ")";
      }
      obj.still = true;
    }
  }
  return {
    measure,
    enable,
    frame,
    indicator,
    destroy() {
      events.abort();
      tabMotion?.kill();
      filters.forEach((fn) => fn());
      enable(false);
    },
  };
}
