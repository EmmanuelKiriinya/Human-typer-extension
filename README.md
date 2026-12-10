# Human Typer

A Chrome extension (Manifest V3) that types your text into any text box one character at a time, the way a person would. Keystroke timing varies, it pauses after punctuation and at new lines, it stops now and then as if thinking, and it can make and correct the odd typo.

You paste the finished text into the extension once. Then you click into a text box on any web page and start typing from the popup or with a keyboard shortcut.

---

## Contents

- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
- [Updating and uninstalling](#updating-and-uninstalling)
- [Usage](#usage)
- [Settings](#settings)
- [Keyboard shortcut](#keyboard-shortcut)
- [Compatibility](#compatibility)
- [Permissions](#permissions)
- [Privacy](#privacy)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Development](#development)
- [Troubleshooting](#troubleshooting)
- [Known limitations](#known-limitations)
- [License](#license)

---

## Features

- **Human-like timing.** Each keystroke delay is drawn from a normal distribution around your chosen speed. Spaces and capital letters take slightly longer.
- **Natural pauses.**
  - 300–850 ms after `.`, `!` or `?`
  - 100–320 ms after `,`, `;` or `:`
  - 500–1300 ms after a line break
  - an occasional 0.5–1.6 s "thinking" pause (about 1.5% of keystrokes)
- **Optional typos.** About 3% of letters are mistyped as a neighbouring QWERTY key, then deleted with Backspace and retyped correctly.
- **Two ways to start.** Use the popup, which has a countdown, or a global shortcut (`Alt+Shift+Y` by default) that starts right away.
- **Safe stopping.** Press `Esc` to stop. Typing also stops if focus moves to another element, and it pauses while the tab is in the background.
- **On-page status.** A small badge in the bottom-right corner shows progress (`Typing… 42%`). It sits in a shadow root, so page styles can't affect it.
- **Saved between sessions.** Your text and settings are kept in local extension storage.
- **Light and dark popup.** The popup follows your system colour scheme.

---

## Requirements

| Requirement | Details |
|---|---|
| Browser | Google Chrome **88 or newer** (Manifest V3). Other Chromium browsers such as Microsoft Edge, Brave, Opera and Vivaldi should also work, but they haven't been tested. |
| OS | Windows, macOS, Linux or ChromeOS |
| Build tools | None. This is plain JavaScript with no dependencies, no `npm install` and no build step. |

---

## Installation

The extension isn't on the Chrome Web Store, so you load it as an **unpacked extension**. It takes about a minute.

### 1. Get the files

Put the `human-typer` folder somewhere permanent, for example:

- Windows: `C:\Users\<you>\Documents\human-typer`
- macOS/Linux: `~/Documents/human-typer`

If you were given `human-typer.zip`, unzip it to that location first.

> **Important:** Chrome loads the extension directly from this folder every time it starts. If you move, rename or delete the folder, the extension stops working.

Make sure you choose the folder that **directly contains `manifest.json`**. The folder should look like this:

```
human-typer/
├── manifest.json
├── background.js
├── content.js
├── popup.html
├── popup.js
└── icons/
```

If you unzipped into an extra wrapper folder (`human-typer/human-typer/manifest.json`), select the inner one.

### 2. Turn on Developer mode

1. Open `chrome://extensions` in the address bar.
2. Turn on **Developer mode** with the switch in the top-right corner.

(In Edge, go to `edge://extensions` and use the **Developer mode** switch in the left sidebar.)

### 3. Load the extension

1. Click **Load unpacked**.
2. Select the `human-typer` folder that contains `manifest.json`.
3. A **Human Typer** card appears in the list. Make sure its switch is on.

### 4. Pin it to the toolbar (recommended)

1. Click the puzzle-piece (**Extensions**) icon in the Chrome toolbar.
2. Click the pin icon next to **Human Typer**.

### 5. Check the shortcut

Open `chrome://extensions/shortcuts` and confirm that **Type the saved text into the focused text box** is set to `Alt+Shift+Y`. If another extension already uses that combination, Chrome leaves it blank, and you can set your own (see [Keyboard shortcut](#keyboard-shortcut)).

### 6. Reload open tabs (optional)

Tabs that were open before you installed the extension don't have its page script yet. The extension injects it automatically the first time you use it on such a tab, so this usually isn't a problem. If a page doesn't respond, reload it once.

---

## Updating and uninstalling

**To update:** replace the files in the folder with the new version, then click the **reload** icon (↻) on the Human Typer card at `chrome://extensions`. Reload any tabs you want to use it in.

**To uninstall:** click **Remove** on the Human Typer card at `chrome://extensions`, then delete the folder. Removing the extension also deletes the text and settings it saved.

---

## Usage

### Option A: from the popup

1. On the web page, **click inside the text box** you want to fill.
2. Click the **Human Typer** icon in the toolbar.
3. Paste your text into the box, or click **Paste clipboard**.
4. Adjust speed, typos and countdown if you want.
5. Click **Start typing**.

The popup closes, a large countdown appears on the page, and typing starts in the box you clicked. Use the countdown to click back into the box if focus moved.

Under the text area, the popup shows the word count and a rough time estimate. The estimate adds about 20% for pauses.

### Option B: with the keyboard shortcut (fastest)

1. Paste your text into the popup once. It's saved automatically.
2. On any page, click into a text box.
3. Press **`Alt+Shift+Y`**.

Typing starts after a short delay of about 0.3 s, so your fingers have time to leave the shortcut keys. There is no countdown. The shortcut uses the speed and typo settings saved in the popup.

### Stopping, pausing and resuming

| Action | Result |
|---|---|
| Press **`Esc`** on the page | Typing stops immediately. |
| Click into a different field or element | Typing stops with the message *"Stopped: you clicked somewhere else."* |
| Switch to another tab or window | Typing **pauses**. The badge says *"Paused. Come back to this tab to continue."* It picks up where it left off when you return. |

Whatever was already typed stays in the box. To finish the rest, delete it and start again, or trim the text in the popup to the part that's left.

### Popup buttons

- **Paste clipboard:** replaces the text area's contents with your clipboard. If Chrome refuses clipboard access, click in the text area and press `Ctrl+V` (`Cmd+V` on macOS).
- **Clear:** empties the text area and removes the saved text.

---

## Settings

All settings save automatically and are shared by the popup and the shortcut.

| Setting | Range | Default | Notes |
|---|---|---|---|
| **Speed** | 20–120 wpm, in steps of 5 | 55 wpm | Calculated as 5 characters per word. 45–65 wpm looks natural for most people. The actual average is a little lower because of the pauses. |
| **Make and fix occasional typos** | on/off | off | About 3% of letters (a–z only) are mistyped as an adjacent key, deleted and corrected. Capitalisation is kept. |
| **Countdown before typing** | 2, 3 or 5 s | 3 s | Applies to the popup only. The shortcut always starts straight away. |

---

## Keyboard shortcut

The default is `Alt+Shift+Y` on every platform, including macOS (`Option+Shift+Y`).

To change it:

1. Go to `chrome://extensions/shortcuts`.
2. Find **Human Typer → Type the saved text into the focused text box**.
3. Click the pencil icon and press your new key combination.

The popup's footer always shows the shortcut that's currently set, or *"not set"* if there isn't one.

---

## Compatibility

**Supported fields:**

- `<textarea>`
- `<input>` fields of type `text`, `search`, `email`, `url`, `tel`, `password`, `number`, or with no type
- `contenteditable` elements and most rich-text editors
- Fields inside **iframes** (the content script runs in all frames, including `about:blank` frames)
- Fields inside **open shadow DOM**
- Framework-controlled inputs in **React, Vue, Angular** and similar. The value is set through the native setter, and a real `input` event is fired so the framework registers the change.

This covers most job-application portals, such as Greenhouse, Lever and Workday-style forms.

**Behaviour notes:**

- In single-line `<input>` fields, line breaks become spaces.
- Windows line endings (`\r\n`) are normalised to `\n`.
- Disabled and read-only fields are ignored.
- If a page cancels a `keydown` event, that character isn't inserted, just as with a real keyboard.

---

## Permissions

These are the permissions in `manifest.json` and what each one is used for:

| Permission | Why it's needed |
|---|---|
| `storage` | Saves your text and settings locally. |
| `scripting` | Injects the typing script into tabs that were open before the extension was installed. |
| `activeTab` | Reaches the tab you're using when you click the popup or press the shortcut. |
| `clipboardRead` | Powers the **Paste clipboard** button. |
| `host_permissions: <all_urls>` | Lets the content script run on any site, since application forms can be on any domain. |

---

## Privacy

- Your text is stored only in `chrome.storage.local`, on your own machine.
- The extension makes **no network requests**. There's no analytics, telemetry or remote server.
- Use **Clear** in the popup, or remove the extension, to delete the saved text.

---

## How it works

```
┌──────────────┐  HT_RUN    ┌────────────────┐  HT_START   ┌──────────────────┐
│  popup.js    │──────────► │ background.js  │───────────► │ content.js       │
│ (UI, storage)│            │ (service       │             │ (runs in every   │
└──────────────┘            │  worker)       │             │  frame of page)  │
                            │                │◄── command  └──────────────────┘
       Alt+Shift+Y ───────► │ reads storage  │   shortcut
                            └────────────────┘
```

1. **`popup.js`** saves the text and settings to `chrome.storage.local` and sends an `HT_RUN` message with the active tab's ID to the background worker.
2. **`background.js`** pings the tab (`HT_PING`). If no content script answers, it injects `content.js` into every frame with `chrome.scripting.executeScript`. It then forwards `HT_START` with the text and the merged settings. For the keyboard command, it reads the saved text from storage and sends `HT_START` with `countdown: 0`. If no text is saved, it sends an `HT_TOAST` message instead.
3. **`content.js`** runs in every frame. When it receives `HT_START`:
   - It shows the countdown overlay, in the top frame only.
   - It finds the focused element, following `shadowRoot.activeElement` down through shadow roots.
   - It types only in the frame whose focused element is editable, so the right iframe does the work.
   - For each character, it waits a delay from `delayFor()`, checks that the tab still has focus and that the same element is still focused, and optionally inserts and deletes a typo. It then dispatches `keydown`, inserts the character and dispatches `keyup`.
   - It inserts text with `document.execCommand("insertText")`. If that fails, it falls back to the native `value` setter plus an `InputEvent`. Enter uses `insertParagraph` in rich-text editors. Backspace uses `execCommand("delete")`.
4. A capturing `keydown` listener on each frame cancels the current job when you press a real (`isTrusted`) `Esc`.

The content script guards against being loaded twice in the same frame, but it allows a fresh copy after the extension is reloaded.

---

## Project structure

```
human-typer/
├── manifest.json    Extension manifest (MV3): permissions, popup, service worker,
│                    content script registration, keyboard command
├── background.js    Service worker: routes popup and shortcut requests to the tab,
│                    injects the content script into tabs that lack it
├── content.js       Runs in every page frame: detects the focused field, simulates
│                    keystrokes with human timing, handles typos, the overlay and Esc
├── popup.html       Popup UI and styles (light/dark)
├── popup.js         Popup logic: load/save settings, word count and time estimate,
│                    clipboard paste, start button
├── icons/           16, 48 and 128 px toolbar and store icons
├── LICENSE          MIT License
└── README.md
```

---

## Development

There's nothing to build. Edit the files and reload.

1. Make your changes.
2. At `chrome://extensions`, click **↻ reload** on the Human Typer card.
3. **Reload the web page** you're testing on, so it gets the new `content.js`.

**Debugging:**

- **Popup:** right-click the toolbar icon, choose **Inspect popup**, and use the DevTools console.
- **Background service worker:** at `chrome://extensions`, click the **service worker** link on the Human Typer card.
- **Content script:** open DevTools on the page. Errors are logged with the prefix `[Human Typer]`. In the console's context dropdown, pick the *Human Typer* context to inspect the script's state.

**Useful places to change things:**

| What | Where |
|---|---|
| Default speed, typos and countdown | `DEFAULTS` in **both** `popup.js` and `background.js` |
| Speed slider range | `min`/`max`/`step` on `#wpm` in `popup.html` |
| Countdown options | `<select id="countdown">` in `popup.html` |
| Pause lengths and thinking-pause frequency | `delayFor()` in `content.js` |
| Typo rate | `Math.random() < 0.03` in `typeText()` in `content.js` |
| Keyboard neighbours used for typos | `NEIGHBORS` in `content.js` |
| Default shortcut | `commands` in `manifest.json` |

**Packaging for others:** zip the `human-typer` folder, with `manifest.json` at the top level of the folder, and share it. Recipients follow the [Installation](#installation) steps. To publish on the Chrome Web Store, zip the folder *contents* and upload them through the Chrome Web Store Developer Dashboard.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| **"Manifest file is missing or unreadable"** when loading | You selected the wrong folder. Pick the one that directly contains `manifest.json`. |
| **"Chrome doesn't let extensions type on this page"** | Chrome blocks extensions on `chrome://` pages, the Chrome Web Store and the built-in PDF viewer. Open the actual form page. |
| **"Couldn't reach the page. Reload it and try again."** | Reload the tab. This often happens right after you install or reload the extension. |
| **"No text box selected…"** | Focus wasn't on an editable field when typing was due to start. Click inside the box, then try again, or use a longer countdown. |
| **"No saved text yet…"** after pressing the shortcut | Open the popup and paste your text first. |
| **Nothing happens when you press the shortcut** | Check `chrome://extensions/shortcuts`. The shortcut may be unset or taken by another extension or app. |
| **Typing stops partway** | Focus moved, for example because the page auto-focused another element or you clicked. Delete the partial text and start again. |
| **Typing pauses on its own** | The tab or window lost focus. Bring it back to the front. |
| **Paste clipboard does nothing** | Click into the text area and use `Ctrl+V` / `Cmd+V`. |
| **Extension disappeared after a restart** | The folder was moved or deleted. Put it back, or load it again from its new location. |
| **"Disable developer mode extensions" warning on startup** | This is normal for unpacked extensions. Click the × (not **Disable**) to keep it running. |

---

## Known limitations

- Chrome doesn't allow extensions on `chrome://` pages, the Chrome Web Store, or the built-in PDF viewer.
- The extension generates its key events in software, so they aren't `isTrusted`. A page that specifically checks for physical keyboard events can tell the difference.
- Only one typing job runs per frame at a time.
- Typos are based on a QWERTY layout and only affect the letters a–z.
- Fields inside **closed** shadow roots, and editors that draw their own text (some canvas-based editors such as Google Docs), may not work.

---

## License

Released under the [MIT License](LICENSE).
