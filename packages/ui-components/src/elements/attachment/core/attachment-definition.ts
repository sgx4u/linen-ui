/**
 * The styled Attachment's Definition. The children are the actions on the
 * file.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/**
 * A value of the Attachment's `state` Prop: where the file is in its upload.
 */
export type AttachmentStateType = keyof typeof stateClasses;
/** A value of the Attachment's `layout` Prop. */
export type AttachmentLayoutType = keyof typeof layoutClasses;

// The preview and the Buttons are near the edge, so their corners are half of
// the box's.
// `max-w-full`: beside other content, wide content scrolls or wraps instead of
// widening it.
const baseClasses = "flex max-w-full flex-wrap items-center gap-2 rounded-md border bg-card p-3 text-sm wrap-anywhere text-foreground [--button-corner:calc(var(--radius-md)/2)]";
const stateClasses = {
    ready: "",
    waiting: "border-dashed",
    uploading: "border-primary",
    processing: "border-dashed border-primary",
    failed: "border-danger",
} as const;

const layoutClasses = {
    row: "",
    // The preview is above the words, as wide as the Attachment.
    picture: "w-48 flex-col flex-nowrap items-stretch p-2",
    // The actions are a little farther from the words than the icon is.
    compact: "w-fit gap-1.5 p-1.5 *:data-[slot=attachment-actions]:ps-1.5",
} as const;

const attachmentClasses = {
    base: baseClasses,
    variants: { state: stateClasses, layout: layoutClasses },
};

/** The preview box in each layout. */
const mediaClasses = {
    // An icon has little space beside it, so the words start near it.
    row: "h-10 min-w-7 has-[img]:w-10",
    picture: "aspect-video w-full",
    compact: "h-6 min-w-4.5 has-[img]:w-6 **:data-[slot=loader]:size-4.5 [&_svg:not([class*='size-'])]:size-4.5",
} as const;

/** The name of a Part inside an Attachment with one set of classes. */
export type AttachmentPartType = keyof typeof partClasses;

const partClasses = {
    title: "truncate font-semibold",
    // The box is as wide as the words, so the band of light is always on them.
    workingTitle: "w-fit max-w-full shimmer",
    // A little smaller than the title.
    description: "truncate text-xs",
    failed: "font-medium text-danger-dark",
    // The color of the icon in these two states.
    waitingMedia: "text-muted-foreground",
    failedMedia: "text-danger-dark",
    actions: "flex flex-wrap items-center gap-2",
} as const;

/** The Props of the Attachment: the source of their values and defaults. */
export const attachmentProps = {
    title: { type: "text", required: true },
    description: { type: "text" },
    src: { type: "text", format: "url" },
    state: {
        type: "enum",
        values: Object.keys(stateClasses) as AttachmentStateType[],
        default: "ready",
    },
    layout: {
        type: "enum",
        values: Object.keys(layoutClasses) as AttachmentLayoutType[],
        default: "row",
    },
} as const;

/**
 * The Attachment: one file with its name, a line about it and a preview. Its
 * children are only the Buttons and Links that act on the file.
 */
export const attachmentDefinition: ComponentDefinitionType<
    typeof attachmentProps
> = /* @__PURE__ */ defineComponent({
    name: "Attachment",
    description: "A file: its name, a line about it, a preview and its actions.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: ["Button", "Link"],
    props: attachmentProps,
    classes: attachmentClasses,
});

/**
 * Gives the classes of an Attachment for one state and layout.
 *
 * The state changes only the border.
 *
 * @example
 * attachmentClassName({ state: "uploading", layout: "row" });
 * @see {@link attachmentDefinition} The Definition of the Attachment.
 */
export function attachmentClassName(input: {
    /** Where the file is in its upload. */
    readonly state: AttachmentStateType;
    /** The layout to draw. */
    readonly layout: AttachmentLayoutType;
}): string {
    return classNameOf(attachmentClasses, input);
}

/**
 * Gives the classes of one Part inside an Attachment.
 *
 * @example
 * attachmentPartClassName("title");
 * @see {@link attachmentDefinition} The Definition of the Attachment.
 */
export function attachmentPartClassName(part: AttachmentPartType): string {
    return partClasses[part];
}

/**
 * Gives the classes of the preview box for one layout.
 *
 * @example
 * attachmentMediaClassName("row");
 * @see {@link attachmentDefinition} The Definition of the Attachment.
 */
export function attachmentMediaClassName(layout: AttachmentLayoutType): string {
    return cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-[calc(var(--radius-md)/2)] **:data-[slot=loader]:size-5 [&_[data-slot=image-frame]]:size-full [&_img]:size-full [&_svg:not([class*='size-'])]:size-5",
        mediaClasses[layout],
    );
}

/**
 * Gives the classes of the box of the words for one layout.
 *
 * @example
 * attachmentContentClassName("row");
 * @see {@link attachmentDefinition} The Definition of the Attachment.
 */
export function attachmentContentClassName(
    layout: AttachmentLayoutType,
): string {
    return cn("min-w-0", layout === "row" && "grow basis-40");
}
