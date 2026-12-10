const DEFAULTS = { wpm: 55, typos: false, countdown: 3 };

// Make sure the content script is present in the tab (tabs opened before
// the extension was installed won't have it yet), then send the message.
async function sendToTab(tabId, payload) {
  try {
    await chrome.tabs.sendMessage(tabId, { type: "HT_PING" });
  } catch {
    try {
      await chrome.scripting.executeScript({
        target: { tabId, allFrames: true },
        files: ["content.js"],
      });
    } catch {
      return {
        ok: false,
        error: "Chrome doesn't let extensions type on this page (chrome:// pages, the Web Store, PDFs). Open the application form and try again.",
      };
    }
  }
  try {
    await chrome.tabs.sendMessage(tabId, payload);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: "Couldn't reach the page. Reload it and try again." };
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "HT_RUN") {
    sendToTab(msg.tabId, {
      type: "HT_START",
      text: msg.text,
      settings: { ...DEFAULTS, ...msg.settings },
    }).then(sendResponse);
    return true; // async response
  }
});

// Keyboard shortcut: type the saved text straight into the focused box.
chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== "type-saved-text") return;
  if (!tab?.id) [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab?.id) return;

  const { text = "", settings = {} } = await chrome.storage.local.get(["text", "settings"]);
  if (!text.trim()) {
    await sendToTab(tab.id, { type: "HT_TOAST", message: "No saved text yet. Open Human Typer and paste your text first." });
    return;
  }
  await sendToTab(tab.id, {
    type: "HT_START",
    text,
    settings: { ...DEFAULTS, ...settings, countdown: 0 },
  });
});
