---
name: linen-ui
description: >-
    Use when a project has linen.config.json or imports linen-ui, when the user
    names linen-ui, or when building or restyling a page, form, menu, dialog,
    table or chart in such a project. Finds the component, reads its props, adds
    it with the command and uses it with the colors of the theme.
---

# linen-ui

A command copies the source of each component into the project, where the project owns it. The components are read from `components` in `linen.config.json`.

Every command runs as `npx linen-ui <command>`, and prints one JSON object with `--json`. Give `--json` always: it also keeps `add` and `update` from asking a question. When the MCP server `linen-ui` is connected, use its tools instead: they do the same.

### Steps

1. **Check the setup.** Without `linen.config.json`, run `init`. Done when `doctor` says nothing is wrong.
2. **Find the component.** Run `search <words>`, or `list` for all of them. Write a component by hand only when nothing fits, and say so.
3. **Read its docs.** Run `docs <name>` before you use a component for the first time. Events and attributes keep their HTML and React names; the props of its own can differ from other libraries. Done when every prop you write is in that text.
4. **Add it.** Run `add <names>`. It also adds what they need, and keeps what is there.
5. **Check.** Run the type checker of the project, then look at the page in light and in dark.

### Which form of a component

Many components come twice. `tabs` has the parts, which you arrange yourself. `tabs-module` has one component that takes a list and arranges them. Start with the module, and use the parts when the layout differs from what it draws.

### Rules

- **Colors come from the theme.** Use `bg-background`, `text-foreground`, `text-muted-foreground`, `bg-primary text-primary-foreground`, `border`, and the `secondary`, `success`, `warn`, `danger` and `muted` families. Each has `-dark`, `-light` and `-accent`. They change in the dark by themselves, so they need no `dark:` class.
- **Use the props before classes.** `variant`, `size` and `status` (`state` on a form control) keep components alike. A `className` is for the place and the width.
- **Write start and end, not left and right**: `ms-4`, `ps-4`, `text-start`. The components turn around in languages that read from right to left.
- **Name every control.** A field needs a `label`, and a button with only an icon needs an `aria-label`.
- **Wrap a link in a button with `asChild`**: `<Button asChild><a href="/docs">Docs</a></Button>`.
- **Put a form together** from `form`, `field` and the controls. An error goes in the Field, which ties it to the control.

### Changing a component

The files are the project's own, so edit them when a prop does not reach far enough. The classes of a component are in its `*-definition.ts`. `update` keeps a component that was edited, and `diff <name>` shows what is new in the library.

### A newer version

`add` and `update` use the version the project has. When a note says that a newer one is available, tell the user, and ask before you run the command again with `--upgrade`: it upgrades `linen-ui` and replaces every component that was not edited. A new major version can have breaking changes, so leave it to the user.

### Changing the theme

Run `theme` to list the presets, and `theme <code>` to put one in the stylesheet. The user makes a code at https://linen-ui.com/docs/theme. For a single color, change its variable in the global stylesheet, for light and for dark.
