import { definePackageConfig } from "@repo/eslint-config";

/**
 * Lint config for `@linen-ui/components`. A `core` folder gets the rules of the
 * core, so a Definition imports no framework, and the rest those of React.
 */
export default definePackageConfig({ layer: "components" });
