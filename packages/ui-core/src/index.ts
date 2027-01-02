/**
 * Public entry for `linen-ui`. It re-exports four modules, and each
 * module is also its own subpath: `linen-ui/behaviors`,
 * `/definitions`, `/page` and `/agent`. A server that only edits Page
 * documents can import `linen-ui/page` and `linen-ui/agent` without
 * loading the DOM Behaviors. The concrete Definitions are not exported
 * here, and no entry publishes them: they are source for the registry of
 * the copy-in command, so importing the root loads no Definition.
 * Importing this module does no work.
 */
export * from "./behaviors/index.js";
export * from "./definitions/index.js";
export * from "./page/index.js";
export * from "./agent/index.js";
