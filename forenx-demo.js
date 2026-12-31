// The sample never leaves this page. The screenshots below are from the Java app.
function evidencePanel() {
  return `<div class="demo-panel bench glass" data-state="pending">
        <div class="row"><label for="sample"><svg height="20" width="18" viewBox="0 0 18 20" aria-hidden="true" stroke="currentColor" stroke-width="1.5" fill="none"><path d="M2 1h8l6 6v12H2zM10 1v6h6M5 11h8m-8 4h5"/></svg>evidence.txt</label>
          <button id="restore" disabled><svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 2v6h6M2 8a8 8 0 1 1 1 6"/></svg>Restore</button>
        </div>
        <textarea id="sample" spellcheck="false" autocorrect="off" autocapitalize="off" aria-label="Edit sample file evidence.txt" disabled></textarea>
        <div class="hash-pair">
          <div><div class="mono">Original SHA-256</div><code id="baseline"></code></div>
          <div><div class="mono">Current SHA-256</div><code id="current"></code></div>
        </div>
        <div class="status"><span role="status" aria-live="polite">Checking…</span>
          <svg class="print" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 256 20"><path fill="currentColor"/></svg>
        </div>
      </div>`;
}

async function bindLab(section, original) {
  const text = section.querySelector("textarea"),
    restore = section.querySelector("#restore"),
    bench = section.querySelector(".bench"),
    status = section.querySelector("[role=status]");
  const encoder = new TextEncoder();
  const digest = async (value) =>
    Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", encoder.encode(value)),
      ),
      (n) => n.toString(16).padStart(2, "0"),
    ).join("");
  let revision = 0,
    baseline;
  function unavailable() {
    bench.dataset.state = "unavailable";
    status.textContent =
      "Verification unavailable. Use HTTPS or localhost in a browser with Web Crypto.";
    text.disabled = restore.disabled = true;
    section.querySelector("#current").textContent = "";
  }
  // Each bar encodes one hexadecimal digit. The text is the authoritative result.
  async function check() {
    const id = ++revision;
    try {
      const hash = await digest(text.value);
      if (id !== revision) return;
      const matches = hash === baseline;
      section.querySelector("#current").textContent = hash;
      section
        .querySelector(".print path")
        .setAttribute(
          "d",
          Array.from(
            hash,
            (digit, i) =>
              "M" + i * 4 + " 20v-" + (4 + parseInt(digit, 16)) + "h2V20z",
          ).join(""),
        );
      restore.disabled = matches;
      const state = matches ? "verified" : "tampered";
      if (bench.dataset.state !== state) {
        bench.dataset.state = state;
        status.textContent = matches ? "✓ Verified" : "⚠ Tampered";
        document.dispatchEvent(
          new CustomEvent("integrity", { detail: !matches }),
        );
      }
    } catch {
      if (id === revision) unavailable();
    }
  }
  text.value = original;
  try {
    baseline = await digest(original);
  } catch {
    return unavailable();
  }
  section.querySelector("#baseline").textContent = baseline;
  text.disabled = false;
  text.addEventListener("input", check);
  restore.onclick = () => {
    text.value = original;
    text.focus({ preventScroll: true });
    check();
  };
  await check();
}
