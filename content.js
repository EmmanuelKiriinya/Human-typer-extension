(() => {
  // Avoid double-loading, but allow a fresh copy after the extension reloads.
  const alive = () => { try { return !!chrome.runtime?.id; } catch { return false; } };
  if (globalThis.__humanTyper?.alive?.()) return;
  globalThis.__humanTyper = { alive };

  const IS_TOP = window === window.top;
  let job = null;

  // ---------- helpers ----------
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const gauss = (mean, sd) => {
    const u = 1 - Math.random(), v = Math.random();
    return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  class Cancelled extends Error {}

  async function wait(ms, j) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (j.cancelled) throw new Cancelled(j.reason || "Stopped");
      await sleep(Math.min(40, end - Date.now()));
    }
    if (j.cancelled) throw new Cancelled(j.reason || "Stopped");
  }

  function deepActive() {
    let el = document.activeElement;
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    return el;
  }

  const INPUT_TYPES = new Set(["", "text", "search", "email", "url", "tel", "password", "number"]);
  const isField = (el) => el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA");

  function isEditable(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    if (el.tagName === "TEXTAREA") return !el.readOnly && !el.disabled;
    if (el.tagName === "INPUT") {
      const t = (el.getAttribute("type") || "").toLowerCase();
      return INPUT_TYPES.has(t) && !el.readOnly && !el.disabled;
    }
    return false;
  }

  // ---------- on-page status (isolated in a shadow root) ----------
  function overlay(kind) {
    const host = document.createElement("div");
    host.style.cssText = "all:initial;position:fixed;z-index:2147483647;pointer-events:none;" +
      (kind === "big" ? "inset:0;display:flex;align-items:center;justify-content:center;" : "right:16px;bottom:16px;");
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>
      .b{font:500 13px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;background:#1c2733;color:#f3f5f7;
         padding:9px 13px;border-radius:7px;box-shadow:0 6px 20px rgba(28,39,51,.28);max-width:320px}
      .big{font:600 15px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;background:rgba(28,39,51,.92);color:#fff;
         padding:18px 26px;border-radius:12px;text-align:center}
      .big strong{display:block;font-size:44px;line-height:1.1}
    </style><div class="${kind === "big" ? "big" : "b"}"></div>`;
    const box = root.lastElementChild;
    // Don't drop the badge inside a rich-text editor's editable <body>.
    const parent = document.body && !document.body.isContentEditable ? document.body : document.documentElement;
    parent.appendChild(host);
    return {
      text(t) { box.textContent = t; },
      html(h) { box.innerHTML = h; },
      remove() { host.remove(); },
    };
  }

  function toast(message, ms = 3000) {
    const o = overlay("small");
    o.text(message);
    setTimeout(() => o.remove(), ms);
  }

  // ---------- low-level editing ----------
  function key(el, type, k) {
    // Returns false if the page cancelled the event (like a real keypress would be blocked).
    return el.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true, composed: true }));
  }

  function fieldEdit(el, text, backspace) {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setValue = Object.getOwnPropertyDescriptor(proto, "value").set;
    const v = el.value;
    let s = el.selectionStart, e = el.selectionEnd;
    if (s == null) s = e = v.length;
    let next, caret;
    if (backspace) {
      if (s === e) { if (s === 0) return; s -= 1; }
      next = v.slice(0, s) + v.slice(e); caret = s;
    } else {
      next = v.slice(0, s) + text + v.slice(e); caret = s + text.length;
    }
    setValue.call(el, next); // native setter so React/Vue notice the change
    try { el.setSelectionRange(caret, caret); } catch {}
    el.dispatchEvent(new InputEvent("input", {
      bubbles: true, inputType: backspace ? "deleteContentBackward" : "insertText", data: backspace ? null : text,
    }));
  }

  function insert(el, text) {
    let ok = false;
    try { ok = document.execCommand("insertText", false, text); } catch {}
    if (!ok && isField(el)) fieldEdit(el, text, false);
  }

  function typeChar(el, ch) {
    if (key(el, "keydown", ch)) insert(el, ch);
    key(el, "keyup", ch);
  }

  function pressEnter(el) {
    if (key(el, "keydown", "Enter")) {
      if (isField(el)) insert(el, "\n");
      else {
        let ok = false;
        try { ok = document.execCommand("insertParagraph"); } catch {}
        if (!ok) insert(el, "\n");
      }
    }
    key(el, "keyup", "Enter");
  }

  function backspace(el) {
    if (key(el, "keydown", "Backspace")) {
      let ok = false;
      try { ok = document.execCommand("delete"); } catch {}
      if (!ok && isField(el)) fieldEdit(el, "", true);
    }
    key(el, "keyup", "Backspace");
  }

  // ---------- human timing ----------
  const NEIGHBORS = {
    q: "wa", w: "qeas", e: "wrds", r: "etdf", t: "ryfg", y: "tugh", u: "yihj", i: "uojk", o: "ipkl", p: "ol",
    a: "qwsz", s: "awedxz", d: "serfcx", f: "drtgvc", g: "ftyhbv", h: "gyujnb", j: "huikmn", k: "jiolm", l: "kop",
    z: "asx", x: "zsdc", c: "xdfv", v: "cfgb", b: "vghn", n: "bhjm", m: "njk",
  };
  function typoFor(ch) {
    const n = NEIGHBORS[ch.toLowerCase()];
    if (!n) return null;
    const w = n[Math.floor(Math.random() * n.length)];
    return ch === ch.toUpperCase() ? w.toUpperCase() : w;
  }

  function delayFor(ch, prev, wpm) {
    const base = 12000 / wpm; // ms per character (5 chars per word)
    let d = Math.max(base * 0.35, base * gauss(1, 0.35));
    if (ch === " ") d *= rand(1, 1.35);
    if (ch !== ch.toLowerCase()) d *= 1.15; // reaching for Shift
    if (/[.!?]/.test(prev)) d += rand(300, 850);
    else if (/[,;:]/.test(prev)) d += rand(100, 320);
    if (prev === "\n") d += rand(500, 1300);
    if (Math.random() < 0.015) d += rand(500, 1600); // occasional "thinking" pause
    return d;
  }

  // ---------- main ----------
  async function ensureReady(el, j, badge) {
    while (!document.hasFocus()) {
      badge.text("Paused. Come back to this tab to continue. Esc to stop.");
      await wait(250, j);
    }
    if (deepActive() !== el) {
      j.cancelled = true;
      j.reason = "Stopped: you clicked somewhere else.";
      throw new Cancelled(j.reason);
    }
  }

  async function typeText(el, text, s, j) {
    const chars = Array.from(text.replace(/\r\n?/g, "\n"));
    const singleLine = el.tagName === "INPUT";
    const badge = overlay("small");
    let prev = "";
    try {
      for (let i = 0; i < chars.length; i++) {
        let ch = chars[i];
        if (ch === "\n" && singleLine) ch = " ";
        await wait(delayFor(ch, prev, s.wpm), j);
        await ensureReady(el, j, badge);

        if (s.typos && /[a-z]/i.test(ch) && Math.random() < 0.03) {
          const wrong = typoFor(ch);
          if (wrong) {
            typeChar(el, wrong);
            await wait(rand(140, 420), j);
            await ensureReady(el, j, badge);
            backspace(el);
            await wait(rand(70, 200), j);
            await ensureReady(el, j, badge);
          }
        }

        if (ch === "\n") pressEnter(el); else typeChar(el, ch);
        prev = ch;
        badge.text(`Typing… ${Math.round(((i + 1) / chars.length) * 100)}%  ·  Esc to stop`);
      }
      badge.text("Done.");
      await sleep(1400);
    } finally {
      badge.remove();
    }
  }

  async function run(text, settings) {
    if (job) return;
    const j = (job = { cancelled: false });
    try {
      const secs = Math.max(0, Number(settings.countdown) || 0);
      if (secs > 0) {
        const big = IS_TOP ? overlay("big") : null;
        try {
          for (let n = secs; n > 0; n--) {
            big?.html(`<strong>${n}</strong>Click into the text box`);
            await wait(1000, j);
          }
        } finally { big?.remove(); }
      } else {
        await wait(300, j); // let the shortcut keys be released
      }

      const el = deepActive();
      if (document.hasFocus() && isEditable(el)) {
        await typeText(el, text, settings, j);
      } else if (IS_TOP && !(el && /^(IFRAME|FRAME)$/.test(el.tagName))) {
        toast("No text box selected. Click inside the box you want to fill, then try again.");
      }
    } catch (e) {
      if (e instanceof Cancelled) toast(j.reason || "Stopped.", 2200);
      else console.error("[Human Typer]", e);
    } finally {
      job = null;
    }
  }

  window.addEventListener("keydown", (e) => {
    if (e.isTrusted && e.key === "Escape" && job) job.cancelled = true;
  }, true);

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "HT_START") run(msg.text || "", msg.settings || {});
    else if (msg?.type === "HT_TOAST" && IS_TOP) toast(msg.message);
    sendResponse({ ok: true });
  });
})();
