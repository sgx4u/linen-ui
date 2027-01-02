# @repo/eslint-config

ESLint flat config for the `linen-ui` workspace: ESLint recommended, Prettier compatibility, the Turborepo undeclared-env check, and an import boundary per library layer. A `type` alias is required instead of an `interface`, and its name ends in `Type`. Unused names that start with `_` are allowed. This preset is a private workspace dev dependency.

## Usage

```js
import { definePackageConfig } from "@repo/eslint-config";

export default definePackageConfig({ layer: "core" });
```

The repository root uses `defineRootConfig()`. It is the `node` layer and ignores `apps/**`, `packages/**` and `config/**`, so each package lints itself. It also ignores `temp/**`, which git ignores.

## Layers

- **`core`**, for `@linen-ui/core`: browser globals. Imports under `src` reject Node built-ins, and `react`, `react-dom`, `next`, `@linen-ui/react` and `linen-ui/react`.
- **`react`**, for `packages/ui-react`: browser globals. Imports under `src` reject Node built-ins, and the React Hooks rules are added.
- **`components`**, for `packages/ui-components`: files in a `core` folder get the rules of `core`, and the others those of `react`. The React files of an element also reject an import of a module.
- **`node`**, for presets, scripts, config and `packages/ui-cli`: Node globals. Imports under `src` may use Node built-ins.

Every layer rejects a deep import of the `src/` or `dist/` of `linen-ui` or an `@sgx4u` package. Every layer also rejects a relative import into a sibling package folder (`../../ui-core/…`, `ui-react`, `ui-components`, `ui-cli`), so one package reaches another only by its name. Root files, `scripts` and `eval` always use the `node` layer. A static `import` and `import()` with a string specifier are checked. Which package may depend on which is checked by `turbo boundaries`.

## TypeScript

TypeScript 7 has no JavaScript compiler API, so typescript-eslint cannot load it. `@babel/eslint-parser` parses `.ts` files, and `.tsx` files with `jsx`. Babel misses a name used only in a type annotation, so `no-undef` and `no-unused-vars` are off for TypeScript files. `@repo/tsconfig` turns on `noUnusedLocals` and `noUnusedParameters`, so `tsc` reports them. The `interface` ban is a `TSInterfaceDeclaration` selector, which does not need typescript-eslint.
