<div align="center">
<h1 align="center">🧵 Linen UI 🧵</h1>

<h3 align="center">A UI library for people and AI agents: a framework-free core, and a React entry at linen-ui/react.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/linen-ui/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/linen-ui/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/linen-ui/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/linen-ui?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
</p>

<p align="center">Part of the <a href="https://github.com/sgx4u/linen-ui#readme">Linen UI</a> repository.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`linen-ui` is the one npm package of the Linen UI library. It has a framework-free core, and one entry for each framework: `linen-ui/react` is the first.

The package exports the tools a Component is made with and the engine that edits a page. It does not export ready-made Components: its command, `linen-ui`, copies them into an app.

```sh
npx linen-ui init                # set an app up
npx linen-ui search date         # find a Component
npx linen-ui docs calendar       # read its Props
npx linen-ui add calendar        # copy it into the app
npx linen-ui theme ocean         # change the theme
npx linen-ui mcp                 # serve all of this to an AI coding tool
```

<br />

<h2 id="entries">🚪 Entries</h2>

- `linen-ui` — the core: everything in the four entries below. It runs in the browser and on the server and never imports React.
- `linen-ui/behaviors` — Press, Dismiss, Focus trap, the keys of a list, the search in a list of options and the placing of a layer beside a control, without a framework. What belongs to one Component, such as the days of a calendar or the outlines of a chart, is copied with that Component.
- `linen-ui/definitions` — `defineComponent`: one description of a Component, `classNameOf`, which gives its class names, and `cn`, which joins class names and drops the Tailwind CSS classes that a later one replaces.
- `linen-ui/page` — the Page document, Batches, undo and redo.
- `linen-ui/agent` — what a model reads and writes to change a page.
- `linen-ui/effects/ripple`, `/shine`, `/glow`, `/magnet`, `/squish`, `/confetti`, `/tilt`, `/stagger`, `/bounce`, `/spotlight` and `/beam` — one movement each, for a Component to run when it is named. They run in the browser.
- `linen-ui/react` — the React layer: the page renderer and the runtime a React Component is built on. React and React DOM are optional peer dependencies, needed only for this entry.

The code entries are ESM (`import`) and CommonJS (`require`), with types first in both conditions. Node `^22.22.1 || ^24.11.0 || >=26`.

<br />

<h2 id="development">🛠️ Development</h2>

```sh
pnpm --filter linen-ui build
pnpm --filter linen-ui test
pnpm --filter linen-ui check:package
```

This folder has the manifest and the build of the package. The sources are in the folders beside it. The rules for changing them are in [CONTRIBUTING.md](https://github.com/sgx4u/linen-ui/blob/develop/CONTRIBUTING.md).

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/linen-ui/blob/develop/LICENSE) © 2026 Subhajit Ghosh
