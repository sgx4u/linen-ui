<div align="center">
<h1 align="center">
    <a href="https://github.com/sgx4u/linen-ui">
        <picture>
            <source media="(prefers-color-scheme: dark)" srcset="./logo-light.svg" />
            <img src="./logo.svg" width="320" alt="Linen UI" />
        </picture>
    </a>
</h1>

<h3 align="center">A UI library for people and AI agents. Each Component is defined once and used two ways: as ordinary React JSX, and as a typed Page document that agents change through a few named Operations.</h3>

<p align="center">
    <a href="./.github/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/linen-ui/ci.yml?branch=production&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/github/license/sgx4u/linen-ui?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="./package.json"><img src="https://img.shields.io/badge/node-22.22%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node 22.22 or newer" /></a>
</p>

<p align="center">
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/React-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React" />
    <img src="https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm" />
    <img src="https://img.shields.io/badge/Turborepo-EF4444?style=for-the-badge&logo=turborepo&logoColor=white" alt="Turborepo" />
    <img src="https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" alt="ESLint" />
    <img src="https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=white" alt="Prettier" />
</p>

<p align="center">
    <a href="./CONTRIBUTING.md">Contributing</a>
    &middot;
    <a href="./CHANGELOG.md">Changelog</a>
    &middot;
    <a href="./.github/ISSUE_TEMPLATE/bug-report.yml">Report a bug</a>
    &middot;
    <a href="./.github/ISSUE_TEMPLATE/feature.yml">Request a feature</a>
</p>
</div>

<br />

<h2 id="table-of-contents">📑 Table of contents</h2>

