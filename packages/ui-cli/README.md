<div align="center">
<h1 align="center">🍁 @linen-ui/cli 🍁</h1>

<h3 align="center">The command of linen-ui. People run it as npx linen-ui.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/linen-ui/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/linen-ui/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/linen-ui/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/linen-ui?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
</p>

<p align="center">Part of the <a href="https://github.com/sgx4u/linen-ui#readme">Linen UI</a> repository.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

This folder is the source of the command of the Linen UI library, which people run as `npx linen-ui`. It copies Components into an app as files the app owns, and keeps them up to date. It also finds a Component and prints its Props, puts a theme into the stylesheet, and serves all of this to an AI coding tool (`mcp`). The folder is a private workspace package and is never published on its own: the build of `linen-ui` copies the command into the package as its `bin`.

<br />

<h2 id="development">🛠️ Development</h2>

```sh
pnpm --filter @linen-ui/cli lint
pnpm --filter @linen-ui/cli typecheck
pnpm --filter @linen-ui/cli test
pnpm --filter @linen-ui/cli build:registry
```

`build:registry` writes the files the command copies from to `registry/<version>/` at the repository root. The command uses Node built-ins and the `@sgx4u` toolkit only. The rules for changing this folder are in [CONTRIBUTING.md](../../CONTRIBUTING.md).

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/linen-ui/blob/develop/LICENSE) © 2026 Subhajit Ghosh
