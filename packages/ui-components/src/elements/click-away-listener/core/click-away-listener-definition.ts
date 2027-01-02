/**
 * ClickAwayListener's Definition. The callback is React wiring, so the
 * Definition has no Props.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const clickAwayListenerProps = {} as const;

/**
 * The ClickAwayListener: calls back on a press outside its child, or on
 * Escape. It has no Props, because the callback is React wiring. With
 * no callback the child goes away.
 */
export const clickAwayListenerDefinition: ComponentDefinitionType<
    typeof clickAwayListenerProps
> = /* @__PURE__ */ defineComponent({
    name: "ClickAwayListener",
    description: "Closes its child on a press outside it, or on Escape.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: "any",
    props: clickAwayListenerProps,
    classes: {},
});
