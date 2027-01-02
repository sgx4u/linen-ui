/**
 * The PromptInput's Definition: an InputGroup for a message and its files. What
 * is in it has the classes of its own Definition, so the ones here give the
 * looks and the places that differ.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the PromptInput's `status` Prop: where the reply stands. */
export type PromptInputStatusType =
    (typeof promptInputProps.status.values)[number];
/** A piece of a PromptInput. */
export type PromptInputPartType = keyof typeof partClasses;

// The group dims only when the whole of it is disabled, not for a send button
// that is. Its corners are rounder than those of a field, so a Button in it
// keeps its own.
const partClasses = {
    group: "h-auto w-full cursor-auto rounded-xl border shadow-xs not-[.rounded-full]:[--button-corner:var(--radius-md)] has-[>:is(input,textarea):disabled]:opacity-100 data-disabled:opacity-50 data-over:border-dashed data-over:border-primary data-over:bg-muted-accent",
    files: "flex w-full cursor-auto list-none flex-wrap gap-2 pt-1",
    file: "relative",
    card: "h-14 w-52 flex-nowrap gap-2 rounded-md p-2",
    // A picture says enough by itself, so its name is only read out.
    picture: "size-14 rounded-md p-0",
    icon: "size-10 shrink-0 rounded-[calc(var(--radius-md)/2)] bg-muted-accent",
    preview: "size-full rounded-[inherit] object-cover",
    pictureBox: "size-full rounded-[inherit] has-[img]:w-full",
    details: "truncate text-xs text-muted-foreground",
    // On the corner. The space around it is part of what can be pressed.
    remove: "absolute -end-1.5 -top-1.5 size-5 min-w-0 rounded-full border bg-background p-0 text-muted-foreground shadow-sm before:absolute before:-inset-1 hover:text-foreground",
    text: "max-h-48 overflow-y-auto",
    actions: "cursor-auto flex-wrap gap-1",
    attach: "rounded-full",
    send: "ms-auto rounded-full",
    stop: "size-3 fill-current",
} as const;

const promptInputClasses = {
    base: "w-full",
};

/** The Props of the PromptInput: the source of their values and defaults. */
export const promptInputProps = {
    label: { type: "text", default: "Message" },
    placeholder: { type: "text" },
    name: { type: "text", default: "message" },
    action: { type: "text", format: "url" },
    method: { type: "enum", values: ["post", "get"], default: "post" },
    defaultValue: { type: "text", default: "" },
    accept: { type: "text" },
    maxFiles: { type: "number", min: 1 },
    maxFileSize: { type: "number", min: 0 },
    status: {
        type: "enum",
        values: ["ready", "submitted", "streaming", "error"],
        default: "ready",
    },
    disabled: { type: "boolean", default: false },
} as const;

/**
 * The PromptInput: the field a person writes a message to an agent in.
 */
export const promptInputDefinition: ComponentDefinitionType<
    typeof promptInputProps
> = /* @__PURE__ */ defineComponent({
    name: "PromptInput",
    description: "The field a message to an agent is written in.",
    pattern: "static",
    parts: {
        root: { element: "form" },
        files: { element: "ul" },
        text: { element: "textarea", role: "textbox" },
        actions: { element: "div" },
        attach: { element: "button", role: "button" },
        send: { element: "button", role: "button" },
    },
    children: [],
    props: promptInputProps,
    classes: promptInputClasses,
});

/**
 * Gives the classes of the form of a PromptInput.
 *
 * @example
 * promptInputClassName();
 * @see {@link promptInputPartClassName} Gives those of what is in it.
 */
export function promptInputClassName(): string {
    return classNameOf(promptInputClasses);
}

/**
 * Gives the classes of one piece inside a PromptInput.
 *
 * @example
 * promptInputPartClassName("text");
 * @see {@link promptInputClassName} Gives those of the form.
 */
export function promptInputPartClassName(part: PromptInputPartType): string {
    return partClasses[part];
}
