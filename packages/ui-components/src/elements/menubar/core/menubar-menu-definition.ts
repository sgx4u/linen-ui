/**
 * The MenubarMenu's Definition: one menu of a Menubar. Its button has the classes of
 * the trigger of the Menubar.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { menubarTriggerClassName } from "./menubar-definition.js";

const menubarMenuProps = {
    label: { type: "text", required: true },
} as const;

/** The MenubarMenu: one word of a Menubar, and the menu it opens. */
export const menubarMenuDefinition: ComponentDefinitionType<
    typeof menubarMenuProps
> = /* @__PURE__ */ defineComponent({
    name: "MenubarMenu",
    description: "One menu of a Menubar.",
    pattern: "static",
    parts: {
        trigger: { element: "button", role: "menuitem", nameRequired: true },
        content: { element: "div", role: "menu" },
    },
    children: ["DropdownMenuItem"],
    needsParent: true,
    props: menubarMenuProps,
    nameProp: "label",
    classes: { base: menubarTriggerClassName() },
});
