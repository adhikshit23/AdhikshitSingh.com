// Bundle this entry with three.js using the commands in README.md.
import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  Curve,
  Vector3,
  TubeGeometry,
  Mesh,
  ShaderMaterial,
  Float32BufferAttribute,
} from "three";
import { createEnvironment } from "./environment.js";
const surface = document.querySelector("#environment");
const canvas = document.querySelector("#shape"),
  button = document.querySelector("#play");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function fallback() {
  document.body.classList.add("no-gl");
  canvas.removeAttribute("tabindex");
  canvas.ariaLabel = "Orange ribbed trefoil sculpture";
  document.querySelector(".drag").hidden = true;
  button.hidden = true;
  for (const id of ["prev", "next"]) document.getElementById(id).hidden = true;
}
async function start() {
  const simple =
    matchMedia("(max-width:760px)").matches ||
    navigator.hardwareConcurrency <= 4;
  const context = surface.getContext("webgl2", {
    alpha: false,
    antialias: !simple,
  });
  if (!context) return fallback();
  const renderer = new WebGLRenderer({
    canvas: surface,
    context,
    alpha: false,
    antialias: !simple,
  });
  const camera = new OrthographicCamera(-4, 4, 4, -4, 0.1, 30);
  camera.position.z = 12;
  const scene = new Scene();
  // Give input and layout a turn between context creation and geometry baking.
  if (window.scheduler?.yield) await window.scheduler.yield();
  class Sculpture extends Curve {
    constructor(index) {
      super();
      this.index = index;
    }
    getPoint(u, v = new Vector3()) {
      const t = u * 2 * Math.PI;
      if (this.index === 1) {
        const r = 2.35 + 0.44 * Math.cos(5 * t);
        return v.set(r * Math.cos(t), r * Math.sin(t), 1.34 * Math.sin(5 * t));
      }
      if (this.index === 2) {
        const r = 2.15 + 0.84 * Math.cos(3 * t);
        return v.set(
          r * Math.cos(2 * t),
          r * Math.sin(2 * t),
          1.15 * Math.sin(3 * t),
        );
      }
      return v.set(
        Math.sin(t) + 2 * Math.sin(2 * t),
        Math.cos(t) - 2 * Math.cos(2 * t),
        -1.14 * Math.sin(3 * t),
      );
    }
  }
  // Analytic lighting across the fine ridges keeps geometry light on mobile.
  const names = ["Trefoil", "Ripple", "Orbit"];
  const shapes = names.map(
    (_, i) =>
      new TubeGeometry(
        new Sculpture(i),
        simple ? 224 : 400,
        [0.8, 0.78, 0.69][i],
        simple ? 24 : 48,
        true,
      ),
  );
  // Bake a soft contact shadow once, sampling neighbouring turns of the tube.
  for (const shape of shapes) {
    const { path, radius } = shape.parameters,
      centers = path.getSpacedPoints(simple ? 26 : 44);
    const { position, normal } = shape.attributes,
      occlusion = new Float32Array(position.count);
    for (let i = 0; i < position.count; i++) {
      let shadow = 0;
      for (const v of centers) {
        const x = v.x - position.getX(i),
          y = v.y - position.getY(i),
          z = v.z - position.getZ(i);
        const face =
          x * normal.getX(i) + y * normal.getY(i) + z * normal.getZ(i);
        if (face > 0)
          shadow = Math.max(
            shadow,
            (face * radius) / (x * x + y * y + z * z + 0.01),
          );
      }
      occlusion[i] = Math.min(0.85, shadow);
    }
    shape.setAttribute("occlusion", new Float32BufferAttribute(occlusion, 1));
  }
  const geo = shapes[0].clone();
  const uniforms = {
    blend: { value: 0 },
    clock: { value: 0 },
    lightMode: { value: 0 },
  };
  const sky = createEnvironment(uniforms.clock, simple),
    u = sky.uniforms;
  scene.add(sky.mesh);
  function pair(from, to) {
    geo.setAttribute("position", shapes[from].attributes.position);
    geo.setAttribute("normal", shapes[from].attributes.normal);
    geo.setAttribute("destination", shapes[to].attributes.position);
    geo.setAttribute("endNormal", shapes[to].attributes.normal);
    geo.setAttribute("occlusion", shapes[from].attributes.occlusion);
    geo.setAttribute("endOcclusion", shapes[to].attributes.occlusion);
  }
  pair(0, 0);
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: `
      attribute vec3 destination,endNormal;
      attribute float occlusion,endOcclusion;
      varying float shadow;
      uniform float blend;
      varying vec3 N,P;
      varying float along;
      void main(){
        float t=smoothstep(0.,.83,blend-.085*(1.-cos(uv.x*6.2831853)));
        N=normalMatrix*mix(normal,endNormal,t);
        shadow=mix(occlusion,endOcclusion,t);
        vec3 point=mix(position,destination,t);
        P=(modelViewMatrix*vec4(point,1.)).xyz;
        along=uv.x;
        gl_Position=projectionMatrix*vec4(P,1.);
      }`,
    fragmentShader: `
      uniform float clock,lightMode;
      varying float shadow;
      varying vec3 N,P;
      varying float along;
      void main(){
        vec3 n=normalize(N);
        vec3 light=normalize(vec3(-.54+.25*sin(clock*.7),.84,.48));
        float phase=along*212.-clock*.18;
        float fade=1.-smoothstep(.22,.7,fwidth(phase));
        float wave=cos(phase*6.2831853);
        float groove=pow(.5+.5*wave,3.);
        float shade=clamp(.54+.44*dot(n,light)+.09*(P.z+12.)-.09*max(0.,1.-length(P.xy)),0.,1.);
        vec3 col=mix(vec3(.48,.055,.013),vec3(1.,.235,.04),smoothstep(.0,.55,shade));
        col=mix(col,vec3(1.,.485,.205),pow(shade,3.));
        float glint=pow(max(dot(n,normalize(light+vec3(0.,0.,1.))),0.),12.);
        col+=vec3(.12,.23,.21)*glint*glint;
        col*=1.-.45*mix(.31,groove,fade);
        col+=vec3(.18,.117,.055)*fade*pow(.5+.5*sin(phase*6.2831853),4.);
        col*=1.-shadow*vec3(.71,.93,.93);
        col+=mix(vec3(.35,.27,.2),vec3(.35,.44,.58),lightMode)*pow(1.-abs(n.z),2.6);
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const knot = new Mesh(geo, material);
  scene.add(knot);
  await renderer.compileAsync(scene, camera);
  let playing = !reduced.matches,
    visible = false,
    last = 0,
    frame = 0,
    time = 0;
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    drag;
  let index = 0,
    target = 0,
    transition = 1,
    px = 0,
    py = 0,
    tiltX = 0,
    tiltY = 0;
  const label = document.querySelector("#figure");
  function switchShape(direction) {
    target = (target + direction + names.length) % names.length;
    label.textContent = "Fig. 0" + (target + 1) + "  /  " + names[target];
    canvas.ariaLabel =
      "Orange " +
      names[target] +
      " sculpture. Drag or use arrow keys to rotate.";
    if (!reduced.matches)
      label.animate(
        [
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 390 },
      );
    request();
  }
  for (const [id, dir] of [
    ["prev", -1],
    ["next", 1],
  ]) {
    const control = document.getElementById(id);
    control.hidden = false;
    control.onclick = () => switchShape(dir);
  }
  // Track the pointer gently without taking over page scrolling.

  let w = 0,
    h = 0,
    dpr = 1,
    slow = 0,
    fast = 0,
    autoShape = 0,
    heat = 0,
    burst = 0,
    entry = playing && !scrollY ? 0 : 1;
  let vx = 0,
    vy = 0,
    lastMove = 0,
    goalX = 0,
    goalY = 0,
    scrollAngle = 0;
  const events = new AbortController();
  const listen = (el, name, fn) =>
    el.addEventListener(name, fn, { signal: events.signal });
  listen(document, "pointermove", (e) => {
    if (!playing || drag) return;
    goalX = e.clientX / w - 0.5;
    goalY = e.clientY / h - 0.5;
    burst = Math.min(1, Math.hypot(e.movementX, e.movementY) * 0.025);
  });
  listen(document, "pointerdown", (e) => {
    if (e.pointerType === "touch" && playing) {
      goalX = e.clientX / w - 0.5;
      goalY = e.clientY / h - 0.5;
      burst = 1;
    }
  });
  listen(document, "pointerleave", () => {
    goalX = goalY = 0;
  });
  listen(document, "integrity", (e) => {
    heat = Number(e.detail);
    request();
  });
  journey.refresh = () => {
    if (autoShape !== journey.form) {
      autoShape = journey.form;
      if (playing && autoShape !== target) switchShape(autoShape - target);
    }
    request();
  };
  const themeObserver = new MutationObserver(request);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  const modalObserver = new MutationObserver(request);
  modalObserver.observe(document.querySelector("dialog"), {
    attributes: true,
    attributeFilter: ["open"],
  });
  function resize() {
    w = surface.clientWidth;
    h = surface.clientHeight;
    dpr = Math.min(
      devicePixelRatio,
      simple ? 1.25 : 1.6,
      Math.sqrt(2450000 / (w * h)),
    );
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    u.aspect.value = w / h;
    request();
  }
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(surface);
  resize();
  function frameScene(dt, ease) {
    const j = journey;
    // Reframe the existing camera instead of moving or resizing the canvas.
    entry = playing ? Math.min(1, entry + dt * 1.2) : 1;
    const zoom = 1 - 0.38 * (1 - entry) ** 3;
    const units = 8.18 / (Math.max(1, j.size) * zoom);
    camera.left = -j.x * units;
    camera.right = (w - j.x) * units;
    camera.top = j.y * units;
    camera.bottom = (j.y - h) * units;
    camera.updateProjectionMatrix();
    const dark = Number(document.documentElement.dataset.theme === "dark");
    u.night.value = dark;
    uniforms.lightMode.value =
      j.labTop < 0.5 && j.labEnd > 0.5 ? 1 : dark * 0.5;
    u.phase.value = j.progress;
    u.glow.value = j.glow;
    u.chapter.value +=
      (j.chapter - u.chapter.value) * (playing ? ease * 0.45 : 1);
    u.anchor.value.set(j.x / w, j.y / h, j.size / h);
    u.zones.value.set(j.gameTop, j.labTop, j.labEnd);
    if (playing) {
      scrollAngle += (j.progress * 3 - scrollAngle) * ease;
      px += (goalX - px) * ease * 0.6;
      py += (goalY - py) * ease * 0.6;
      u.pointer.value.set(px, py);
      u.velocity.value +=
        (Math.max(burst, j.velocity) - u.velocity.value) * ease;
      j.velocity *= 1 - ease;
      burst *= 1 - ease;
    }
    u.alertness.value += (heat - u.alertness.value) * (playing ? ease : 1);
    // Use sustained frame pressure, never a single long frame, to change resolution.
    if (playing && entry === 1) {
      slow = dt > 0.024 ? slow + 1 : Math.max(0, slow - 1);
      fast = dt < 0.019 ? fast + 1 : 0;
      if (slow > 28 && renderer.getPixelRatio() > 0.8) {
        renderer.setPixelRatio(Math.max(0.8, renderer.getPixelRatio() * 0.8));
        slow = 0;
      } else if (fast > 300 && renderer.getPixelRatio() < dpr) {
        renderer.setPixelRatio(Math.min(dpr, renderer.getPixelRatio() + 0.1));
        fast = 0;
      }
    }
  }
  function render(now) {
    frame = 0;
    if (
      !visible ||
      document.hidden ||
      context.isContextLost() ||
      document.querySelector("dialog").open
    )
      return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (playing && !drag) time += dt;
    const ease = 1 - Math.exp(-dt * 10);
    if (transition === 1 && index !== target) {
      pair(index, target);
      index = target;
      transition = 0;
    }
    transition = reduced.matches ? 1 : Math.min(1, transition + dt * 1.13);
    uniforms.blend.value = transition;
    uniforms.clock.value = time;
    if (playing && !drag) {
      tiltX += (py * 0.45 - tiltX) * ease * 0.45;
      tiltY += (px * 0.5 - tiltY) * ease * 0.45;
    }
    if (playing && !drag) {
      tx += vx * dt;
      ty += vy * dt;
      vx *= Math.exp(-5 * dt);
      vy *= Math.exp(-5 * dt);
    }
    frameScene(dt, ease);
    x += (tx - x) * (reduced.matches ? 1 : ease);
    y += (ty - y) * (reduced.matches ? 1 : ease);
    knot.rotation.set(
      0.1 + 0.21 * Math.sin(time * 0.45) + x + tiltX,
      -0.14 + 0.26 * Math.sin(time * 0.36) + y + tiltY,
      2.77 -
        0.6 * (1 - entry) ** 3 +
        time * 0.08 +
        scrollAngle +
        Math.sin(transition * Math.PI) * 0.48,
    );
    knot.position.y = 0.07 * Math.sin(time * 1.7);
    renderer.render(scene, camera);
    if (!surface.classList.contains("ready")) surface.classList.add("ready");
    if (
      playing ||
      transition < 1 ||
      index !== target ||
      Math.abs(tx - x) + Math.abs(ty - y) > 0.001
    )
      request();
  }
  function request() {
    if (visible && !document.hidden && !frame)
      frame = requestAnimationFrame(render);
  }
  const visibleObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  });
  visibleObserver.observe(surface);
  listen(document, "visibilitychange", request);
  listen(surface, "webglcontextlost", () => {
    surface.classList.remove("ready");
    document.body.classList.add("no-gl");
  });
  listen(surface, "webglcontextrestored", () => {
    document.body.classList.remove("no-gl");
    request();
  });
  listen(window, "pagehide", (e) => {
    if (e.persisted) return;
    events.abort();
    cancelAnimationFrame(frame);
    for (const o of [
      themeObserver,
      modalObserver,
      sizeObserver,
      visibleObserver,
    ])
      o.disconnect();
    for (const g of [...shapes, geo, sky.mesh.geometry]) g.dispose();
    material.dispose();
    sky.mesh.material.dispose();
    renderer.dispose();
  });
  function control() {
    document.body.classList.toggle("paused", !playing);
    button.innerHTML = icon(playing ? "pause" : "play");
    button.ariaLabel = (playing ? "Pause" : "Play") + " animation";
    request();
  }
  button.onclick = () => {
    playing = !playing;
    control();
  };
  reduced.onchange = () => {
    playing = !reduced.matches;
    control();
  };
  button.hidden = false;
  control();
  journey.refresh();
  canvas.onpointerdown = (e) => {
    vx = vy = 0;
    lastMove = e.timeStamp;
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    const factor = 0.009 / Math.max(0.016, (e.timeStamp - lastMove) / 1000);
    lastMove = e.timeStamp;
    vx = Math.max(-4, Math.min(4, (e.clientY - drag[1]) * factor));
    vy = Math.max(-4, Math.min(4, (e.clientX - drag[0]) * factor));
    tx += (e.clientY - drag[1]) * 0.009;
    ty += (e.clientX - drag[0]) * 0.009;
    drag = [e.clientX, e.clientY];
    request();
  };
  canvas.onlostpointercapture = (e) => {
    if (e.timeStamp - lastMove > 90) vx = vy = 0;
    drag = null;
  };
  canvas.onkeydown = (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    tx += e.key === "ArrowDown" ? 0.2 : e.key === "ArrowUp" ? -0.2 : 0;
    ty += e.key === "ArrowRight" ? 0.2 : e.key === "ArrowLeft" ? -0.2 : 0;
    request();
  };
}
if (typeof WebGL2RenderingContext === "undefined") fallback();
else
  start().catch((error) => {
    console.warn("Static artwork enabled", error);
    fallback();
  });
