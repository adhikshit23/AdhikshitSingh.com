const $ = (selector) => document.querySelector(selector);
const icons = {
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
  if (!document.startViewTransition || quiet.matches) return changeTheme();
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
$("#menu").onclick = (event) => {
  event.stopPropagation();
  const open = !$("#nav").classList.contains("open");
  menu(open);
  if (open) $("nav a").focus();
};
document.addEventListener("click", (e) => {
  if ($("#nav").classList.contains("open")) menu(false);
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
const image = (src, alt) =>
  src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">` : "";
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
function show(title, html) {
  $("#detail").innerHTML = `<h2 id="heading">${esc(title)}</h2>${html}`;
  modal.showModal();
  $("#detail").scrollTop = 0;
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
    show("Résumé", "<p>[Résumé PDF has not been added yet.]</p>");
  };

// The inline gallery and enlarged view share the same screenshot list.
function gallery(project, expanded = false) {
  return `<div class="gallery${project.terminal ? " terminal" : ""}" aria-label="${esc(project.title)} screenshots" role="group">
    ${expanded ? '<a class="screen" target="_blank" rel="noopener" aria-label="Open original screenshot in a new tab"></a>' : '<button class="screen" aria-label="Enlarge screenshot" aria-haspopup="dialog"></button>'}
    <div class="shot-controls">
      <button class="circle" aria-label="Previous screenshot">${icon("left")}</button>
      <span aria-live="polite"></span>
      <button class="circle" aria-label="Next screenshot">${icon("right")}</button>
    </div></div>`;
}
function bindGallery(container, project, index = 0, expanded = false) {
  const shots = project.screenshots,
    screen = container.querySelector(".screen");
  function update(step) {
    index = (index + step + shots.length) % shots.length;
    const shot = shots[index];
    screen.innerHTML = image(shot.src, shot.alt);
    if (expanded) screen.href = shot.src;
    container.querySelector("[aria-live]").textContent =
      `${index + 1} / ${shots.length} · ${shot.label}`;
  }
  container
    .querySelectorAll(".circle")
    .forEach((btn, i) => (btn.onclick = () => update(i ? 1 : -1)));
  const keys = expanded ? modal : container;
  keys.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      update(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  if (!expanded)
    screen.onclick = () => {
      show(project.title, gallery(project, true));
      bindGallery($("#detail .gallery"), project, index, true);
    };
  update(0);
}
function showcase(project) {
  if (project.sample) return labSection(project);
  return `<article class="showcase" id="${esc(project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}">
    ${gallery(project)}
    <div><h3>${esc(project.title)}</h3>
    ${tags(project.tech)}
    ${field("The problem", project.problem)}
    ${field("Our solution", project.solution)}
    <small>${esc(project.note)}</small>
    <div class="buttons">${project.demo ? link("Live demo", project.demo) : ""}${link("GitHub", project.github)}</div>
    </div></article>`;
}

function cards(type) {
  return (
    '<div class="cards">' +
    p[type]
      .map(
        (c, n) => `
    <button class="card" data-type="${type}" data-index="${n}" aria-haspopup="dialog">
      ${c.image ? `<span class="cover">${image(c.image, c.title + " preview")}</span>` : `<span class="seal">${icon("award")}</span>`}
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
  if (card) openDetail(card.dataset.type, Number(card.dataset.index));
};
function openDetail(type, index) {
  const c = p[type][index],
    count = p[type].length;
  show(
    c.title,
    (type === "certificates" && c.image
      ? `<a class="credential" href="${esc(c.image)}" target="_blank" rel="noopener" aria-label="Open full-size certificate in a new tab">${image(c.image, c.title)}</a>`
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
  );
  if (count > 1) {
    const move = (d) => {
      openDetail(type, (index + d + count) % count);
      document
        .querySelectorAll(".pager button")
        [d === 1 ? 1 : 0].focus({ preventScroll: true });
      if (!quiet.matches)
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
modal.onclose = () => (modal.onkeydown = null);
const sections = [
  [
    "about",
    "About me",
    `<div class="bio"><p id="summary">${esc(p.summary)}</p>${[p.bio]
      .flat()
      .map((paragraph) => `<p>${esc(paragraph)}</p>`)
      .join("")}</div>${field("Career goal", p.goal)}`,
  ],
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
  [
    "skills",
    "Skills",
    Object.entries(p.skills)
      .map(([name, list], i) =>
        row(
          icon(["code", "stack", "stack", "code", "people"][i] || "code") +
            esc(name),
          tags(list),
        ),
      )
      .join(""),
  ],
  ["projects", "Projects", p.projects.map(showcase).join("")],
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
  <section class="block pending" id="${id}"><div><span class="mono label">0${i + 1}</span><h2>${title}</h2></div><div class="content">${content}</div></section>`,
  )
  .join("");
$("#about > div").insertAdjacentHTML(
  "beforeend",
  `<figure class="portrait"><div class="photo">${p.photo ? "" : '<span class="mono">[Your photo]</span>'}</div><figcaption>${esc(p.location)}</figcaption></figure>`,
);
// Keep the full-resolution portrait out of the hero's initial download.
if (p.photo) {
  const portrait = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      entry.target.innerHTML = image(p.photo, p.name);
      portrait.disconnect();
    },
    { rootMargin: "100px" },
  );
  portrait.observe($(".photo"));
}
p.projects.forEach((project) => {
  const el = document.getElementById(
    project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  );
  bindGallery(el.querySelector(".gallery"), project);
  if (project.sample) bindLab(el, project.sample);
});
// Reveal once and mark the section nearest the reading position.
const reveal = new IntersectionObserver((entries) =>
  entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) {
      target.classList.remove("pending");
      reveal.unobserve(target);
    }
  }),
);
const blocks = [...document.querySelectorAll(".block")];
blocks.forEach((b) => reveal.observe(b));
let active;
function track() {
  const distance = root.scrollHeight - innerHeight;
  $("#progress").style.transform =
    "scaleX(" + Math.min(1, scrollY / distance) + ")";
  const current = blocks
    .filter((b) => b.getBoundingClientRect().top < innerHeight * 0.4)
    .pop();
  if (current === active) return;
  active = current;
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + active?.id) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
addEventListener("scroll", track, { passive: true });
track();
