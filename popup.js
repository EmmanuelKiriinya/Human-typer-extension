const DEFAULTS = { wpm: 55, typos: false, countdown: 3 };
const $ = (id) => document.getElementById(id);
const els = { text: $("text"), wpm: $("wpm"), wpmOut: $("wpmOut"), typos: $("typos"),
  countdown: $("countdown"), count: $("count"), status: $("status"), start: $("start") };

let saveTimer;
const settings = () => ({ wpm: +els.wpm.value, typos: els.typos.checked, countdown: +els.countdown.value });
const save = () => chrome.storage.local.set({ text: els.text.value, settings: settings() });
const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 250); };

function refresh() {
  const t = els.text.value.trim();
  const words = t ? t.split(/\s+/).length : 0;
  const wpm = +els.wpm.value;
  els.wpmOut.textContent = `${wpm} wpm`;
  const mins = (els.text.value.length / 5 / wpm) * 1.2; // ~20% extra for pauses
  const eta = mins < 1 ? `${Math.max(1, Math.round(mins * 60))} s` : `${Math.round(mins)} min`;
  els.count.textContent = words ? `${words} word${words === 1 ? "" : "s"} · about ${eta}` : "0 words";
  els.start.disabled = !t;
}

function status(msg) { els.status.textContent = msg || ""; }

(async function init() {
  const { text = "", settings: s = {} } = await chrome.storage.local.get(["text", "settings"]);
  const cfg = { ...DEFAULTS, ...s };
  els.text.value = text;
  els.wpm.value = cfg.wpm;
  els.typos.checked = cfg.typos;
  els.countdown.value = String(cfg.countdown);
  refresh();

  const cmds = await chrome.commands.getAll();
  const c = cmds.find((x) => x.name === "type-saved-text");
  $("shortcut").textContent = c?.shortcut || "not set";
})();

els.text.addEventListener("input", () => { refresh(); saveSoon(); });
for (const el of [els.wpm, els.typos, els.countdown]) el.addEventListener("input", () => { refresh(); saveSoon(); });

$("paste").addEventListener("click", async () => {
  try {
    els.text.value = await navigator.clipboard.readText();
    refresh(); save(); status("");
  } catch {
    status("Couldn't read the clipboard. Press Ctrl+V in the box instead.");
  }
});

$("clear").addEventListener("click", () => { els.text.value = ""; refresh(); save(); els.text.focus(); });

els.start.addEventListener("click", async () => {
  status("");
  await save();
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return status("No active tab found.");
  const res = await chrome.runtime.sendMessage({
    type: "HT_RUN", tabId: tab.id, text: els.text.value, settings: settings(),
  });
  if (res?.ok) window.close(); // focus returns to the page's text box
  else status(res?.error || "Something went wrong. Reload the page and try again.");
});
