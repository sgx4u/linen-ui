<div align="center">
<h1 align="center">🍁 @linen-ui/react 🍁</h1>

<h3 align="center">The React layer of linen-ui. People import it as linen-ui/react.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/linen-ui/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/linen-ui/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/linen-ui/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/linen-ui?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
</p>

<p align="center">Part of the <a href="https://github.com/sgx4u/linen-ui#readme">Linen UI</a> repository.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

This folder is the home of the React layer of the Linen UI library. It is a private workspace package and is never published on its own: it has no build, `exports` or `files`. The build is in [`packages/linen-ui`](../linen-ui/README.md), which reads `src/index.ts` of this folder as one more entry and ships it as `linen-ui/react`.

`src/index.ts` exports the page renderer, `renderPage`, and the runtime a React Component is built on. The styled Components are in [`packages/ui-components`](../ui-components/README.md), and this entry exports none of them.

<br />

<h2 id="development">🛠️ Development</h2>

```sh
pnpm --filter @linen-ui/react test
pnpm --filter linen-ui build
pnpm --filter linen-ui check:package
```

The tests read the sources, so they need no build. `check:package` measures the built entry, `packages/linen-ui/dist/react.js`, so build again before it. The rules for changing this folder are in [CONTRIBUTING.md](../../CONTRIBUTING.md).

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/linen-ui/blob/develop/LICENSE) © 2026 Subhajit Ghosh
