import { definePackageConfig } from "@repo/eslint-config";

/** Lint config for `@linen-ui/core`. The core layer rejects React and Node built-ins. */
export default definePackageConfig({ layer: "core" });
