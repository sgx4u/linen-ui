/**
 * The ButtonModule's Definition: a Button for one common job, chosen by its
 * `variant`. It has no look of its own.
 */

import {
    buttonProps,
    type ButtonVariantType,
} from "../../../elements/button/core/button-definition.js";
import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import {
    loaderPositions,
    type LoaderPositionType,
} from "./loading-button-classes.js";

/** A value of the ButtonModule's `variant` Prop. */
export type ButtonModuleVariantType =
    | "loading"
    | "progress"
    | "copy"
    | "download"
    | "upload"
    | "refresh"
    | "send"
    | "save"
    | "edit"
    | "add"
    | "search"
    | "share"
    | "print"
    | "notify"
    | "cart"
    | "pay"
    | "next"
    | "logout"
    | "delete"
    | "cancel";

const moduleVariants: readonly ButtonModuleVariantType[] = [
    "loading",
    "progress",
    "copy",
    "download",
    "upload",
    "refresh",
    "send",
    "save",
    "edit",
    "add",
    "search",
    "share",
    "print",
    "notify",
    "cart",
    "pay",
    "next",
    "logout",
    "delete",
    "cancel",
];

/** The Props of the ButtonModule: those of the Button, and its own. */
export const buttonModuleProps = {
    variant: {
        type: "enum",
        values: moduleVariants as readonly ButtonModuleVariantType[],
        default: "loading",
    },
    label: buttonProps.label as typeof buttonProps.label,
    type: buttonProps.type as typeof buttonProps.type,
    disabled: buttonProps.disabled as typeof buttonProps.disabled,
    // No default: `cancel` and `delete` have a look of their own without it.
    buttonVariant: {
        type: "enum",
        values: buttonProps.variant.values as readonly ButtonVariantType[],
    },
    size: buttonProps.size as typeof buttonProps.size,
    effects: buttonProps.effects as typeof buttonProps.effects,
    loaderPosition: {
        type: "enum",
        values: loaderPositions as readonly LoaderPositionType[],
        default: "start",
    },
    text: { type: "text" },
    value: { type: "number", min: 0, max: 100 },
    progressWidth: { type: "text", default: "12rem" },
    progressLabel: { type: "text", default: "Progress" },
} as const;

/**
 * The ButtonModule. It is for code of the app that has work to
 * wait for, a file to give or something to cancel.
 */
export const buttonModuleDefinition: ComponentDefinitionType<
    typeof buttonModuleProps
> = /* @__PURE__ */ defineComponent({
    name: "ButtonModule",
    description: "A button for one job, such as copy, download, send or delete, with an icon that moves.",
    pattern: "button",
    parts: {
        root: { element: "button", role: "button", nameRequired: true },
        loader: { element: "span" },
        bar: { element: "div", role: "progressbar", nameRequired: true },
    },
    children: [],
    props: buttonModuleProps,
    classes: { base: "" },
});
