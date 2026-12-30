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
} from "three";
const canvas = document.querySelector("#shape"),
  button = document.querySelector("#play");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function fallback() {
  canvas.style.background = "center / contain no-repeat url(trefoil.png)";
  canvas.removeAttribute("tabindex");
  canvas.ariaLabel = "Orange ribbed trefoil sculpture";
  document.querySelector(".drag").hidden = true;
  button.hidden = true;
  button.style.display = "none";
}
function start() {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const camera = new OrthographicCamera(-4, 4, 4, -4, 0.1, 30);
  camera.position.z = 12;
  const scene = new Scene();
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
      new TubeGeometry(new Sculpture(i), 400, [0.8, 0.78, 0.69][i], 48, true),
  );
  const geo = shapes[0].clone();
  const uniforms = { blend: { value: 0 }, clock: { value: 0 } };
  function pair(from, to) {
    geo.setAttribute("position", shapes[from].attributes.position);
    geo.setAttribute("normal", shapes[from].attributes.normal);
    geo.setAttribute("destination", shapes[to].attributes.position);
    geo.setAttribute("endNormal", shapes[to].attributes.normal);
  }
  pair(0, 0);
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: `
      attribute vec3 destination,endNormal;
      uniform float blend;
      varying vec3 N,P;
      varying float along;
      void main(){
        float t=smoothstep(0.,.83,blend-.085*(1.-cos(uv.x*6.2831853)));
        N=normalMatrix*mix(normal,endNormal,t);
        vec3 point=mix(position,destination,t);
        P=(modelViewMatrix*vec4(point,1.)).xyz;
        along=uv.x;
        gl_Position=projectionMatrix*vec4(P,1.);
      }`,
    fragmentShader: `
      uniform float clock;
      varying vec3 N,P;
      varying float along;
      void main(){
        vec3 n=normalize(N);
        vec3 light=normalize(vec3(-.54+.25*sin(clock*.7),.84,.48));
        float phase=along*245.-clock*.24;
        float fade=1.-smoothstep(.22,.7,fwidth(phase));
        float wave=cos(phase*6.2831853);
        float groove=pow(.5+.5*wave,3.);
        float shade=clamp(.54+.44*dot(n,light)+.09*(P.z+12.)-.09*max(0.,1.-length(P.xy)),0.,1.);
        vec3 col=mix(vec3(.35,.054,.009),vec3(1.,.225,.018),smoothstep(.0,.54,shade));
        col=mix(col,vec3(1.,.46,.16),pow(shade,3.));
        float glint=pow(max(dot(n,normalize(light+vec3(0.,0.,1.))),0.),12.);
        col+=vec3(.1,.115,.1)*glint;
        col*=1.-.45*mix(.31,groove,fade);
        col+=vec3(.18,.117,.055)*fade*pow(.5+.5*sin(phase*6.2831853),4.);
        col+=vec3(.25,.18,.12)*pow(1.-abs(n.z),3.);
        gl_FragColor=vec4(col,1.);
      }`,
  });
  const knot = new Mesh(geo, material);
  scene.add(knot);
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
  const home = document.querySelector("#home");
  home.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || drag) return;
    px = (e.clientX / innerWidth - 0.5) * 0.46;
    py = (e.clientY / innerHeight - 0.5) * 0.42;
  });
  home.addEventListener("pointerleave", () => {
    px = py = 0;
  });
  function render(now) {
    frame = 0;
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
      tiltX += (py - tiltX) * ease * 0.45;
      tiltY += (px - tiltY) * ease * 0.45;
    }
    x += (tx - x) * ease;
    y += (ty - y) * ease;
    knot.rotation.set(
      0.1 + 0.21 * Math.sin(time * 0.45) + x + tiltX,
      -0.14 + 0.26 * Math.sin(time * 0.36) + y + tiltY,
      2.77 + time * 0.095 + Math.sin(transition * Math.PI) * 0.48,
    );
    knot.position.y = 0.07 * Math.sin(time * 1.7);
    renderer.render(scene, camera);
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
  new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 1400 / w));
    renderer.setSize(w, h, false);
    const size = 4.28;
    camera.left = (-size * w) / h;
    camera.right = -camera.left;
    camera.top = size;
    camera.bottom = -size;
    camera.updateProjectionMatrix();
    request();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  }).observe(canvas);
  document.addEventListener("visibilitychange", request);
  function control() {
    home.classList.toggle("paused", !playing);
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
  control();
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    tx += (e.clientY - drag[1]) * 0.009;
    ty += (e.clientX - drag[0]) * 0.009;
    drag = [e.clientX, e.clientY];
    request();
  };
  canvas.onlostpointercapture = () => {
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
if (canvas.getContext("webgl2", { alpha: true, antialias: true })) start();
else fallback();
