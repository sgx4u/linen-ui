<div align="center">
<h1 align="center">🍁 @linen-ui/core 🍁</h1>

<h3 align="center">The framework-free core of linen-ui, and its theme. People import it as linen-ui.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/linen-ui/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/linen-ui/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/linen-ui/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/linen-ui?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
</p>

<p align="center">Part of the <a href="https://github.com/sgx4u/linen-ui#readme">Linen UI</a> repository.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

This folder holds the core of the Linen UI library: the Behaviors, the Definitions, the Page document, the Page agent, the effects and the theme. It never imports a framework. It is a private workspace package and is never published on its own: [`packages/linen-ui`](../linen-ui/README.md) builds it into `linen-ui`, the one package people install.

`eval` holds the requests that measure how well a model edits a page.

<br />

<h2 id="development">🛠️ Development</h2>

```sh
pnpm --filter @linen-ui/core test
pnpm --filter linen-ui build
```

The tests read the sources, so they need no build. The rules for changing this folder are in [CONTRIBUTING.md](../../CONTRIBUTING.md).

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/linen-ui/blob/develop/LICENSE) © 2026 Subhajit Ghosh