- [About](#about)
- [Packages](#packages)
- [Development](#development)
- [Releases](#releases)
- [Repository](#repository)
- [Contributing](#contributing)
- [License](#license)

<br />

<h2 id="about">💫 About</h2>

`linen-ui` is a UI library for people and AI agents. Each Component is defined once and used two ways: by developers as ordinary React JSX, and by AI agents through a typed Page document changed by a few named Operations.

The library is one npm package, `linen-ui`. Its core is framework-free and has no runtime dependency but the `@sgx4u` toolkit. The React layer is the entry `linen-ui/react`, and React and React DOM are optional peer dependencies used only by that entry. The package does not export the Components: the command, `npx linen-ui`, copies them into an app, which then owns the files.

<br />

<h2 id="packages">📦 Packages</h2>

People install one npm package, `linen-ui`, and import from it: `linen-ui`, `linen-ui/react`, `linen-ui/page`. A name that starts with `@linen-ui/` is a private package of this repository. It is never on npm, and no app imports it.

| Package                                                      | What it is                                                                   | How people get it                                             |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [`linen-ui`](./packages/linen-ui/README.md)                  | The published package: its manifest and its build, with no source of its own | `npm install linen-ui`                                        |
| [`@linen-ui/core`](./packages/ui-core/README.md)             | The framework-free core, and the theme                                       | `linen-ui`, `linen-ui/page` and the other entries of the core |
| [`@linen-ui/react`](./packages/ui-react/README.md)           | The React layer                                                              | `linen-ui/react`                                              |
| [`@linen-ui/components`](./packages/ui-components/README.md) | Every Component, with its Definition and its React code side by side         | `npx linen-ui add`, which copies them into an app             |
| [`@linen-ui/cli`](./packages/ui-cli/README.md)               | The command                                                                  | `npx linen-ui`                                                |
| [`@linen-ui/docs`](./apps/ui-docs/README.md)                 | The documentation website                                                    | [linen-ui.com](https://linen-ui.com)                          |

[`skills/linen-ui`](./skills/linen-ui/SKILL.md) teaches an AI coding tool to work with the library. `npx skills add sgx4u/linen-ui` installs it.

Three private presets under `config/` hold the shared tooling: `eslint-config`, `prettier-config` and `tsconfig`. `scripts/` holds the repository's checks and the registry upload, each with `node:test` tests.

<br />

<h2 id="development">🛠️ Development</h2>

Install Node 24 (it is in `.nvmrc`; the `engines` range is `^22.22.1 || ^24.11.0 || >=26`) and pnpm 12.28.0 (the `packageManager` field in `package.json`). `engineStrict` is on, so a Node outside that range fails the install.

```sh
pnpm install
pnpm --filter @linen-ui/core exec playwright install chromium
pnpm check
```

| Command          | What it runs                                                                                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm dev`       | `turbo run dev` for `packages/*`: rebuilds `linen-ui` when a TypeScript source changes. A change to the command needs `pnpm build`.                                                                    |
| `pnpm docs:dev`  | Starts the documentation website, [`apps/ui-docs`](./apps/ui-docs/README.md), on port 10000.                                                                                                           |
| `pnpm lint`      | Package lint tasks, then `pnpm lint:repo`: root ESLint, Prettier, `turbo boundaries` and sherif. The root ESLint config ignores `apps/**`, `packages/**` and `config/**`, so each file is linted once. |
| `pnpm typecheck` | `turbo run typecheck`.                                                                                                                                                                                 |
| `pnpm test`      | Package tests, those of the Components a second time with the React Compiler on, then `node --test` on `scripts/*.test.mjs`.                                                                           |
| `pnpm build`     | `turbo run build`.                                                                                                                                                                                     |
| `pnpm check`     | Everything the required CI checks run: `pnpm lint`, `pnpm typecheck`, `pnpm test`, then `turbo run check:package` (publint, attw, size limits) and `scripts/check-pack.mjs`.                           |
| `pnpm format`    | Prettier write. `pnpm lint` runs the Prettier check.                                                                                                                                                   |

A pull request that a user of `linen-ui` can notice adds a changeset, with `pnpm changeset`. The rules are in [.changeset/README.md](./.changeset/README.md).

<br />

<h2 id="releases">🚀 Releases</h2>

| Branch             | Role                                                                                                                      | npm dist-tag                                       |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `develop`          | Default branch. Stable integration. Pull requests squash-merge here.                                                      | Integration only.                                  |
| `beta`             | Experimental line. It can move ahead of `develop`.                                                                        | `beta`, snapshots `1.3.0-beta-<timestamp>`.        |
| `production`       | Stable releases. Promote `develop` with a fast-forward push.                                                              | `latest`, after the Version Packages pull request. |
| `release/v<major>` | One major of `linen-ui`, such as `release/v1`. Follows `production` while that major is the newest, then takes its fixes. | `latest-v<major>`, for fixes to an older major.    |

Pushes to `beta`, `production`, and `release/**` run [`.github/workflows/release.yml`](./.github/workflows/release.yml). Only `linen-ui` can publish. `@linen-ui/core`, `@linen-ui/react`, `@linen-ui/components` and `@linen-ui/cli` are private source folders: Changesets ignores them, and the pack check fails if one of them stops being private. A change in their sources needs a changeset for `linen-ui`.

- `beta` runs `changeset version --snapshot beta`, builds, runs `changeset publish --tag beta`, and uploads the registry of that version. The snapshot version is the next version the pending changesets would produce, then `beta` and a timestamp, such as `1.3.0-beta-1797033600000`. The version stays uncommitted: the publish-snapshot job has `contents: read`, so a prerelease version never reaches `develop` or `production`.
- `production` opens a **Version Packages** pull request through the release GitHub App, written by `changeset version`. Squash-merging it runs `changeset publish`, which publishes `latest` from the `release` environment with npm trusted publishing and provenance, and creates GitHub releases. The `sync-develop` job then moves `develop` to the published commit with a fast-forward push by the release GitHub App, so `develop` and `production` hold the same commits. Merge nothing into `develop` between a promotion and its publish, or `develop` cannot be fast-forwarded: the job then opens `sync/consumed-changesets-*` into `develop` instead, which deletes the released changesets and brings the released version and its changelog entry. Squash-merge that pull request before the next promotion. The `sync-release-branches` job then moves `release/v<major>` to the published commit with a fast-forward push by the release GitHub App, and creates the branch of a new major.
- `release/v<major>` of an older major works like `production`: a pull request with a changeset lands, the Version Packages pull request follows, and merging it publishes with the dist-tag `latest-v<major>`, such as `latest-v1`. npm allows any unused version at any time, so a `1.x` fix can ship after `2.0.0`. A dist-tag cannot be a version range, and `v1` is one. The release branch of the newest major follows `production`: it never versions or publishes, and the `select-mode` job fails a push that brings it a changeset. `scripts/release-line.mjs` holds the branch and tag names.
- The release publishes the registry of a version before the version itself. `scripts/upload-registry.mjs` builds it, uploads the files the R2 bucket does not have, and compares every checksum with the bucket. When a file is missing or different, the run stops and npm stays untouched. After npm, `--name-newest` names the version in `versions.json` at the root of the registry, unless it is a snapshot or older than the one named for its major. `add` and `update` read that file to offer an upgrade. When a run fails, use "Re-run failed jobs" on it: a new push, or "Re-run all jobs", finds a version that npm has and does nothing.
- When GitHub cannot upload, do it from a computer: check out the branch of the Version Packages pull request, set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in the shell, and run `pnpm registry:upload`. The release then finds the files and goes on. Both talk to the storage of R2 and not to the public address, so the bot protection of Cloudflare can stay on.
- The website reads its version from `packages/linen-ui/package.json`. Its Releases page is written by hand: before you promote `develop`, add the new version with its date at the top of `apps/ui-docs/src/app/docs/releases/_data/release.data.ts`.

The first version, `1.2.0`, is published once from a laptop, because npm can attach a trusted publisher only to a package that exists. Later versions come from `release.yml`. The owner does it in this order:

1. On the latest commit of `develop`, with the date of the release in `apps/ui-docs/src/app/docs/releases/_data/release.data.ts`, run `pnpm install --frozen-lockfile`, `pnpm build` and `pnpm check`. Nothing is built while publishing, so an old `dist` would be published.
2. Upload the registry of the version, without which `npx linen-ui add` finds no Component. Set `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` in the shell, and run `pnpm registry:upload`. It has to end with `The bucket has all` and the number of files. It comes before npm, because a version on npm cannot be taken back.
3. Sign in with `npm login`, with two-factor authentication, as the account that owns `linen-ui`, and run `pnpm exec changeset publish`. It publishes with public access, writes the real versions of the catalog into the package, and makes the tag `linen-ui@1.2.0`. Do not run `npm publish`, which leaves `catalog:` in the package, so nobody could install it. Then run `node scripts/upload-registry.mjs --name-newest`, so the command can offer the version.
4. Attach the trusted publisher, which needs npm CLI 11.15.0 or newer: `npm trust github linen-ui --repo sgx4u/linen-ui --file release.yml --env release --allow-publish`. Then `npm trust list linen-ui` has to show the repository, `release.yml` and the environment `release`, because a wrong field shows only when the next publish fails. Run it again before the second release, and attach the publisher again if it is not there.
5. Push the tag, and create its GitHub release, which only the workflow makes by itself: `gh release create "linen-ui@1.2.0" --verify-tag --title "linen-ui@1.2.0" --notes-file packages/linen-ui/CHANGELOG.md`. Then create `production` at the same commit, then `release/v1`.
6. In a new app, run `npx linen-ui init` and `npx linen-ui add button`.

The website needs `NEXT_PUBLIC_BASE_URL` and `NEXT_PUBLIC_ENV` in its Vercel project. Without them its sitemap is empty and shared links have no address of their own.

Leave `registry-url` unset on `actions/setup-node`, and add no `NPM_TOKEN` secret. Either one writes an empty `_authToken`, and npm then skips the trusted publisher.

<h3 id="keeping-beta-in-sync">Keeping beta in sync</h3>

Merge `develop` into `beta` with a merge commit on a regular cadence, and as soon as a security fix lands on `develop`, before it is promoted to `production`:

```sh
git fetch origin
git checkout -b sync/develop-into-beta origin/beta
git merge origin/develop
```

Open a pull request into `beta` and merge it with a merge commit. A squash would drop `develop` from the ancestry of `beta`, and the next sync would replay the same commits. Feature pull requests are still squash-merged.

What shipped is in [CHANGELOG.md](./CHANGELOG.md). Each published package keeps its own changelog beside it. Security fixes are in [SECURITY.md](./SECURITY.md). Pull requests run the `preview-packages` job, which publishes preview tarballs of the public packages; those previews are separate from npm releases.

<br />

<h2 id="repository">📁 Repository</h2>

```text
packages/linen-ui       linen-ui: the published package, its manifest and its build
packages/ui-core        @linen-ui/core: the framework-free core, and the theme (private)
packages/ui-react       @linen-ui/react: the React layer (private)
packages/ui-components  @linen-ui/components: every Component, copied into an app (private)
packages/ui-cli         @linen-ui/cli: the command (private)
config/<name>           private tooling presets: ESLint, Prettier, TypeScript
apps/ui-docs            @linen-ui/docs: the documentation website, a Next.js app hosted on Vercel
scripts                 checks and publish scripts, with node:test tests
skills                  the skill that tells an AI agent how to use the library
.github                 CI, security scans, the protected-files check, the release workflow
```

<br />

<h2 id="contributing">🤝 Contributing</h2>

Contribution rules, the pull request checklist, and the checks are in [CONTRIBUTING.md](./CONTRIBUTING.md). Where to ask is in [SUPPORT.md](./SUPPORT.md). Everyone taking part follows the [Code of Conduct](./CODE_OF_CONDUCT.md).

<br />

<h2 id="license">📄 License</h2>

[MIT](./LICENSE) © 2026 Subhajit Ghosh
