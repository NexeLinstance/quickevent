<div align="center">
  <img src="QE.png" alt="QuickEvent" width="140" />
  <h1>⚡ QuickEvent</h1>
  <p><strong>An ultra-light and modern framework for building interactive user interfaces (Reactive UI) without writing a single line of JavaScript.</strong></p>

  <p>
    <a href="https://github.com/NexeLinstance/quickevent/tags">
      <img src="https://img.shields.io/github/v/tag/NexeLinstance/quickevent?label=version&color=blue" alt="Version" />
    </a>
    <img src="https://img.shields.io/github/license/NexeLinstance/quickevent?color=purple" alt="License" />
    <img src="https://img.shields.io/github/size/NexeLinstance/quickevent/dist/quickevent.min.js?branch=main&label=size&color=green" alt="Size" />
    <img src="https://img.shields.io/badge/python-Nexelpy-yellow.svg" alt="Nexelpy" />
  </p>

  <p>Built for seamless integration with <a href="https://nexelpy.net">Nexelpy (Python)</a></p>
</div>

---

## ✨ Why QuickEvent?

**QuickEvent** introduces a new paradigm for front-end development. Instead of writing long JavaScript code for every button and form and looking for `document.getElementById`, you define your application logic directly in your HTML attributes.

- **🚀 No JS Coding:** All interactions (click, change, scroll) are managed with simple HTML attributes.
- **🪶 Light:** About 90 KB (excluding DOMPurify) — no bundlers (Webpack/Vite) or heavy dependencies required.
- **🛡️ Security First:** Built-in use of `DOMPurify` to prevent XSS (Cross-Site Scripting) attacks.
- **⚙️ Command-Based Architecture:** All operations are performed as a simple, composable list of commands.
- **🎯 Smart Scoping:** Easily manage repeated components using the `{scopingSelector}` variable (with zero conflicts).

---

## 🚀 Quick Start

### 1. In Pure HTML
Add the QuickEvent script to your page and define the logic in the `click` attribute:

```html
<!-- Load the framework -->
<script type="module" src="https://nexelinstance.github.io/quickevent/quickevent.min.js"></script>
<link rel="stylesheet" href="https://nexelinstance.github.io/quickevent/quickevent-markers.css">

<button click='["setText", "#message", "Hello World! 🎉"]'>
  Click Me
</button>
<p id="message">Waiting for your click...</p>
```

### 2. In Nexelpy (Python)
If you are using the Nexelpy Python framework, you get full integration with QuickEvent:

```python
from nexelpy import Nexelpy, Route, View

app = Nexelpy(__file__)

@Route("/quickevent")
async def home():
    x = View(__file__, title="QuickEvent Demo")

    # Load QuickEvent in the head
    x.script(parent=x.headTag, type="module", props="defer", src="https://nexelinstance.github.io/quickevent/quickevent.min.js")
    x.link(parent=x.headTag, rel="stylesheet", href="https://nexelinstance.github.io/quickevent/quickevent-markers.css")

    # Use commands directly in Python components
    x.button("Register", click=["setText", "#status", "Successfully registered! ✅"])
    x.p(id="status", text="Status: Unknown")

    return x.RESPONSE()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000)
```

---

## 🎯 The Power of Command Composition

The QuickEvent syntax resembles a simple list: `["commandName", "arg1", "arg2"]`. These commands can be chained and smartly composed together.

### 1. Logic and Conditions (Flow)
```html
<button click='[
  ["getValue", "#age-input", "age"],
  ["if", "{ age * 1 >= 18 }", [
    ["setText", "#result", "You are an adult."],
    ["addClass", "#result", "text-green"]
  ]],
  ["else", [
    ["setText", "#result", "You are under 18."],
    ["addClass", "#result", "text-red"]
  ]]
]'>Check Age</button>
```

### 2. Direct Window Access
No need for a specific command to read browser information. With `{window.property}`, you have access to all standard properties:
```html
<!-- Display screen width and scroll position -->
<button click='["setText", "#info", "width: {window.innerWidth}px | scroll: {window.scrollY}px"]'>
  Screen Status
</button>
```

### 3. Scoping — A Special Feature
Create containers with the `data-scoping` attribute and use `{scopingSelector}` to control only that specific section without writing long selectors:
```html
<div data-scoping="user-list">
  <p class="name">Ali</p>
  <button click='["setText", "{scopingSelector} .name", "Reza"]'>
    Change name in this box
  </button>
</div>
<div data-scoping="other-list">
  <p class="name">Sara</p>
</div>
```

