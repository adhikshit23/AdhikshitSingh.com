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
    distanceFade: { value: 0 },
  };
  const sky = createEnvironment(uniforms.clock, simple),
    u = sky.uniforms;
  scene.add(sky.mesh);
  // Upload every pose once. Changing direction never swaps buffers or rebuilds
  // the mesh. Blend the path and tube thickness separately to avoid pinching.
  for (const [i, prefix] of [
    [1, "ripple"],
    [2, "orbit"],
  ]) {
    geo.setAttribute(prefix + "Position", shapes[i].attributes.position);
    geo.setAttribute(prefix + "Normal", shapes[i].attributes.normal);
    geo.setAttribute(prefix + "Shadow", shapes[i].attributes.occlusion);
  }
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: `
      attribute vec3 ripplePosition,rippleNormal,orbitPosition,orbitNormal;
      attribute float occlusion,rippleShadow,orbitShadow;
      varying float shadow;
      uniform float blend;
      varying vec3 N,P;
      varying float along;
      void main(){
        float u=blend-.05*(1.-cos(uv.x*6.2831853));
        float a=1.-smoothstep(0.,.90,u);
        float c=smoothstep(1.,1.90,u);
        float b=1.-a-c;
        vec3 radial=a*normal+.975*b*rippleNormal+.8625*c*orbitNormal;
        float radius=.8*a+.78*b+.69*c;
        N=normalMatrix*radial;
        shadow=dot(vec3(a,b,c),vec3(occlusion,rippleShadow,orbitShadow));
        vec3 point=position*a+ripplePosition*b+orbitPosition*c;
        point+=radial*(radius/max(.35,length(radial))-.8);
        P=(modelViewMatrix*vec4(point,1.)).xyz;
        along=uv.x;
        gl_Position=projectionMatrix*vec4(P,1.);
      }`,
    fragmentShader: `
      uniform float clock,lightMode,distanceFade;
      varying float shadow;
      varying vec3 N,P;
      varying float along;
      void main(){
        vec3 n=normalize(N);
        vec3 light=normalize(vec3(-.54+.25*sin(clock*.7),.84,.48));
        float phase=along*212.-clock*.034;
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
        gl_FragColor=vec4(mix(col,vec3(.52,.38,.37),distanceFade*.24),1.);
      }`,
  });
  const knot = new Mesh(geo, material);
  scene.add(knot);
  await renderer.compileAsync(scene, camera);
  const label = document.querySelector("#figure"),
    j = journey;
  const events = new AbortController();
  const listen = (el, name, fn) =>
    el.addEventListener(name, fn, { signal: events.signal });
  let w,
    h,
    cap,
    slow = 0,
    fast = 0,
    dirty = true,
    clock = 0,
    entry = j.playing && scrollY < 10 ? 0 : 1;
  let tx = 0,
    ty = 0,
    x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    drag,
    mouseX = 0,
    mouseY = 0,
    burst = 0;
  let manual = 0,
    chosen = false,
    from = 0,
    elapsed = 1,
    previous = -1;
  let heat = Number(
    document.querySelector(".bench")?.dataset.state === "tampered",
  );
  const request = () => (dirty = true);
  j.invalidate = request;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const ease = (t) => t * t * (3 - 2 * t);
  function resize() {
    w = surface.clientWidth;
    h = surface.clientHeight;
    if (!w || !h) return;
    cap = Math.min(
      devicePixelRatio,
      simple ? 1.25 : 1.6,
      Math.sqrt(2200000 / (w * h)),
    );
    renderer.setPixelRatio(cap);
    renderer.setSize(w, h, false);
    u.aspect.value = w / h;
    request();
  }
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(surface);
  resize();
  const themeObserver = new MutationObserver(request);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  function quality(dt) {
    // Resolution changes use seconds of sustained load, independent of refresh rate.
    slow = clamp(slow + (dt > 0.024 ? dt : -dt), 0, 0.8);
    fast = dt < 0.018 ? fast + dt : 0;
    const ratio = renderer.getPixelRatio();
    if (slow > 0.72 && ratio > 0.83) {
      renderer.setPixelRatio(Math.max(0.82, ratio * 0.82));
      slow = 0;
    } else if (fast > 6 && ratio < cap) {
      renderer.setPixelRatio(Math.min(cap, ratio + 0.1));
      fast = 0;
    }
  }
  function describe(n) {
    if (n === previous) return;
    previous = n;
    label.textContent = "Fig. 0" + (n + 1) + "  /  " + names[n];
    canvas.ariaLabel =
      "Orange " + names[n] + " sculpture. Drag or use arrow keys to rotate.";
  }
  for (const [id, direction] of [
    ["prev", -1],
    ["next", 1],
  ]) {
    const control = document.getElementById(id);
    control.hidden = false;
    control.onclick = () => {
      chosen = true;
      from = uniforms.blend.value;
      manual =
        (Math.max(0, previous) + direction + names.length) % names.length;
      elapsed = j.playing ? 0.001 : 1;
      describe(manual);
      request();
    };
  }
  function control() {
    const playing = j.playing || optIn;
    button.innerHTML = icon(playing ? "pause" : "play");
    button.ariaLabel = (playing ? "Pause" : "Play") + " animation";
    if (!playing) {
      vx = vy = burst = 0;
      entry = elapsed = 1;
    }
    request();
  }
  let optIn = false;
  button.hidden = false;
  button.onclick = () => {
    if (reduced.matches) {
      optIn = !optIn;
      control();
    } else j.pause(j.playing);
  };
  j.onMode = () => {
    optIn = false;
    control();
  };
  control();

  listen(document, "integrity", (e) => {
    heat = Number(e.detail);
    request();
  });
  listen(document, "pointermove", (e) => {
    if (!j.playing || drag || e.pointerType === "touch") return;
    mouseX = e.clientX / w - 0.5;
    mouseY = e.clientY / h - 0.5;
    burst = Math.max(
      burst,
      Math.min(1, Math.hypot(e.movementX, e.movementY) * 0.025),
    );
  });
  listen(document, "pointerdown", (e) => {
    if (!j.playing) return;
    mouseX = e.clientX / w - 0.5;
    mouseY = e.clientY / h - 0.5;
    u.ripple.value.set(e.clientX / w, e.clientY / h, 0);
  });
  listen(document, "pointerleave", () => (mouseX = mouseY = 0));
  listen(canvas, "pointerdown", (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    vx = vy = 0;
    canvas.setPointerCapture(e.pointerId);
    drag = e;
  });
  listen(canvas, "pointermove", (e) => {
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dt = Math.max(0.005, (e.timeStamp - drag.timeStamp) / 1000);
    const dx = (e.clientY - drag.clientY) * 0.007,
      dy = (e.clientX - drag.clientX) * 0.007;
    tx += dx;
    ty += dy;
    vx = clamp(dx / dt, -2.7, 2.7);
    vy = clamp(dy / dt, -2.7, 2.7);
    drag = e;
    request();
  });
  listen(canvas, "lostpointercapture", (e) => {
    if (drag && e.timeStamp - drag.timeStamp > 75) vx = vy = 0;
    drag = null;
  });
  listen(canvas, "keydown", (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    tx += e.key === "ArrowDown" ? 0.2 : e.key === "ArrowUp" ? -0.2 : 0;
    ty += e.key === "ArrowRight" ? 0.2 : e.key === "ArrowLeft" ? -0.2 : 0;
    request();
  });
  listen(surface, "webglcontextlost", () => {
    surface.classList.remove("ready");
    document.body.classList.add("no-gl");
  });
  listen(surface, "webglcontextrestored", () => {
    document.body.classList.remove("no-gl");
    request();
  });
  const dialog = document.querySelector("dialog");
  j.render = (dt, changed) => {
    const playing = j.playing || optIn;
    if (!dirty && !playing && !changed) return;
    if (!w || !h || dialog.open || context.isContextLost()) return;
    dirty = false;
    if (playing) {
      clock += dt * (1 + 0.29 * Math.abs(j.velocity));
      entry = Math.min(1, entry + dt * 1.38);
      elapsed = Math.min(1, elapsed + dt * 1.65);
      u.pointer.value.x +=
        (mouseX - u.pointer.value.x) * (1 - Math.exp(-5 * dt));
      u.pointer.value.y +=
        (mouseY - u.pointer.value.y) * (1 - Math.exp(-5 * dt));
      u.ripple.value.z += dt;
      u.velocity.value +=
        (burst + Math.abs(j.velocity) - u.velocity.value) *
        (1 - Math.exp(-9 * dt));
      burst *= Math.exp(-7 * dt);
      if (!drag) {
        const friction = Math.exp(-8 * dt);
        tx += (vx * (1 - friction)) / 8;
        ty += (vy * (1 - friction)) / 8;
        vx *= friction;
        vy *= friction;
      }
      if (entry === 1) quality(dt);
    }
    const response = playing ? 1 - Math.exp(-dt * (drag ? 34 : 16)) : 1;
    x += (tx - x) * response;
    y += (ty - y) * response;
    const dark = Number(document.documentElement.dataset.theme === "dark");
    u.night.value = dark;
    uniforms.clock.value = clock;
    uniforms.lightMode.value = dark * 0.34 + (1 - dark * 0.34) * j.cool;
    uniforms.distanceFade.value = j.depth;
    u.phase.value = j.progress;
    u.glow.value = j.glow;
    u.chapter.value = j.chapter;
    u.anchor.value.set(j.x / w, j.y / h, j.size / h);
    u.zones.value.set(j.gameTop, j.labTop, j.labEnd);
    u.alertness.value +=
      (heat - u.alertness.value) * (playing ? 1 - Math.exp(-9 * dt) : 1);

    // Travel is reversible even in the middle of a morph. The visitor's
    // manually selected pose blends into the first automatic destination.
    const selection = from + (manual - from) * ease(elapsed);
    const form = reduced.matches
      ? selection
      : j.form + (chosen ? j.manualWeight : 0) * (selection - j.form);
    const value = clamp(form, 0, 2);
    uniforms.blend.value = value;
    if (elapsed === 1) describe(Math.round(value));
    const zoom = 1 - 0.15 * (1 - entry) ** 3;
    const units = 8.18 / (Math.max(1, j.size) * zoom);
    camera.left = -j.x * units;
    camera.right = (w - j.x) * units;
    camera.top = j.y * units;
    camera.bottom = (j.y - h) * units;
    camera.updateProjectionMatrix();
    // Angle is bounded. Idle light may drift, but the object cannot spin away.
    knot.rotation.set(
      0.16 +
        x +
        0.036 * Math.sin(clock * 0.39) +
        u.pointer.value.y * 0.08 +
        j.turn * 0.27,
      -0.09 +
        y +
        0.041 * Math.sin(clock * 0.32) +
        u.pointer.value.x * 0.1 -
        j.turn * 0.21,
      2.91 + j.turn + 0.026 * Math.sin(clock * 0.27) - 0.09 * (1 - entry) ** 3,
    );
    renderer.render(scene, camera);
    if (!surface.classList.contains("ready")) surface.classList.add("ready");
  };
  listen(window, "pagehide", (e) => {
    if (e.persisted) return;
    events.abort();
    j.render = null;
    sizeObserver.disconnect();
    themeObserver.disconnect();
    for (const g of [...shapes, geo, sky.mesh.geometry]) g.dispose();
    material.dispose();
    sky.mesh.material.dispose();
    renderer.dispose();
  });
}
if (typeof WebGL2RenderingContext === "undefined") fallback();
else
  start().catch((error) => {
    console.warn("Static artwork enabled", error);
    fallback();
  });
