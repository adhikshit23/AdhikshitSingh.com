const $ = (selector) => document.querySelector(selector);
const icons = {
  power: "M14 2 4 14h7l-1 8 10-12h-7l1-8Z",
  left: "M21 12H3m7-7-7 7 7 7",
  right: "M3 12h18m-7-7 7 7-7 7",
  code: "M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
  stack: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
  people:
    "M15 21v-2a6 6 0 0 0-12 0v2M13 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 3q6 3 0 7M18 14q4 1 4 7",
  award:
    "M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15l-1 7 5-3 5 3-1-7M9 9l2 2 4-4",
  arrow: "M5 19 19 5M6 5h13v13",
  down: "M12 3v18m-7-7 7 7 7-7",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  moon: "M20.5 14a9 9 0 0 1-11-11A9.3 9.3 0 1 0 20.5 14Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4",
  menu: "M3 8h18M3 16h18",
  close: "M5 5l14 14M19 5 5 19",
  pause: "M8 5v14M16 5v14",
  play: "M6 4v16l13-8Z",
};
function icon(key) {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${key === "pause" ? 3.5 : 1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const root = document.documentElement;
function theme() {
  const dark = root.dataset.theme === "dark";
  $("#theme").innerHTML = icon(dark ? "sun" : "moon");
  $("#theme").ariaLabel = "Switch to " + (dark ? "light" : "dark") + " mode";
}
theme();
function changeTheme() {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.theme = root.dataset.theme;
  } catch {}
  theme();
}
const quiet = matchMedia("(prefers-reduced-motion: reduce)");
$("#theme").onclick = () => {
  if (
    !document.startViewTransition ||
    quiet.matches ||
    document.body.classList.contains("paused")
  )
    return changeTheme();
  const box = $("#theme").getBoundingClientRect();
  root.style.setProperty(
    "--origin",
    box.x + box.width / 2 + "px " + (box.y + box.height / 2) + "px",
  );
  document.startViewTransition(changeTheme);
};
function menu(open) {
  $("#nav").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", open);
  $("#menu").innerHTML = icon(open ? "close" : "menu");
}
const compactMenu = matchMedia("(max-width: 1050px)");
compactMenu.addEventListener("change", () => {
  if ($("#nav").classList.contains("open")) menu(false);
});
$("#menu").onclick = (event) => {
  event.stopPropagation();
  const open = !$("#nav").classList.contains("open");
  menu(open);
  if (open) $("nav a").focus();
};
document.addEventListener("click", (e) => {
  if ($("#nav").classList.contains("open")) menu(false);
});
// Once keyboard focus leaves the menu, don't leave it over the page.
document.addEventListener("focusin", (e) => {
  if ($("#nav").classList.contains("open") && !e.target.closest("#nav, #menu"))
    menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#nav").classList.contains("open")) {
    menu(false);
    $("#menu").focus();
  }
});
// The profile is local, owner-edited content.
const p = profile;
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const tags = (list) =>
  '<span class="tags">' +
  list.map((t) => "<span>" + esc(t) + "</span>").join("") +
  "</span>";
const link = (name, url) =>
  url
    ? `<a class="link" href="${esc(url)}">${esc(name)} ${icon("arrow")}</a>`
    : `<small>[${esc(name)} link pending]</small> `;
