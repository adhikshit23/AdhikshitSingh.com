// Exercise real wheel input over all four demos and the screenshot column.
// Launch fresh for each build so the first page doesn't prime the GPU cache.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

async function roundTrip(page, x) {
  await page.mouse.move(x, 406);
  const steps = await page.evaluate(() => {
    const section = document.getElementById("projects");
    scrollTo({
      top: section.getBoundingClientRect().top + scrollY - innerHeight - 50,
      behavior: "instant",
    });
    return Math.ceil((section.offsetHeight + 200) / 115);
  });
  await page.waitForTimeout(450);
  await page.evaluate(() => {
    const start = scrollY;
    const frames = [];
    let last,
      y = start,
      id,
      farthest = start;
    function sample(time) {
      const current = scrollY;
      if (last && current !== y) frames.push(time - last);
      farthest = Math.max(current, farthest);
      y = current;
      last = time;
      id = requestAnimationFrame(sample);
    }
    id = requestAnimationFrame(sample);
    window.finishRun = () => {
      cancelAnimationFrame(id);
      const bottom =
        document.getElementById("education").getBoundingClientRect().top +
        scrollY;
      const distance = farthest - start;
      frames.sort((a, b) => a - b);
      return {
        reachedEnd: farthest + innerHeight >= bottom,
        distance,
        drift: Math.abs(scrollY - start),
        movingFrames: frames.length,
        p95ms: frames[Math.ceil(frames.length * 0.95) - 1]?.toFixed(1),
        worstMs: frames.at(-1)?.toFixed(1),
        over16ms: frames.filter((ms) => ms > 1000 / 60).length,
      };
    };
  });
  for (const direction of [1, -1]) {
    for (let i = 0; i < steps; i++) {
      await page.mouse.wheel(0, direction * 115);
      await page.waitForTimeout(32);
    }
    await page.waitForTimeout(600);
  }
  const result = await page.evaluate(() => window.finishRun());
  assert(result.reachedEnd && result.drift < 4, JSON.stringify(result));
  return result;
}

async function measure(url) {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 820 },
    });
    page.on("pageerror", (error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
    await page.goto(url);
    await page.waitForSelector("#environment.ready", { timeout: 15000 });
    await page.waitForTimeout(1500);
    console.log(url, "Chrome", browser.version());
    console.table({
      first: await roundTrip(page, 900),
      galleries: await roundTrip(page, 350),
      repeat: await roundTrip(page, 900),
    });
  } finally {
    await browser.close();
  }
}
async function run() {
  const urls = process.argv.slice(2);
  if (!urls.length) urls.push("http://127.0.0.1:8000/");
  for (const url of urls) await measure(url);
}
run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
