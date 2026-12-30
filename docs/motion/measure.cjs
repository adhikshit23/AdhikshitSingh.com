// Local Chrome benchmark. Run from the repository root as described in README.md.
// Direct positioning isolates scene and layout work from wheel smoothing.
const { chromium } = require("playwright");

async function measure(page, label, url) {
  const idleRate = await page.evaluate(async () => {
    const tick = () => new Promise(requestAnimationFrame);
    const start = await tick();
    let now;
    for (let i = 0; i < 24; i++) now = await tick();
    return 24000 / (now - start);
  });
  await page.goto(url);
  await page.waitForSelector("#environment.ready", { timeout: 15000 });
  const client = await page.context().newCDPSession(page);
  await client.send("Performance.enable");
  const counters = async () => {
    const { metrics } = await client.send("Performance.getMetrics");
    return Object.fromEntries(metrics.map(({ name, value }) => [name, value]));
  };
  console.log(
    label,
    page.viewportSize(),
    url,
    "blank tab FPS",
    idleRate.toFixed(1),
  );
  await page.waitForTimeout(1800);
  const rows = [];
  for (const pass of ["first", "repeat"]) {
    const start = await counters();
    const result = await page.evaluate(async () => {
      const end = document.documentElement.scrollHeight - innerHeight;
      const frames = [],
        samples = 120;
      let last = await new Promise(requestAnimationFrame);
      for (let i = 1; i <= samples; i++) {
        const p = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / samples);
        window.scrollTo({ top: p * end, behavior: "instant" });
        const now = await new Promise(requestAnimationFrame);
        frames.push(now - last);
        last = now;
      }
      const total = frames.reduce((sum, n) => sum + n, 0);
      frames.sort((a, b) => a - b);
      return {
        fps: ((samples * 1000) / total).toFixed(1),
        p95ms: frames[113].toFixed(1),
        over50_5ms: frames.filter((n) => n > 50.5).length,
      };
    });
    const finish = await counters();
    const delta = (key) => finish[key] - start[key];
    rows.push({
      pass,
      ...result,
      layouts: delta("LayoutCount"),
      layoutMs: Math.round(delta("LayoutDuration") * 1000),
      scriptMs: Math.round(delta("ScriptDuration") * 1000),
      styleMs: Math.round(delta("RecalcStyleDuration") * 1000),
    });
    await page.waitForTimeout(350);
  }
  console.table(rows);
}

async function run() {
  const urls = process.argv.slice(2);
  if (!urls.length) urls.push("http://127.0.0.1:8000/");
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    console.log("Chrome", browser.version());
    for (const [width, height] of [
      [1280, 800],
      [390, 844],
    ]) {
      for (const [i, url] of urls.entries()) {
        const page = await browser.newPage({
          viewport: { width, height },
          hasTouch: width === 390,
        });
        page.on("pageerror", (error) => console.error(error.message));
        await measure(page, "Site " + (i + 1), url);
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