---

## 📚 Quick Command Reference

| Category | Commands | Description |
|---|---|---|
| **Text** | `setText`, `appendText`, `prependText`, `getText` | Insert, append, and read text. |
| **HTML** | `setHtml`, `appendHtml`, `prependHtml`, `getHtml`, `setHtmlTrust`, `appendHtmlTrust`, `prependHtmlTrust` | Modify HTML content (sanitized by default; `Trust` variants bypass filtering). |
| **Value** | `setValue`, `getValue` | Read and write form-control values. |
| **Class** | `addClass`, `removeClass`, `toggleClass`, `setClass` | Manage CSS classes. |
| **Style** | `addStyle`, `removeStyle`, `toggleStyle`, `setStyle` | Manage inline styles. |
| **Attr** | `addAttr`, `setAttr`, `removeAttr`, `getAttr` | Manage HTML attributes. |
| **Props** | `addProps`, `setProps`, `removeProps`, `toggleProps` | Manage boolean properties such as `hidden`, `checked`, and `disabled`. |
| **JSON** | `setJson`, `getJson` | Store and read structured data on DOM elements. |
| **Variables** | `var`, `list`, `dict` | Create event-local variables. |
| **DOM** | `getElement` | Store DOM elements in a variable for direct access. |
| **Flow** | `if`, `elif`, `else`, `for`, `wait`, `then`, `debounce` | Control execution flow, loops, delays, and conditions. |
| **Utilities** | `log`, `redirect`, `reload`, `scrollTo`, `focus`, `blur`, `copyClipboard`, `pasteClipboard` | Common browser actions. |
| **Dialog** | `showDialog`, `hideDialog`, `toggleDialog` | Create popovers, menus, and tooltips. |
| **Modal** | `showModal`, `hideModal` | Create top-layer modals with a backdrop. |
| **Collapse** | `collapse`, `showCollapse`, `hideCollapse`, `toggleCollapse` | Build animated `<details>/<summary>` disclosures and accordions. |
| **Tick** | `setTick`, `playTick`, `pauseTick`, `resetTick` | Create and control countdown/count-up timers. |
| **Animate** | `animate` | Animate elements with the Web Animations API. |
| **Spinner** | `showSpiner`, `hideSpiner` | Show and hide a centered CSS/WAAPI spinner inside a target or the viewport. |
| **Ajax** | `ajax`, `ajaxSuccess`, `ajaxError` | Send server requests and handle responses. |
| **Cookie** | `setCookie`, `getCookie`, `removeCookie` | Manage browser cookies. |
| **LocalStorage** | `setLocalStorage`, `getLocalStorage`, `removeLocalStorage` | Persist data across page loads. |
| **WebSocket** | `webSocket`, `socketOpen`, `socketMessage`, `socketError`, `socketClosed` | Open a two-way connection and handle its events. |
| **Func** | `createFunc`, `callFunc` | Create and call reusable command macros. (`runFunc` is currently disabled.) |

---

## 🛡️ Security

Security in QuickEvent is not an option; it is the default:
- All HTML content injected via `setHtml`, `appendHtml`, and `prependHtml` is automatically sanitized by **DOMPurify**.
- The `...Trust` variants (`setHtmlTrust`, `appendHtmlTrust`, `prependHtmlTrust`) bypass sanitization and must only receive trusted, server-rendered HTML.
- Commands like `addAttr` and `redirect` are protected against injection of malicious code (such as `javascript:`).
- Variables are evaluated in an isolated environment, and access to `prototype` or execution of unknown code is not possible.

---

## 📖 Full Documentation

This is just the beginning! To learn about every command, events, expressions, WebSocket, dialogs, modals, timers, and advanced patterns, see:

- **[Complete Documentation (fast-doc.md)](./fast-doc.md)**
- **[Persian Documentation (fast-doc-persian.md)](./fast-doc-persian.md)**
- **[AI Guide (QUICKEVENT_AI_GUIDE.md)](./QUICKEVENT_AI_GUIDE.md)**

## 📦 Releases
To view the latest changes and stable versions, visit the **[Tags page](https://github.com/NexeLinstance/quickevent/tags)**.

## 📄 License
This project is licensed under the [MIT License](LICENSE).
