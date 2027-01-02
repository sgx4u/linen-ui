/**
 * Portal's Definition. Where the children are drawn is an element, which
 * is React wiring and not a Prop.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const portalProps = {} as const;

/**
 * The Portal: draws its children in another element. It has no Props, because
 * that element is React wiring.
 */
export const portalDefinition: ComponentDefinitionType<typeof portalProps> =
    /* @__PURE__ */ defineComponent({
        name: "Portal",
        description: "Draws its children in another element.",
        pattern: "static",
        parts: { root: { element: "div" } },
        children: "any",
        props: portalProps,
        classes: {},
    });
