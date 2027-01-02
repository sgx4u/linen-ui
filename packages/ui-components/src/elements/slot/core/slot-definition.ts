/**
 * Slot's Definition. It draws no element of its own: the props a caller
 * passes are React wiring, merged onto the child, so the Definition
 * has no Props.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const slotProps = {} as const;

/**
 * The Slot: merges its props onto its one child and draws no element. It has
 * no Props.
 */
export const slotDefinition: ComponentDefinitionType<typeof slotProps> =
    /* @__PURE__ */ defineComponent({
        name: "Slot",
        description: "Merges its props onto its one child and draws no element.",
        pattern: "static",
        parts: {
            root: { element: "slot" },
        },
        children: "any",
        props: slotProps,
        classes: {},
    });
