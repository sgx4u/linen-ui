<div align="center">
<h1 align="center">🍁 @linen-ui/docs 🍁</h1>

<h3 align="center">The user guide of linen-ui: how to set it up, and a page with live demos for every element.</h3>

<p align="center">
    <a href="https://github.com/sgx4u/linen-ui/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/linen-ui/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="https://github.com/sgx4u/linen-ui/blob/develop/LICENSE"><img src="https://img.shields.io/github/license/sgx4u/linen-ui?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
</p>

<p align="center">Part of the <a href="https://github.com/sgx4u/linen-ui#readme">Linen UI</a> repository.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

This folder is the documentation website of the Linen UI library: the guide for everyone who uses it. It shows how to install, configure and style the library, and has a page for every element with live demos, their code and an API reference. It is a Next.js app, hosted on Vercel and open to everybody.

The website uses the Components as an app does. `scripts/generate.mjs` writes them to `src/components/ui`, the way `npx linen-ui add` copies them into an app, so a reader can copy a demo as it is.

```text
scripts/                          write the Components, their API reference and the code of the cards, and take the pictures
previews/                         the scenes of the pictures on the Components page
src/app/(landing-page)/_cards/    the cards that move on the first page, a file for each topic
src/app/docs/                     the pages of the documentation
src/app/docs/cards/               the page with all of those cards, each with a button that copies its code
src/app/docs/_data/               the elements, the guides and the links of the sidebar
src/app/docs/elements/_data/      the demos and the data of each element's page
src/app/preview/                  a demo alone, for the phone and tablet views
src/app/llms.txt/, src/app/llms/  the list of pages, and each page as text for AI tools
src/app/llms-full.txt/            every page as one text
src/app/search-index.json/        what the search looks through, built from the pages
src/components/ui/                the Components, generated
src/generated/                    their files, packages and Props, and the code of the cards, generated
```

Git ignores the two generated folders. Do not edit them: change the Component in [`packages/ui-components`](../../packages/ui-components/README.md) instead. The API tables come from the types and the JSDoc of each Component, and the code under a demo is the text of the demo's own file, with the addresses of `src/constants` written out in full.

<br />

<h2 id="add-a-page">📝 Add the page of an element</h2>

1. Add its slug, title, category and description to `src/app/docs/_data/elements.data.ts`.
2. Add the folder `src/app/docs/elements/_data/<name>` with one file for each demo. A demo imports from `@/components/ui/<name>`, because readers copy it.
3. Add `<name>.data.tsx` to that folder. It names the file of each demo and module, and lists the Components of the API reference and the changelog. A page loads the demos it shows only.
4. Add its keys and notes to `src/app/docs/elements/_data/accessibility.data.ts`.
5. Add the tree of its parts to `src/app/docs/elements/_data/composition.data.ts`. `pnpm test` fails when an element has none, or when a tree names a part that does not exist.
6. Make its picture for the Components page. A shared link to the page of the element shows the light one too. Write a scene with the real Component in `previews/scenes/<name>.tsx`, made of the pieces in `previews/frame.tsx`, then run `node scripts/previews.mjs <name>`. It takes the scene in the light and in the dark theme, as WebP of 1200 × 675 pixels. The website does not have to run. Without a name, it takes all of them again, and `--serve` prints an address at which a browser shows the scenes, to work on them. Scenes differ in angle, zoom and backdrop, so look at the new one beside the others.

The Markdown copy of the page, at its address with `.md` at the end, its line in `llms.txt` and its entries in the search come from the same data.

A guide is a folder in `src/app/docs` with a `page.tsx` that uses `createMetadata`, a link in `sidebar.data.ts` and a line in `guides.data.ts`. Its Markdown copy and its search entries are read from the page itself.

A sample picture is in `public/assets/images/nature`. The folder `400` in it has a copy of each, 400 pixels wide and with the same name, which the cards of the first page show on a tablet and smaller. Add both when you add one.

<br />

<h2 id="development">🛠️ Development</h2>

```sh
pnpm docs:dev
pnpm --filter @linen-ui/docs lint
pnpm --filter @linen-ui/docs typecheck
pnpm --filter @linen-ui/docs build
```

`pnpm docs:dev` opens the website on port 10000, and an edit to `packages/ui-components` shows at once. `dev`, `typecheck` and `build` write the generated folders first. The core and the React layer come from the build of the package, so run `pnpm --filter linen-ui build` after a change to either. `src/app/globals.css` has the website's own styles, then a copy of the theme at its end, `packages/ui-core/styles/globals.css`, as in any app, so make a change of the theme there too: `pnpm test` fails when the two differ. The rules for changing this folder are in [CONTRIBUTING.md](../../CONTRIBUTING.md).

<br />

<h2 id="license">📄 License</h2>

[MIT](https://github.com/sgx4u/linen-ui/blob/develop/LICENSE) © 2026 Subhajit Ghosh
