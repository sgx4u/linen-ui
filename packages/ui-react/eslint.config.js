import { definePackageConfig } from "@repo/eslint-config";

/** Lint config for `@linen-ui/react`. The react layer adds the React Hooks rules. */
export default definePackageConfig({ layer: "react" });
