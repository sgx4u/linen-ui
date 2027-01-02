/**
 * The Checkpoint's Definition: the divider of a ConversationMarker with a button
 * to go back to it. The line, the button and the dialog have the classes of
 * their own Definitions.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A piece of a Checkpoint. */
export type CheckpointPartType = keyof typeof partClasses;

const partClasses = {
    label: "font-medium text-foreground",
    description: "ms-2 text-xs",
    // Over those of an outline Button: as thin as the line beside it.
    restore: "border",
    actions: "mt-3 flex flex-wrap items-center justify-end gap-2",
} as const;

const checkpointClasses = {
    base: "w-full",
};

/** The Props of the Checkpoint: the source of their values and defaults. */
export const checkpointProps = {
    label: { type: "text", default: "Checkpoint" },
    description: { type: "text" },
    restoreLabel: { type: "text", default: "Restore" },
    confirm: { type: "boolean", default: false },
    question: { type: "text", default: "Later messages are removed." },
    cancelLabel: { type: "text", default: "Cancel" },
    current: { type: "boolean", default: false },
} as const;

/**
 * The Checkpoint: a point in a conversation to go back to. On a page
 * with no code of the app it is a line that tells of the point.
 */
export const checkpointDefinition: ComponentDefinitionType<
    typeof checkpointProps
> = /* @__PURE__ */ defineComponent({
    name: "Checkpoint",
    description: "A point in a conversation to go back to.",
    pattern: "static",
    parts: {
        root: { element: "div" },
        restore: { element: "button", role: "button", nameRequired: true },
    },
    children: [],
    props: checkpointProps,
    nameProp: "restoreLabel",
    classes: checkpointClasses,
});

/**
 * Gives the classes a Checkpoint adds to those of a ConversationMarker.
 *
 * @example
 * checkpointClassName();
 * @see {@link checkpointPartClassName} Gives those of what is in it.
 */
export function checkpointClassName(): string {
    return classNameOf(checkpointClasses);
}

/**
 * Gives the classes of one piece of a Checkpoint.
 *
 * @example
 * checkpointPartClassName("restore");
 * @see {@link checkpointClassName} Gives those of the line.
 */
export function checkpointPartClassName(part: CheckpointPartType): string {
    return partClasses[part];
}
