/**
 * The EmojiPicker's Definition: a search field, buttons of the groups, a grid of
 * emoji and the name of the one under the pointer.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const emojiPickerClasses = {
    base: "flex h-[22rem] w-[21rem] max-w-full min-w-0 flex-col gap-2",
};

/** The Props of the EmojiPicker: the source of their values and defaults. */
export const emojiPickerProps = {
    label: { type: "text", default: "Pick an emoji" },
    name: { type: "text" },
    defaultValue: { type: "text", default: "" },
    defaultSkinTone: {
        type: "enum",
        values: [
            "none",
            "light",
            "medium-light",
            "medium",
            "medium-dark",
            "dark",
        ],
        default: "none",
    },
    columns: { type: "number", min: 1, whole: true, default: 8 },
    maxVersion: { type: "number", min: 0, default: 15 },
    recent: { type: "text-list" },
} as const;

/**
 * The EmojiPicker: every emoji in groups, with a search. In a Page
 * document it is a button that shows the picked one.
 */
export const emojiPickerDefinition: ComponentDefinitionType<
    typeof emojiPickerProps
> = /* @__PURE__ */ defineComponent({
    name: "EmojiPicker",
    description: "Picks an emoji from every one there is.",
    pattern: "static",
    parts: {
        root: { element: "div" },
        list: { element: "div", role: "grid" },
        option: { element: "button", role: "gridcell" },
    },
    children: [],
    props: emojiPickerProps,
    classes: emojiPickerClasses,
});

const emojiPickerPartClasses = {
    search: "shrink-0",
    groups: "flex shrink-0 justify-between",
    group: "min-w-0 shrink aria-pressed:bg-muted-light aria-pressed:text-foreground",
    list: "relative min-h-0 flex-1 overflow-auto overscroll-contain",
    heading: "sticky top-0 z-1 flex items-end bg-background px-2 pb-1 text-xs font-medium text-muted-foreground",
    row: "absolute inset-x-0 grid",
    emoji: "flex min-w-8 cursor-pointer items-center justify-center rounded-md text-2xl leading-none select-none hover:bg-muted-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
    empty: "py-8 text-center text-sm text-muted-foreground",
    preview: "flex h-10 shrink-0 items-center gap-2 border-t pt-2",
    picture: "w-8 text-center text-2xl leading-none",
    name: "min-w-0 flex-1 truncate text-sm first-letter:uppercase",
    tones: "flex flex-1 justify-end",
    tone: "text-xl aria-checked:bg-muted-light",
} as const;

/**
 * Gives the classes of the box of an EmojiPicker.
 *
 * @example
 * emojiPickerClassName();
 * @see {@link emojiPickerDefinition} The Definition of the EmojiPicker.
 */
export function emojiPickerClassName(): string {
    return classNameOf(emojiPickerClasses);
}

/**
 * Gives the classes of a piece of an EmojiPicker.
 *
 * @example
 * emojiPickerPartClassName("emoji");
 * @see {@link emojiPickerDefinition} The Definition of the EmojiPicker.
 */
export function emojiPickerPartClassName(
    part: keyof typeof emojiPickerPartClasses,
): string {
    return emojiPickerPartClasses[part];
}
