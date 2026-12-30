// One layout model drives both the WebGL projection and its accessible drag target.
// All scroll coordinates are measured without transforms and cached between resizes.
const journey = (() => {
  gsap.registerPlugin(ScrollTrigger);
  const home = $("#home"),
    art = $(".art"),
    handle = $("#shape"),
    header = $("header");
  const clamp = gsap.utils.clamp(0, 1),
    mix = (a, b, t) => a + (b - a) * t;
  const smooth = (x) => {
    const t = clamp(x);
    return t * t * (3 - 2 * t);
  };
  const state = {
    x: 0,
    y: 0,
    size: 1,
    form: 0,
    progress: 0,
    velocity: 0,
    chapter: 0,
    labTop: 2,
    labEnd: 3,
    gameTop: 2,
    glow: 1,
    guide: 0,
  };
  const mobile = matchMedia("(max-width:760px)");
  const rect = (el) => {
    const r = el.getBoundingClientRect();
    let top = r.top + scrollY;
    if (el.closest("#sections")) {
      top = 0;
      for (let parent = el; parent; parent = parent.offsetParent)
        top += parent.offsetTop;
    }
    return {
      x: r.x + r.width / 2,
      y: top + r.height / 2,
      top,
      width: r.width,
      height: r.height,
    };
  };
  let start,
    lab,
    dock,
    game,
    sections,
    end,
    letters = [],
    width,
    height,
    exit,
    contact,
    prevY = 0;
  const chapters = [
    "home",
    "about",
    "education",
    "skills",
    "consolevault",
    "forenx",
    "certificates",
    "experience",
    "contact",
  ];
  function measure() {
    width = root.clientWidth;
    height = innerHeight;
    if (mobile.matches) {
      const name = $("h1");
      home.style.setProperty(
        "--art-top",
        name.offsetTop +
          name.offsetHeight +
          $(".intro").offsetTop +
          art.offsetWidth * 0.49 +
          "px",
      );
    }
    start = rect(art);
    exit = mobile.matches
      ? Math.max(1, start.y - header.offsetTop - 27)
      : home.offsetHeight * 0.78;
    lab = rect($("#forenx"));
    dock = rect($(".orbit-slot"));
    game = rect($("#consolevault"));
    contact = rect($("#contact"));
    sections = chapters.map((id) => rect(document.getElementById(id)).top);
    end = Math.max(1, root.scrollHeight - height);
    letters = [...document.querySelectorAll(".glyph")].map((el) => ({
      ...rect(el),
      el: el.firstChild,
    }));
    update();
  }
  function update(trigger) {
    if (!start) return;
    const y = Math.max(scrollY, 0),
      small = mobile.matches,
      progress = clamp(y / end);
    const leave = smooth(y / exit);
    const chapter = Math.max(
      0,
      sections.filter((v) => v < y + height * 0.42).length - 1,
    );
    const labY = dock.y - y;
    const inLab =
      smooth(labY / Math.min(195, height * 0.3)) *
      smooth((height - labY) / Math.min(220, height * 0.3));
    const gap = width - $("#main").clientWidth;
    const gutter = small ? 48 : Math.min(gap * 0.43, 135);
    const dockX = small ? width - 37 : width - gap * 0.25;
    const dockY = small
      ? header.offsetTop + 27
      : height * (0.46 + 0.22 * Math.sin((y / height) * 2.2));
    const returnHome = smooth(
      (y + height - contact.top) / (contact.height + 90),
    );
    let cx = mix(start.x, dockX, leave);
    let cy = small
      ? Math.max(start.y - y, dockY)
      : mix(start.y - y * 0.32, dockY, leave);
    let size = mix(start.width, gutter, leave);
    // The desktop orbit occupies a reserved empty column above the evidence editor.
    if (!small) {
      cx = mix(cx, dock.x, inLab);
      // Move vertically only after the companion is clear of the text column.
      cy = mix(cy, labY, smooth(inLab * 5));
      size = mix(size, Math.min(dock.width, dock.height) * 0.96, inLab);
    }
    const form =
      leave < 0.48
        ? 0
        : returnHome > 0.47
          ? 0
          : chapter < 4
            ? 1
            : chapter <= 5
              ? 2
              : 1;
    Object.assign(state, {
      x: cx,
      y: cy,
      size,
      form,
      progress,
      chapter,
      guide: leave,
      labTop: (lab.top - y) / height,
      labEnd: (lab.top + lab.height - y) / height,
      gameTop: (game.top - y) / height,
      glow: 1 - leave + returnHome,
      velocity: trigger
        ? Math.min(1, Math.abs(trigger.getVelocity()) / 3100)
        : 0,
    });
    const compact = y > exit * 0.28;
    header.classList.toggle("compact", compact);
    document.body.classList.toggle("away", leave > 0.17);
    Object.assign(handle.style, {
      width: size + "px",
      transform:
        "translate3d(" + (cx - size / 2) + "px," + (cy - size / 2) + "px,0)",
    });
    if (y !== prevY) clearWeights();
    prevY = y;
    state.refresh?.();
  }
  // A fixed advance keeps the rest of the line still as the weight changes.
  function clearWeights() {
    for (const { el } of letters)
      if (el.style.fontWeight) el.style.fontWeight = "";
  }
  function weigh(e) {
    if (
      quiet.matches ||
      scrollY > exit ||
      document.body.classList.contains("paused")
    )
      return;
    const reach = letters[0].height * 1.05;
    for (const { x, y, el } of letters) {
      const r = Math.hypot(x - e.clientX, y - scrollY - e.clientY) / reach;
      el.style.fontWeight =
        r < 1
          ? String(
              Math.round(
                700 + 100 * (1 - r) - 260 * Math.sin(Math.PI * r) ** 2,
              ),
            )
          : "";
    }
  }
  home.addEventListener("pointermove", weigh);
  home.addEventListener("pointerdown", weigh);
  home.addEventListener("pointerleave", clearWeights);
  home.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse") clearWeights();
  });
  quiet.addEventListener("change", clearWeights);
  measure();
  new ResizeObserver(measure).observe(document.body);
  document.fonts.ready.then(measure);
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: update,
    onRefresh: measure,
  });
  addEventListener("resize", measure);
  // No synthetic scrolling. Hash navigation and native touch gestures remain intact.
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    if (scrollY < 5 && (!location.hash || location.hash === "#home")) {
      gsap
        .timeline({
          defaults: { ease: "power3.out", clearProps: "transform,opacity" },
        })
        .from(
          ".glyph b",
          {
            yPercent: 48,
            opacity: 0.08,
            rotate: 5,
            stagger: 0.026,
            duration: 0.67,
          },
          0.1,
        )
        .from(
          ".availability, #role, #degree, .intro .buttons",
          { opacity: 0.15, y: 14, stagger: 0.055, duration: 0.6 },
          0.28,
        )
        .from(".base,.drag,header", { opacity: 0, y: 10, duration: 0.55 }, 0.4);
    }
    gsap.from(".experiment .bench", {
      scrollTrigger: {
        trigger: ".experiment",
        start: "top 93%",
        end: "top 67%",
        scrub: true,
      },
      y: 48,
      rotateX: 8,
      transformPerspective: 1100,
      scale: 0.95,
      ease: "none",
    });
  });
  mm.add("(pointer:fine) and (prefers-reduced-motion:no-preference)", () => {
    const events = new AbortController();
    for (const el of document.querySelectorAll(
      ".glass,.pill,nav a,.bar button",
    )) {
      const magnetic = el.matches(".pill,nav a,.bar button");
      el.addEventListener(
        "pointermove",
        (e) => {
          if (document.body.classList.contains("paused")) return;
          const r = el.getBoundingClientRect(),
            x = e.clientX - r.left,
            y = e.clientY - r.top;
          el.style.setProperty("--mx", x + "px");
          el.style.setProperty("--my", y + "px");
          if (magnetic)
            gsap.to(el, {
              x: (x - r.width / 2) * 0.1,
              y: (y - r.height / 2) * 0.16,
              duration: 0.23,
              overwrite: "auto",
            });
        },
        { signal: events.signal },
      );
      if (magnetic)
        el.addEventListener(
          "pointerleave",
          () =>
            gsap.to(el, {
              x: 0,
              y: 0,
              duration: 0.48,
              ease: "back.out(2)",
              overwrite: "auto",
            }),
          { signal: events.signal },
        );
    }
    return () => events.abort();
  });
  return state;
})();

// Let the browser lay out the name and request its fonts before fetching Three.
// The rest of the page, including the demo, works independently of the GPU.
requestAnimationFrame(() =>
  requestAnimationFrame(() => {
    const bundle = document.createElement("script");
    bundle.src = "sculpture.min.js";
    bundle.onerror = () => {
      document.body.classList.add("no-gl");
      $("#shape").removeAttribute("tabindex");
      $("#shape").ariaLabel = "Orange ribbed trefoil sculpture";
    };
    document.head.append(bundle);
  }),
);
