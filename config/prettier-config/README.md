# @repo/prettier-config

Shared Prettier options: semicolons, double quotes, trailing commas, 80 columns, and a four-space indent. Class names are put in the order of Tailwind CSS.

`tabWidth` is 4, matching the repository indent in `.editorconfig`. The other options match Prettier 3 defaults and are set here so a later Prettier default keeps the same format.

`prettier` is a peer dependency, at the version in the pnpm catalog. This preset is a workspace dev dependency. It is not published.

## Usage

```json
{
    "prettier": "@repo/prettier-config"
}
```

## API

The package default export is the options object.

| Option          | Value      |
| --------------- | ---------- |
| `semi`          | `true`     |
| `singleQuote`   | `false`    |
| `trailingComma` | `"all"`    |
| `printWidth`    | `80`       |
| `arrowParens`   | `"always"` |
| `tabWidth`      | `4`        |

## Class names

| Where                                                                        | What sorts it                                |
| ---------------------------------------------------------------------------- | -------------------------------------------- |
| `className` and the arguments of `cn`                                        | `prettier-plugin-tailwindcss`                |
| A constant, property or function whose name ends in `Classes` or `ClassName` | [`class-constants.js`](./class-constants.js) |

The Theme comes from [`tailwind.css`](./tailwind.css), which reads the sources of `packages/ui-core`, so no build is needed. Files in a `tests/` folder keep their order, because some of them test it.

## Long texts

Prettier moves a text in quotes that is too wide to a line of its own. In every file, [`first-line.js`](./first-line.js) keeps it on the line it belongs to, after a name and as the only argument of a call.

`import` loads `index.js` with `index.d.ts`. Prettier loads that entry directly.