// Defer offscreen previews, but request a visitor's selection immediately.
const image = (src, alt, eager = false) =>
  src
    ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="${eager ? "eager" : "lazy"}" decoding="async">`
    : "";
const row = (a, b) => `<div class="row"><h3>${a}</h3>${b}</div>`;
const field = (name, text) => `<strong>${name}</strong><p>${esc(text)}</p>`;
// The heading is read as a single name. Each glyph keeps its original advance.
$("h1").setAttribute("aria-label", p.name);
$("#name").innerHTML = p.name
  .split(" ")
  .map(
    (word) =>
      `<span class="word">${Array.from(word, (letter) => `<span class="glyph" data-letter="${esc(letter)}"><b>${esc(letter)}</b></span>`).join("")}</span>`,
  )
  .join("");
$("#availability").textContent = p.availability;
$("#role").textContent = p.role.split(" & ")[0];
$("#degree").textContent = p.education[0].degree + " Undergraduate";
$("#credit").textContent = "© " + p.name;
document.title = p.name + " — Portfolio";
const modal = $("dialog");
let dialogTrigger;
function show(title, html, source = document.activeElement) {
  const opening = !modal.open;
  if (opening) dialogTrigger = source;
  const from = opening && source?.getBoundingClientRect();
  $("#detail").innerHTML = `<h2 id="heading">${esc(title)}</h2>${html}`;
  modal.showModal();
  $("#detail").scrollTop = 0;
  if (from && !quiet.matches && !document.body.classList.contains("paused")) {
    const to = modal.getBoundingClientRect();
    const dx = from.left + from.width / 2 - to.left - to.width / 2;
    const dy = from.top + from.height / 2 - to.top - to.height / 2;
    modal.animate(
      [
        {
          opacity: 0,
          transform: `translate(${dx * 0.55}px,${dy * 0.55}px) scale(${Math.min(0.86, Math.max(0.36, from.width / to.width))})`,
        },
        { opacity: 1, transform: "none" },
      ],
      { duration: 420, easing: "cubic-bezier(.19,.82,.22,1)" },
    );
  }
}
$("#close").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    modal.close();
};
if (p.resume) $("#resume").href = p.resume;
else
  $("#resume").onclick = (e) => {
    e.preventDefault();
    show(
      "Résumé",
      "<p>[Résumé PDF has not been added yet.]</p>",
      e.currentTarget,
    );
  };

// The inline gallery and enlarged view share the same image list.
function gallery(project, expanded = false) {
  return `<div class="gallery${project.terminal ? " terminal" : ""}" aria-label="${esc(project.title)} gallery" role="group">
    ${expanded ? '<a class="screen" target="_blank" rel="noopener" aria-label="Open original image in a new tab"></a>' : '<button class="screen" aria-label="Enlarge image" aria-haspopup="dialog"></button>'}
    <div class="shot-controls">
      <button class="circle" aria-label="Previous image">${icon("left")}</button>
      <span aria-live="polite"></span>
      <button class="circle" aria-label="Next image">${icon("right")}</button>
    </div></div>`;
}
function bindGallery(container, project, index = 0, expanded = false) {
  const shots = project.screenshots,
    screen = container.querySelector(".screen");
  function update(step) {
    index = (index + step + shots.length) % shots.length;
    const shot = shots[index];
    screen.innerHTML = image(shot.src, shot.alt, expanded || step !== 0);
    if (step && matchMedia("(max-width:760px)").matches)
      screen.style.setProperty("--slide-from", step > 0 ? "12%" : "-12%");
    if (expanded) screen.href = shot.src;
    container.querySelector("[aria-live]").textContent =
      `${index + 1} / ${shots.length} · ${shot.label}`;
  }
  container
    .querySelectorAll(".circle")
    .forEach((btn, i) => (btn.onclick = () => update(i ? 1 : -1)));
  const keys = expanded ? modal : container;
  // Let the browser own vertical scroll and pinch zoom. A horizontal swipe
  // changes the frame without also opening the enlarged view or original.
  let start, swiped = false;
  screen.addEventListener("pointerdown", (event) => {
    swiped = false;
    start = null;
    if (!event.isPrimary || event.pointerType !== "touch" ||
        !matchMedia("(max-width:760px)").matches) return;
    screen.setPointerCapture(event.pointerId);
    start = event;
  });
  screen.addEventListener("pointercancel", () => { start = null; });
  screen.addEventListener("pointerup", (event) => {
    if (event.pointerId !== start?.pointerId) return;
    const dx = event.clientX - start.clientX, dy = event.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < Math.max(36, 1.5 * Math.abs(dy))) return;
    swiped = true;
    update(dx < 0 ? 1 : -1);
  });
  screen.addEventListener("click", (event) => {
    if (!swiped || !event.detail) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    swiped = false;
  }, true);
  keys.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      update(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  if (!expanded)
    screen.onclick = () => {
      show(project.title, gallery(project, true), screen);
      bindGallery($("#detail .gallery"), project, index, true);
    };
  update(0);
}
// Use the same case study layout for every project. Each demo owns its controls.
function showcase(project) {
  const id = project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const panel = project.sample
    ? evidencePanel()
    : project.rental
      ? rentalPanel(project.rental)
      : project.control
        ? hardwarePanel(project.control)
        : "";
  const action = (href, title) =>
    href
      ? `<a class="pill glass" href="${esc(href)}">${title} ${icon("arrow")}</a>`
      : "";
  return `<article id="${id}" class="lab" aria-labelledby="${id}-title">
    <div class="lab-top">
      <div>
        <div class="mono lab-label"><span></span>${esc(project.category || "Project")}</div>
        <h3 id="${id}-title">${esc(project.title)}<span>.</span></h3>
        ${tags(project.tech)}
      </div>
      <div class="orbit-slot" aria-hidden="true"></div>
    </div>
    <div class="experiment">
      <div class="lab-intro">
        ${project.headline ? `<h4>${esc(project.headline)}</h4>` : ""}
        ${project.intro ? `<p>${esc(project.intro)}</p>` : ""}
        ${project.localNote ? `<p class="local-note">${esc(project.localNote)}</p>` : ""}
        <div class="buttons">
          ${action(project.demo, "Live demo")}
          ${action(project.github, "View on GitHub")}
        </div>
      </div>
      ${panel}
    </div>
    <div class="showcase case-notes">
      ${gallery(project)}
      <div>${field("The problem", project.problem)}${field("Our solution", project.solution)}<small>${esc(project.note)}</small></div>
    </div>
  </article>`;
}

// Both hardware demos run entirely on sample inputs.
function hardwarePanel(control) {
  const cooling = control === "cooling";
  const [min, max, step, value] = cooling ? [2500, 6000, 100, 3500] : [70, 90, 1, 78];
  return `<div class="demo-panel rental hardware glass">
    <div class="row">
      <span class="rental-label">${icon(cooling ? "stack" : "power")} ${cooling ? "Custom cooling" : "Charge limiter"}</span>
      <button type="button" disabled>Reset</button>
    </div>
    <div class="rental-time">
      <label for="${control}">${cooling ? "CPU minimum" : "Battery level"} <strong></strong></label>
      <input id="${control}" type="range" min="${min}" max="${max}" value="${value}" step="${step}">
      <div class="row mono"><span>${min}${cooling ? " RPM" : "%"}</span><span>${max}${cooling ? " RPM" : "%"}</span></div>
    </div>
    <div class="row"><span>${cooling ? "CPU fan target" : "Pause at"}</span><span class="reading"></span></div>
    <div class="row"><span>${cooling ? "GPU fan target" : "Resume at"}</span><span class="reading"></span></div>
    <div class="row rental-total"><strong id="${control}-label">${cooling ? "Priority" : "Status"}</strong><output for="${control}" aria-labelledby="${control}-label"></output></div>
  </div>`;
}
function bindHardware(el) {
  const input = el.querySelector("input");
  const cooling = input.id === "cooling";
  const reset = el.querySelector("button");
  const [first, second] = el.querySelectorAll(".reading");
  const rpm = (n) => n.toLocaleString("en-US") + " RPM";
  let paused = false;
  function update() {
    const n = input.valueAsNumber;
    const label = cooling ? rpm(n) : n + "%";
    input.setAttribute("aria-valuetext", label);
    input.style.setProperty("--fill", ((n - input.min) / (input.max - input.min)) * 100 + "%");
    el.querySelector("label strong").textContent = label;
    reset.disabled = input.value === input.defaultValue;
    const output = el.querySelector("output");
    if (cooling) {
      const target = Math.max(4200, n);
      first.textContent = rpm(target);
      second.textContent = rpm(target + 300);
      output.value = n > 4200 ? "Custom minimum" : n < 4200 ? "Cooling demand" : "Equal";
    } else {
      // At 79% retain the last state, whichever direction we came from.
      if (n >= 80) paused = true;
      if (n <= 78) paused = false;
      first.textContent = "80%";
      second.textContent = "78%";
      output.value = paused ? "Paused" : "Charging";
    }
  }
  input.addEventListener("input", update);
  reset.onclick = () => {
    input.value = input.defaultValue;
    input.focus({ preventScroll: true });
    update();
  };
  update();
}

const rupees = (value) => "₹" + value.toLocaleString("en-IN");
function rentalPanel(rental) {
  const { console: system, hourly, minimum, deposit } = rental;
  return `<div class="demo-panel rental glass">
    <div class="row">
      <span class="rental-label"><svg width="22" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M8 6h8q4 0 5 5l1 6c.4 3-2 4-4 2l-3-3H9l-3 3c-2 2-4.4 1-4-2l1-6q1-5 5-5Z"/><path d="M6 11h4m-2-2v4m7-1h.2M18 10h.2"/></svg>${esc(system)} rental</span>
      <button type="button" class="reset-rental" disabled>Reset</button>
    </div>
    <div class="rental-time">
      <label for="rental-hours">Play time <strong></strong></label>
      <input id="rental-hours" type="range" min="${minimum}" max="12" value="${minimum}" step="1">
      <div class="row mono"><span>${minimum} h</span><span>12 h</span></div>
    </div>
    <div class="row"><span>Rental fee · ${rupees(hourly)}/hour</span><span class="rental-fee"></span></div>
    <div class="row"><span>Refundable deposit</span><span>${rupees(deposit)}</span></div>
    <div class="row rental-total"><strong id="rental-sum">Total upfront</strong><output for="rental-hours" aria-labelledby="rental-sum"></output></div>
  </div>`;
}

function bindRental(section, { hourly, deposit, minimum }) {
  const hours = section.querySelector("input[type=range]");
  const reset = section.querySelector(".reset-rental");
  const duration = section.querySelector(".rental-time strong");
  const fee = section.querySelector(".rental-fee");
  const total = section.querySelector("output");
  function update() {
    const time = hours.valueAsNumber;
    const fraction = (time - minimum) / (Number(hours.max) - minimum);
    hours.style.setProperty("--fill", fraction * 100 + "%");
    duration.textContent = time + (time === 1 ? " hour" : " hours");
    hours.setAttribute("aria-valuetext", duration.textContent);
    fee.textContent = rupees(time * hourly);
    total.value = rupees(time * hourly + deposit);
    reset.disabled = time === minimum;
  }
  hours.addEventListener("input", update);
  reset.onclick = () => {
    hours.value = minimum;
    hours.focus({ preventScroll: true });
    update();
  };
  update();
}

function cards(type) {
  return (
    '<div class="cards">' +
    p[type]
      .map(
        (c, n) => `
    <button class="card glass" data-type="${type}" data-index="${n}" aria-haspopup="dialog">
      ${c.image ? `<span class="cover">${image(c.thumbnail || c.image, c.title + " preview")}</span>` : `<span class="seal">${icon("award")}</span>`}
      <span class="card-title">${esc(c.title)}<i>${icon("arrow")}</i></span>
      <small>${esc(c.issuer)} · ${esc(c.date)}</small>
    </button>`,
      )
      .join("") +
    "</div>"
  );
}
$("#sections").onclick = (e) => {
  const card = e.target.closest("button.card");
  if (card) openDetail(card.dataset.type, Number(card.dataset.index), card);
};
function openDetail(type, index, source) {
  const c = p[type][index],
    count = p[type].length;
  show(
    c.title,
    (type === "certificates" && c.image
      ? `<a class="credential" href="${esc(c.image)}" target="_blank" rel="noopener" aria-label="Open full-size certificate in a new tab">${image(c.image, c.title, true)}</a>`
      : "") +
      (field("Issued by", c.issuer) +
        field("Date", c.date) +
        link(
          c.url?.includes("coursera.org/")
            ? "Verify on Coursera"
            : "Verification",
          c.url,
        ) +
        (c.image
          ? `<a class="link" href="${esc(c.image)}" target="_blank" rel="noopener">Full image ${icon("arrow")}</a>`
          : "")) +
      (count > 1
        ? `<div class="pager"><button class="circle" aria-label="Previous item">${icon("left")}</button><span class="mono" aria-live="polite">${index + 1} / ${count}</span><button class="circle" aria-label="Next item">${icon("right")}</button></div>`
        : ""),
    source,
  );
  if (count > 1) {
    const move = (d) => {
      openDetail(type, (index + d + count) % count);
      document
        .querySelectorAll(".pager button")
        [d === 1 ? 1 : 0].focus({ preventScroll: true });
      if (!quiet.matches && !document.body.classList.contains("paused"))
        $("#detail").animate(
          [
            { opacity: 0.35, translate: d * 24 + "px 0" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 350 },
        );
    };
    document
      .querySelectorAll(".pager button")
      .forEach((b, i) => (b.onclick = () => move(i ? 1 : -1)));
    modal.onkeydown = (e) => {
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
  }
}
modal.onclose = () => {
  modal.onkeydown = null;
  // Some browsers don't focus a clicked button before opening a dialog.
  // Always return to the original trigger, including after paging through it.
  if (dialogTrigger?.isConnected) dialogTrigger.focus({ preventScroll: true });
  dialogTrigger = null;
};
// Keep the quote in reading order. Its text remains selectable without motion.
const words = (line) =>
  line
    .split(" ")
    .map((word) => `<span>${esc(word)}</span>`)
    .join(" ");
const philosophy = `<figure class="philosophy">
  <figcaption class="mono">${esc(p.philosophy.label)}</figcaption>
  <blockquote>${words(p.philosophy.thought)} <strong>${words(p.philosophy.conclusion)}</strong></blockquote>
