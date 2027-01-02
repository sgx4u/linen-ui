/**
 * The Definitions of the Components, for the tests that need real ones. Only a
 * test may read them: that package is built on this one.
 */

import type { ComponentDefinitionType } from "../definitions/index.js";
// @boundaries-ignore -- A dependency here would be a cycle.
import * as components from "@linen-ui/components/core";

// @boundaries-ignore -- A dependency here would be a cycle.
export * from "@linen-ui/components/core";

/** Every Definition the Components have. */
export const definitions: readonly ComponentDefinitionType[] = (
    Object.values(components) as unknown[]
).filter(
    (value): value is ComponentDefinitionType =>
        typeof value === "object" && value !== null && "schema" in value,
);
