import { defineComponent } from "../define-component.js";
import type {
    ComponentDefinitionType,
    ComponentSpecType,
} from "../definition.type.js";

/** Some fields of a spec whose Props are not known to the types. */
export type SpecPatchType = Partial<Omit<ComponentSpecType, "nameProp">> & {
    readonly nameProp?: string;
};

/** Defines `input` with the fields of `patch` in place of its own. */
export function defineWith(
    input: ComponentSpecType,
    patch: SpecPatchType,
): ComponentDefinitionType {
    return defineComponent({ ...input, ...patch } as ComponentSpecType);
}

/** Returns a small spec of a Button, with Variants, for tests to change. */
export function buttonInput(): ComponentSpecType {
    return {
        name: "Button",
        description: "Starts an action.",
        pattern: "button",
        parts: {
            root: { element: "button", role: "button", nameRequired: true },
        },
        props: {
            label: { type: "text", required: true },
            disabled: { type: "boolean", default: false },
            variant: {
                type: "enum",
                values: ["primary", "outline", "ghost"],
                default: "primary",
            },
            size: { type: "enum", values: ["sm", "md", "lg"], default: "md" },
        },
        classes: {
            base: "inline-flex",
            variants: {
                variant: {
                    primary: "bg-primary",
                    outline: "border",
                    ghost: "bg-transparent",
                },
                size: { sm: "h-8", md: "h-10", lg: "h-12" },
            },
        },
    };
}

/** Returns a small spec of a Dialog. */
export function dialogInput(): ComponentSpecType {
    return {
        name: "Dialog",
        description: "Asks for a decision.",
        pattern: "dialog",
        parts: { root: { element: "div", role: "dialog", nameRequired: true } },
        props: { title: { type: "text", required: true } },
        classes: {},
    };
}

/** Returns a small spec of a Link. */
export function linkInput(): ComponentSpecType {
    return {
        name: "Link",
        description: "Goes to another place.",
        pattern: "link",
        parts: { root: { element: "a", role: "link", nameRequired: true } },
        props: {
            label: { type: "text", required: true },
            href: { type: "text", format: "url", required: true },
        },
        classes: {},
    };
}

/** Returns a small spec of a static Badge. */
export function badgeInput(): ComponentSpecType {
    return {
        name: "Badge",
        description: "Marks a state.",
        pattern: "static",
        parts: { root: { element: "span" } },
        props: { label: { type: "text", required: true } },
        classes: {},
    };
}
