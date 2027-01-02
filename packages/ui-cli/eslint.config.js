import { definePackageConfig } from "@repo/eslint-config";

/**
 * Lint config for the command of `linen-ui`. It runs on Node, so it uses
 * the node layer. The fixture apps are input for tests, not source.
 */
export default [
    { ignores: ["fixtures/**"] },
    ...definePackageConfig({ layer: "node" }),
];
