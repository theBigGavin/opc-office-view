# opc-office-view

A DSH (DeepSeek Harness) plugin that shows the OPC transparent office board inside the DSH web UI: a floating button in the corner opens a draggable panel with the board in an iframe.

![Screenshot](docs/screenshot.png)

## What it is

One install command and DSH web gets a round button in the bottom-right corner. Click it and a floating panel opens with the OPC (one-person company) virtual office board embedded — a read-only page that shows who is at which desk and what the office is doing today. Nothing to configure to get started; the board URL is editable if you want to point the panel at your own board instead.

No build step, no runtime dependencies, no React. The host half is a few lines; the whole feature is plain DOM code.

## Install

```
dsh plugin --profile web add github:theBigGavin/opc-office-view
```

Then restart the DSH web profile so the client bundle picks the plugin up.

安装后请重启 DSH 的 web profile，客户端才会装载这个插件。

固定版本可从 [Releases](https://github.com/theBigGavin/opc-office-view/releases) 下载 tarball 后本地安装；最新功能直接走上面的 GitHub 安装路径。

*npm package: coming — the GitHub install path above is the supported one. 开源内测免费；托管版筹备中。*

## Usage

1. Load the plugin, then look for the round button in the bottom-right corner of the DSH window.
2. Click it. The panel opens roughly 1100×700, capped at 92% of the window, and stays on top of the page.
3. Drag it anywhere by its title bar. Click the ✕ in the title bar, or the round button again, to close it.
4. The title bar holds three things: the board address field, **open in a new tab** (↗) and **close** (✕).

The button is mounted on `document.body` once, so it survives navigation inside the DSH single-page app. Re-applying the plugin replaces the old elements instead of stacking a second button.

### Pointing at your own board

Type another URL into the address field in the title bar and press Enter or click away. The value is saved, and an empty field restores the default. The panel keeps working for any board page that allows being framed; if the remote page refuses to be embedded, a short note appears at the bottom of the panel and the ↗ button opens the page in a normal tab.

## What the office shows

Desks and occupancy, an activity stream, meeting rooms — a read-only public snapshot of a one-person company's working day. The data behind the default board is refreshed daily. The plugin only displays the page; it reads nothing out of it.

## Privacy & dependencies

External dependency: the panel iframe loads `https://www.hermes.cc.cd/opc/` (or whatever address you put in the field). That request is the plugin's only network activity — the plugin itself sends no analytics, no telemetry, and makes no API calls of its own. Your DSH conversation content never leaves for the board page, and the board page never sees it.

If the default host is down, or you would rather not load anything remote, the panel still opens; the frame stays empty and you can point the field at a local or self-hosted board page.

## Config

One key in browser `localStorage`:

| Key                  | Meaning                                      |
| -------------------- | -------------------------------------------- |
| `opc-office-view:url` | Board URL shown in the panel. Absent = default. |

Strings go through locale keys (`meta.*`, `panel.*`) with `locale/zh.json` and `locale/en.json` shipped side by side; a bilingual fallback is built into `client.js`, and the host's locale data overrides it when available.

## License

MIT — see [LICENSE](LICENSE).

See [DEV.md](DEV.md) for local development and configuration.

## Privacy

The embedded board iframe is the plugins only network activity. No telemetry, no analytics, no background requests.

Release history: [CHANGELOG.md](CHANGELOG.md).

## Features

- Floating button at the bottom-right of the DSH web UI opens a draggable panel
- The panel embeds your OPC transparent office board (read-only) in an iframe
- Address bar inside the panel; the URL persists across sessions
- Graceful fallback with an \"open in new tab\" link when the board refuses framing
- Bilingual (zh/en) UI strings, zero runtime dependencies
