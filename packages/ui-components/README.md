<div align="center">
<h1 align="center">🍁 @linen-ui/components 🍁</h1>

<h3 align="center">Every Component of linen-ui. People copy one with npx linen-ui add.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/linen-ui/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/linen-ui/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/linen-ui/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/linen-ui?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
</p>

<p align="center">Part of the <a href="https://github.com/sgx4u/linen-ui#readme">Linen UI</a> repository.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

This folder is the source of the Components that `npx linen-ui add` copies into an app. It is a private workspace package: it has no build and is never published.

```text
src/elements/button/core/         the Definition: Props, types and class names, with no framework
src/elements/button/react/        the React code
src/modules/                      Compounds an app calls directly, such as CardModule and ButtonModule
src/core.ts                       every Definition in one import, for the tests
```

An app gets the files of `core` and of its framework in one folder, with their imports rewritten. The build of the registry does that, in [`packages/ui-cli`](../ui-cli/README.md).

What an element and a module are, and which one to make, is in [CONTRIBUTING.md](../../CONTRIBUTING.md#elements-and-modules).

<br />

<h2 id="development">🛠️ Development</h2>

```sh
pnpm --filter @linen-ui/components test
```

The tests run on the source of the core and of the React layer, so they need no build. The type check reads the types of the built `linen-ui`, so run `pnpm --filter linen-ui build` before it after a change to either. The rules for changing this folder are in [CONTRIBUTING.md](../../CONTRIBUTING.md).

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/linen-ui/blob/develop/LICENSE) © 2026 Subhajit Ghosh
