/**
 * The styled TabPanel's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const tabPanelClasses = {
    base: "min-w-0 flex-1 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
};

const tabPanelProps = {
    value: { type: "text", required: true },
} as const;

/** The TabPanel: what the tab of the same value shows. */
export const tabPanelDefinition: ComponentDefinitionType<typeof tabPanelProps> =
    /* @__PURE__ */ defineComponent({
        name: "TabPanel",
        description: "What one tab shows.",
        pattern: "static",
        parts: { root: { element: "div", role: "tabpanel" } },
        children: "any",
        needsParent: true,
        props: tabPanelProps,
        classes: tabPanelClasses,
    });

/**
 * Gives the classes of a panel.
 *
 * @example
 * tabPanelClassName();
 * @see {@link tabPanelDefinition} The Definition of the TabPanel.
 */
export function tabPanelClassName(): string {
    return classNameOf(tabPanelClasses);
}