</figure>`;
const chipList = (list) =>
  `<div class="tags">${list.map((skill) => `<button class="chip glass" aria-pressed="false">${esc(skill)}</button>`).join("")}</div>`;
const sections = [
  [
    "about",
    "About me",
    `<div class="bio"><p id="summary">${esc(p.summary)}</p>${[p.bio]
      .flat()
      .map((paragraph) => `<p>${esc(paragraph)}</p>`)
      .join("")}</div>${field("Career goal", p.goal)}${philosophy}`,
  ],
  [
    "skills",
    "Skills",
    Object.entries(p.skills)
      .map(([name, list], i) =>
        row(
          icon(["code", "stack", "stack", "code", "people"][i] || "code") +
            esc(name),
          chipList(list),
        ),
      )
      .join(""),
  ],
  ["projects", "Projects", p.projects.map(showcase).join("")],
  [
    "education",
    "Education",
    p.education
      .map(
        (e) =>
          `<article>${row(esc(e.degree), e.grade ? `<strong class="grade">${esc(e.grade)}</strong>` : "")}${e.college ? `<p>${esc(e.college)}<br>${esc(e.years || "")}</p>` : ""}${e.coursework ? field("Coursework", e.coursework) : ""}</article>`,
      )
      .join(""),
  ],
  ["certificates", "Certificates", cards("certificates")],
  [
    "experience",
    "Experience & achievements",
    p.experience
      .map(
        (e) =>
          `<article>${row(esc(e.role), esc(e.dates || ""))}${e.company ? `<strong>${esc(e.company)}</strong>` : ""}<p>${esc(e.description)}</p></article>`,
      )
      .join("") +
      "<article><h3>Achievements</h3>" +
      p.achievements.map((a) => "<p>" + esc(a) + "</p>").join("") +
      "</article>",
  ],
  [
    "contact",
    "Let’s talk",
    `<p>${esc(p.contact)}</p>` +
      (p.email ? row("Email", link(p.email, "mailto:" + p.email)) : "") +
      Object.entries(p.links)
        .map(([name, url]) =>
          row(
            esc(name),
            link(
              name === "LinkedIn"
                ? p.name
                : name === "GitHub"
                  ? "@" + url.split("/").filter(Boolean).pop()
                  : name,
              url,
            ),
          ),
        )
        .join(""),
  ],
];
$("#sections").innerHTML = sections
  .map(
    ([id, title, content], i) => `
  <section class="block" id="${id}"><div class="section-head"><span class="mono label">0${i + 1}</span><h2>${title}</h2></div><div class="content">${content}</div></section>`,
  )
  .join("");
$("#projects").insertAdjacentHTML(
  "beforebegin",
  `<div class="interlude" aria-hidden="true">${p.interlude.map((line) => `<span>${esc(line)}<i>.</i></span>`).join("")}</div>`,
);
$("#contact a[href*='linkedin.com/']")?.classList.add("glass", "pill");
$("#about > div").insertAdjacentHTML(
  "beforeend",
  `<figure class="portrait"><div class="photo">${p.photo ? "" : '<span class="mono">[Your photo]</span>'}</div><figcaption>${esc(p.location)}</figcaption></figure>`,
);
// The optimized portrait loads slightly before it enters the viewport.
if (p.photo) {
  const portrait = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      entry.target.innerHTML = image(p.photoPreview || p.photo, p.name);
      portrait.disconnect();
    },
    { rootMargin: "160px" },
  );
  portrait.observe($(".photo"));
}
p.projects.forEach((project) => {
  const el = document.getElementById(
    project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  );
  bindGallery(el.querySelector(".gallery"), project);
  if (project.sample) bindLab(el, project.sample);
  if (project.rental) bindRental(el, project.rental);
  if (project.control) bindHardware(el.querySelector(".hardware"));
});

// Highlight only technologies credited by the project in profile.js.
const normalizeTech = (skill) => skill.toLowerCase().replace(/\.js$/, "");
const result = document.createElement("div");
result.className = "matches";
result.setAttribute("role", "status");
$("#skills").addEventListener("click", (event) => {
  const chip = event.target.closest(".chip");
  if (!chip) return;
  const selected = chip.getAttribute("aria-pressed") === "false";
  for (const other of document.querySelectorAll(".chip"))
    other.setAttribute("aria-pressed", String(selected && other === chip));
  const tech = normalizeTech(chip.textContent);
  const matches = [];
  for (const project of document.querySelectorAll("#projects article")) {
    for (const tag of project.querySelectorAll(".tags span")) {
      const match = selected && normalizeTech(tag.textContent) === tech;
      tag.classList.toggle("matched", match);
      if (match)
        matches.push(
          link(
            project.querySelector("h3").firstChild.textContent,
            "#" + project.id,
          ),
        );
    }
  }
  chip.closest(".row").append(result);
  result.innerHTML = !selected
    ? ""
    : matches.length
      ? "Used in " + matches.join(" ")
      : "Not listed in the featured projects.";
});
