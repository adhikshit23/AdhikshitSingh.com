// Lenis, ScrollTrigger, the hit target and the WebGL scene share one clock.
// The camera samples measured page positions. No animation is queued on scroll.
const journey = (() => {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const clamp = gsap.utils.clamp(0, 1),
    mix = (a, b, t) => a + (b - a) * t;
  const ease = (x) => {
    const u = clamp(x);
    return u * u * (3 - 2 * u);
  };
  const range = (lo, hi, x) => ease((x - lo) / Math.max(1, hi - lo));
  const home = $("#home"),
    handle = $("#shape"),
    bar = $(".bar"),
    head = $("header"),
    progress = $("#progress"),
    sectionsEl = $("#sections");
  const glass = createGlass(),
    events = new AbortController();
  const listen = (el, name, fn) =>
    el.addEventListener(name, fn, { signal: events.signal });
  const desktop = matchMedia("(min-width:1051px) and (min-height:540px)");
  const narrow = matchMedia("(max-width:760px)");
  const wheel = matchMedia(
    "(min-width:1051px) and (pointer:fine) and (hover:hover)",
  );
  const blocks = [...document.querySelectorAll(".block")];
  const links = [...document.querySelectorAll("#nav a")];
  const quote = $(".philosophy blockquote"),
    words = [...quote.querySelectorAll("span")];
  const finish = quote.querySelector("strong"),
    banner = $(".interlude"),
    lines = [...banner.children];
  lines[1].dataset.line = p.interlude[1];
  const state = {
    x: 0,
    y: 0,
    size: 1,
    form: 0,
    turn: 0,
    depth: 0,
    velocity: 0,
    progress: 0,
    chapter: 0,
    glow: 1,
    playing: !quiet.matches,
  };
  let lenis,
    layout,
    dirty = true,
    previous = -1,
    selected = "",
    velocity = 0,
    entrance,
    panelMotion,
    paused = false;
  let cursor,
    restingTurn = 0,
    phoneTime = 0,
    letters = [],
    lit = -1,
    sweep = -1;
  const invalidate = () => (dirty = true);

  // Static boxes only. Transformed descendants never feed back into the path.
  function measure() {
    const w = root.clientWidth,
      h = innerHeight,
      y = scrollY;
    const rect = (el) => {
      const b = el.getBoundingClientRect();
      return {
        top: b.top + y,
        bottom: b.bottom + y,
        left: b.left,
        right: b.right,
        width: b.width,
        height: b.height,
      };
    };
    const main = rect($("#main")),
      hero = rect(home),
      base = rect($(".base")),
      name = rect($(".word")),
      role = rect($("#role")),
      nameBlock = rect($("h1"));
    const compact = !desktop.matches,
      phone = w <= 760 && !(w >= 520 && h <= 540);
    const end = Math.max(1, root.scrollHeight - h);
    const sections = Object.fromEntries(blocks.map((el) => [el.id, rect(el)]));
    const lab = rect($("#forenx")),
      game = sections.projects,
      contact = sections.contact;
    const rail = main.left - Math.min(92, main.left / 2),
      bead = Math.min(96, main.left * 0.79);
    const right = Math.min(w - 16, hero.right + w * 0.024);
    const left = Math.max(name.right + 10, hero.left + hero.width * 0.518);
    const room = role.top - nameBlock.bottom;
    const size = phone
      ? Math.max(1, Math.min(0.65 * w, room - 12))
      : Math.min(right - left, Math.max(150, h - 198), hero.width * 0.55);
    const start = {
      x: phone ? hero.left + hero.width * 0.64 : (left + right) / 2,
      y: phone
        ? nameBlock.bottom + room / 2
        : Math.min((118 + base.top) / 2, Math.max(112 + size / 2, h * 0.5)),
      size,
    };
    const gate = (base.bottom + rect($("#about .section-head")).top) / 2;
    const bridge = Math.min(132, (gate - base.bottom) * 1.58);
    const center = Math.min(
      rect($(".controls")).left - bridge / 2 - 16,
      Math.max(w * 0.53, left + bridge / 2),
    );
    const slots = [],
      orbits = [...document.querySelectorAll(".orbit-slot")].map(rect);
    // Keep the two approaches separate even on a tall portrait display.
    const orbitHeight = Math.min(
      h,
      ...orbits.slice(1).map((slot, i) => (slot.top - orbits[i].top) / 2),
    );
    // Each entry is an actual empty rectangle beside the copy. At its edges
    // the shape folds into the page margin before passing a heading or link.
    function slot(id, top, bottom, span, scale, depth) {
      const size = Math.min(span * scale, (bottom - top) * 0.69, h * 0.51);
      if (size > bead)
        slots.push({
          id,
          top,
          bottom,
          x: main.left + span * 0.46,
          size,
          depth,
          ramp: Math.min((bottom - top) / 2, size + 112),
        });
    }
    if (!compact) {
      for (const [id, amount, depth] of [
        ["about", 0.8, 0.18],
        ["skills", 0.62, 0.28],
        ["education", 0.46, 0.58],
        ["certificates", 0.78, 0.36],
        ["experience", 0.49, 0.52],
      ]) {
        const col = rect($("#" + id + " .section-head"));
        slot(
          id,
          col.bottom + 16,
          sections[id].bottom - 20,
          col.width,
          amount,
          depth,
        );
      }
      slot(
        "contact",
        contact.top + 10,
        contact.bottom - 14,
        rect($("#contact .content")).left - main.left - 20,
        1,
        0.02,
      );
    }
    const dock = {
      x: w - 35,
      y: head.offsetTop + bar.offsetHeight / 2,
      size: 44,
    };
    const heading = rect($("#contact h2"));
    const closing = {
      y: (heading.top + heading.bottom) / 2 - end,
      size: Math.min(w * 0.29, 148, heading.height + 26),
      begin: rect($("#experience .content")).bottom - dock.y + 14,
    };
    const minX = compact ? w * 0.025 : rail + bead * 0.5 + 14;
    const tracks = lines.map((el) => {
      const available = w - el.offsetWidth;
      const midpoint = Math.min(
        Math.max(minX + w * 0.048, available / 2),
        available - w * 0.02,
      );
      const distance = Math.min(
        w * 0.075,
        Math.max(w * 0.03, (available - minX - w * 0.02) / 2),
      );
      return {
        start: Math.max(minX, midpoint - distance),
        travel: distance * 2,
      };
    });
    layout = {
      w,
      h,
      end,
      main,
      hero,
      sections,
      lab,
      game,
      contact,
      slots,
      orbits,
      orbitHeight,
      rail,
      bead,
      compact,
      phone,
      start,
      gate,
      bridge,
      center,
      dock,
      quote: rect(quote),
      banner: rect(banner),
      tracks,
      closing,
      barShift: (w - bar.offsetWidth) / 2 - bar.offsetLeft,
    };
    letters = [...document.querySelectorAll(".glyph")].map((el) => {
      const r = rect(el);
      return {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        h: r.height,
        face: el.firstChild,
      };
    });
    glass.measure();
    handle.style.width = size + "px";
    lit = sweep = previous = -1;
    dirty = false;
  }

  function compose(y) {
    const {
      w,
      h,
      end,
      sections,
      lab,
      game,
      contact,
      slots,
      orbits,
      orbitHeight,
      rail,
      bead,
      compact,
      start,
      gate,
      bridge,
      center,
      dock,
    } = layout;
    const leaving = range(0, gate - h * 0.6, y);
    const arrival = range(contact.top - h * 0.64, end, y);
    let x,
      cy,
      size,
      depth = 0.4,
      returning = 0,
      phoneTurn = 0,
      phoneForm = 0;
    if (compact) {
      const lift = range(0, Math.max(80, start.y - dock.y - 32), y);
      x = mix(start.x, dock.x, lift);
      cy = dock.y + Math.max(0, start.y - y - dock.y);
      size = mix(start.size, dock.size, lift);
      depth = 0.45 * lift;
      if (layout.phone && state.playing) {
        phoneTurn = 0.72 * Math.sin(Math.PI * lift);
        // Shrink at the dock, then unfold in the free space beside the
        // project label. Never sweep across the copy or the demo controls.
        for (const [i, slot] of orbits.entries()) {
          if (!slot.width) continue;
          const mid = slot.top + slot.height / 2 - y;
          const travel = Math.min(h * 0.22, 164);
          const enter = range(h * 0.86 - travel, h * 0.86, mid);
          const exit = range(dock.y, dock.y + slot.height, mid);
          if (enter === 1 || !exit) continue;
          const open = 1 - enter;
          const reveal = ease((open - 0.4) / 0.6);
          const unfold = reveal * exit;
          const target = slot.left + slot.width / 2;
          x = mix(dock.x, target, unfold);
          cy = mix(dock.y, mid, ease((open - 0.32) / 0.08));
          size = mix(dock.size, 1, ease(open / 0.32));
          size = mix(size, mix(dock.size, slot.width * 0.94, exit), reveal);
          depth = mix(depth, 0.06, unfold);
          phoneTurn = unfold * (0.35 + 1.15 * (1 - mid / h));
          phoneForm = -(2 - Math.abs(2 - i % 4)) * unfold;
          break;
        }
      }
      const closing = layout.closing;
      if (closing.begin < end - 60 && closing.y > 150) {
        returning = range(closing.begin, end, y);
        const stretch = ease((returning - 0.28) / 0.72);
        cy = mix(cy, closing.y, returning);
        x = mix(x, w * 0.795, stretch);
        size = mix(size, closing.size, stretch);
        depth *= 1 - stretch;
      }
      // Text remains visible through the glass. Reserve the small area
      // to its right for the sculpture when it is docked on a phone.
      const cutoff = Math.max(0, y - layout.hero.bottom + dock.y + 31);
      const edge = dock.x - layout.main.left - 25;
      sectionsEl.style.clipPath =
        cutoff && !document.body.classList.contains("no-gl")
          ? `polygon(-50vw 0,${edge}px 0,${edge}px ${cutoff}px,150vw ${cutoff}px,150vw 110%,-50vw 110%)`
          : "";
    } else {
      if (sectionsEl.style.clipPath) sectionsEl.style.clipPath = "";
      // Cross between the hero controls and the About heading, then travel
      // down the left margin. The return trip is the same curve in reverse.
      const reach = gate - h * 0.62,
        depart = gate - Math.max(166, h * 0.245);
      const squeeze = range(0, reach * 0.88, y),
        cross = range(reach - 12, depart, y);
      x = mix(mix(start.x, center, squeeze), rail, cross);
      size = mix(mix(start.size, bridge, squeeze), bead, cross);
      depth = 0.52 * leaving;
      cy = mix(start.y - y * 0.39, gate - y, range(reach * 0.32, reach, y));
      if (y >= depart) {
        const stop = Math.min(
          h * 0.57,
          Math.max(105 + h * 0.255, (contact.top + contact.bottom) / 2 - end),
        );
        const anchor = mix(h * 0.53, stop, arrival);
        cy = mix(gate - depart, anchor, range(depart, depart + h * 0.6, y));
        // Enter each project heading from the clear margin, then leave
        // before the demo and gallery reach the sculpture.
        for (const orbit of orbits) {
          const slotY = orbit.top + orbit.height / 2 - y;
          if (slotY > orbitHeight * 1.36 || slotY < 126 - orbitHeight * 0.68)
            continue;
          const enter = range(orbitHeight * 0.7, orbitHeight * 1.36, slotY),
            exit = range(0, orbitHeight * 0.68, 126 - slotY);
          cy = mix(
            cy,
            Math.min(orbitHeight * 0.7, Math.max(126, slotY)),
            (1 - enter) * (1 - exit),
          );
          const inSlot =
            range(126, Math.min(228, orbit.height / 2 + 114), slotY) *
            (1 - range(orbitHeight * 0.45, orbitHeight * 0.7, slotY));
          x = mix(rail, orbit.left + orbit.width / 2, inSlot);
          size = mix(bead, Math.min(orbit.width * 0.91, h * 0.31), inSlot);
          depth = mix(0.55, 0.2, inSlot);
        }
        const position = y + cy;
        for (const s of slots) {
          const clearance = Math.min(position - s.top, s.bottom - position);
          if (clearance <= 0) continue;
          const open = ease(clearance / s.ramp);
          x = mix(rail, s.x, open);
          size = mix(bead, s.size, open);
          depth = mix(0.55, s.depth, open);
          break;
        }
      }
    }
    // Only a small stationary companion beyond the hero for reduced motion.
    if (quiet.matches) {
      if (y < start.y - start.size / 2 - 80) {
        x = start.x;
        cy = start.y - y;
        size = start.size;
      } else {
        x = compact ? dock.x : rail;
        cy = compact ? dock.y : h * 0.49;
        size = compact ? dock.size : bead;
      }
    }
    const eye = y + h * 0.48;
    const about = range(gate - h * 0.74, gate - h * 0.14, y);
    const consoleLight = range(game.top - h * 0.55, game.top + h * 0.16, eye);
    const evidence = range(lab.top - h * 0.4, lab.top + h * 0.25, eye);
    const study = range(game.bottom - h * 0.23, game.bottom + h * 0.19, eye);
    const certificates = range(
      sections.certificates.top - h * 0.24,
      sections.certificates.top + h * 0.27,
      eye,
    );
    const skills = range(
      sections.skills.top - h * 0.25,
      sections.skills.top + h * 0.38,
      eye,
    );
    Object.assign(state, {
      x,
      y: cy,
      size,
      depth,
      progress: y / end,
      form: clamp(about - arrival) + clamp(consoleLight - study) + phoneForm,
      turn:
        0.26 * about +
        0.22 * skills -
        0.48 * consoleLight +
        0.21 * evidence +
        0.22 * study -
        0.32 * certificates -
        0.14 * arrival +
        phoneTurn,
      chapter: about + skills + consoleLight + evidence + study + certificates,
      glow: 1 - leaving + arrival,
      labTop: (lab.top - y) / h,
      labEnd: (game.bottom - y) / h,
      gameTop: (game.top - y) / h,
      cool: evidence - study,
      manualWeight:
        1 - range(layout.hero.bottom - 110, layout.hero.bottom + 130, y),
    });
    restingTurn = state.turn;
    handle.style.transform =
      "translate3d(" +
      (x - size / 2) +
      "px," +
      (cy - size / 2) +
      "px,0) scale(" +
      size / start.size +
      ")";
    document.body.classList.toggle("away", y > Math.min(h * 0.085, 65));
    head.classList.toggle("on-night", y + 44 > game.top && y + 44 < game.bottom);
    progress.style.transform = "scaleX(" + state.progress + ")";
    const active = blocks.findLast((b) => sections[b.id].top < eye)?.id;
    if (active !== selected) {
      selected = active;
      const tab = links.findIndex((a) => a.hash === "#" + active);
      links.forEach((a, i) =>
        i === tab
          ? a.setAttribute("aria-current", "location")
          : a.removeAttribute("aria-current"),
      );
      glass.indicator(tab);
    }
    const shrink = range(0, h * 0.31, y);
    bar.style.translate = compact
      ? layout.barShift * (1 - shrink + returning) + "px 0"
      : "0 " + -5 * shrink + "px";
    // The optical rim flexes independently. Scaling the entire filtered
    // surface would force the browser to rasterize the text at every scale.
    head.classList.toggle("compact", shrink > 0.52);
    typography(y);
  }

  function typography(y) {
    const { h, quote: q, banner: b } = layout;
    const value = state.playing
      ? range(q.top - h * 0.89, q.bottom - h * 0.55, y)
      : 1;
    if (value !== lit) {
      lit = value;
      words.forEach((word, i) => {
        const part = clamp(value * (words.length + 2) - i);
        const pct = Math.round(part * 100) + "%";
        if (word.style.getPropertyValue("--lit") !== pct)
          word.style.setProperty("--lit", pct);
      });
      finish.style.transform =
        "scale(" + (0.94 + 0.06 * ease((value - 0.75) * 4)) + ")";
    }
    const stage = state.playing ? clamp((y + h - b.top) / (b.height + h)) : 0.5;
    if (sweep !== stage) {
      sweep = stage;
      for (let i = 0; i < 2; i++) {
        const { start, travel } = layout.tracks[i];
        lines[i].style.transform =
          "translate3d(" +
          (start + travel * (i ? stage : 1 - stage)) +
          "px,0,0)";
      }
      lines[1].style.setProperty(
        "--fill",
        Math.round(100 * (1 - clamp((stage - 0.25) * 2))) + "%",
      );
    }
  }

  function weights() {
    if (!cursor) return;
    const { x, y } = cursor;
    for (const letter of letters) {
      const r =
        Math.hypot(letter.x - x, letter.y - previous - y) / (letter.h * 1.1);
      const weight =
        r < 1
          ? String(
              Math.round(700 + 94 * (1 - r) - 116 * Math.sin(Math.PI * r) ** 2),
            )
          : "";
      if (letter.face.style.fontWeight !== weight)
        letter.face.style.fontWeight = weight;
    }
    cursor = null;
  }
  function clear() {
    cursor = null;
    for (const l of letters)
      if (l.face.style.fontWeight) l.face.style.fontWeight = "";
  }
  listen(home, "pointermove", (e) => {
    if (state.playing && previous < layout.hero.height)
      cursor = { x: e.clientX, y: e.clientY };
  });
  listen(home, "pointerdown", (e) => {
    if (state.playing) cursor = { x: e.clientX, y: e.clientY };
  });
  listen(home, "pointerleave", clear);
  listen(home, "pointerup", (e) => {
    if (e.pointerType !== "mouse") clear();
  });

  function scrolling() {
    lenis?.destroy();
    lenis = null;
    if (state.playing && wheel.matches && window.Lenis) {
      lenis = new Lenis({
        autoRaf: false,
        lerp: 0.157,
        smoothWheel: true,
        syncTouch: false,
        prevent: () => modal.open,
        // A long edit can overflow the sample. Give the editor the wheel
        // only while it can move in that direction. At its limits resume
        // the same smooth page scroll as on the rest of the panel.
        virtualScroll: ({ event, deltaY }) => {
          const el = event.target;
          if (event.type !== "wheel" || el.id !== "sample" || !deltaY)
            return true;
          const remaining = el.scrollHeight - el.clientHeight - el.scrollTop;
          const inside = deltaY < 0 ? el.scrollTop > 0 : remaining > 0.5;
          if (inside) cancelInertia();
          return !inside;
        },
      });
      lenis.on("scroll", ScrollTrigger.update);
    }
  }
  // Follow native hash and focus semantics, including keyboard skip links.
  const cancelInertia = () => {
    if (lenis?.isScrolling === "smooth") lenis.reset();
  };
  listen(document, "click", (e) => {
    if (e.target.closest("a,button")) cancelInertia();
  });
  listen(window, "keydown", cancelInertia);
  listen(window, "popstate", cancelInertia);
  listen(document, "click", (event) => {
    const link = event.target.closest("a[href^='#']");
    if (
      !lenis ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !link?.hash ||
      link.classList.contains("skip")
    )
      return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    // Focus, find-in-page or the browser can scroll a link into view between
    // wheel frames. Start each anchor from the actual viewport position.
    lenis.reset();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    const needsFocus = !target.hasAttribute("tabindex");
    if (needsFocus) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    if (needsFocus)
      target.addEventListener(
        "blur",
        () => target.removeAttribute("tabindex"),
        {
          once: true,
        },
      );
    lenis.scrollTo(target, {
      duration: 0.78,
      lerp: 0,
      easing: (t) => 1 - (1 - t) ** 3,
    });
  });
  const modalChange = new MutationObserver(() => {
    cancelInertia();
    state.invalidate?.();
  });
  modalChange.observe(modal, { attributes: true, attributeFilter: ["open"] });

  // Reveal each group once, without hiding content before JS initializes.
  let reveals;
  function phoneReveals() {
    reveals?.disconnect();
    if (!narrow.matches || !state.playing || !window.IntersectionObserver) return;
    reveals = new IntersectionObserver((entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        target.classList.add("phone-enter");
      }
    }, { rootMargin: "0px 0px -24px" });
    document.querySelectorAll(
      ".section-head, .bio, #skills .row, .lab-top, .lab-intro, .showcase .gallery, " +
      "#education article, #certificates .card, #experience article, #contact .row",
    ).forEach((el) => reveals.observe(el));
  }
  listen(narrow, "change", phoneReveals);
  function mode() {
    state.playing = !quiet.matches && !paused;
    document.body.classList.toggle("paused", !state.playing);
    phoneReveals();
    glass.enable(state.playing);
    quote.classList.toggle("lit", state.playing);
    scrolling();
    if (!state.playing) {
      entrance?.progress(1);
      clear();
      velocity = 0;
    }
    panelMotion?.revert();
    if (state.playing) {
      panelMotion = gsap.context(() => {
        for (const panel of document.querySelectorAll(
          ".experiment .demo-panel",
        )) {
          gsap.fromTo(
            panel,
            { y: 22 },
            {
              y: 0,
              force3D: true,
              ease: "none",
              scrollTrigger: {
                trigger: panel.closest(".experiment"),
                start: "top 94%",
                end: "top 59%",
                scrub: true,
              },
            },
          );
        }
      });
    }
    previous = -1;
    state.onMode?.();
  }
  state.pause = (value) => {
    paused = value;
    mode();
  };
  listen(quiet, "change", () => {
    paused = false;
    mode();
  });
  listen(wheel, "change", scrolling);
  const observer = new ResizeObserver(invalidate);
  observer.observe(document.body);
  listen(window, "resize", invalidate);
  document.fonts.ready.then(invalidate);
  ScrollTrigger.addEventListener("refresh", invalidate);
  function frame(time, delta) {
    if (document.hidden) return;
    const dt = Math.min(0.064, delta / 1000);
    if (dirty) measure();
    lenis?.raf(time * 1000);
    const y = Math.max(0, Math.min(layout.end, scrollY));
    const changed = y !== previous;
    const speed =
      previous < 0 || !state.playing ? 0 : (y - previous) / Math.max(0.001, dt);
    velocity +=
      (gsap.utils.clamp(-1, 1, speed / 2600) - velocity) *
      (1 - Math.exp(-11 * dt));
    state.velocity = velocity;
    if (changed) {
      if (previous >= 0 && previous < layout.hero.height) clear();
      compose(y);
      previous = y;
    }
    // Use the renderer's clock so the idle rotation fades into the scroll
    // motion without a second animation loop or a jump after a hidden tab.
    if (layout.phone && state.playing && y < layout.start.y) {
      phoneTime += dt;
      state.turn = restingTurn +
        (0.22 * Math.sin(phoneTime * 0.84) - 0.56 * Math.exp(-phoneTime * 3)) *
        (1 - ease(y / layout.start.y));
    }
    weights();
    glass.frame(dt, changed);
    state.render?.(dt, changed);
  }
  mode();
  measure();
  frame(0, 16);
  gsap.ticker.add(frame, false, true);
  if (
    state.playing &&
    scrollY < 5 &&
    (!location.hash || location.hash === "#home")
  ) {
    entrance = gsap
      .timeline({
        defaults: { ease: "power3.out", clearProps: "transform,opacity" },
      })
      .from(
        ".glyph b",
        {
          yPercent: 104,
          opacity: 0.16,
          rotationX: -30,
          skewX: -5,
          scaleY: 1.1,
          stagger: 0.022,
          duration: 0.78,
        },
        0,
      )
      .from(
        ".availability,#role,#degree,.intro .buttons",
        { opacity: 0.22, y: 10, stagger: 0.043, duration: 0.55 },
        0.19,
      )
      .from(".base,header", { opacity: 0.3, y: 6, duration: 0.5 }, 0.22);
  }
  listen(window, "pagehide", (e) => {
    if (e.persisted) return;
    gsap.ticker.remove(frame);
    ScrollTrigger.removeEventListener("refresh", invalidate);
    panelMotion?.revert();
    entrance?.kill();
    events.abort();
    observer.disconnect();
    reveals?.disconnect();
    modalChange.disconnect();
    glass.destroy();
    lenis?.destroy();
  });
  return state;
})();

// Let the browser lay out the name before downloading the Three.js bundle.
gsap.ticker.add(() => {
  const bundle = document.createElement("script");
  bundle.src = "sculpture.min.js";
  bundle.onerror = () => {
    document.body.classList.add("no-gl");
    $("#shape").removeAttribute("tabindex");
    $("#shape").ariaLabel = "Orange ribbed trefoil sculpture";
  };
  document.head.append(bundle);
}, true);
