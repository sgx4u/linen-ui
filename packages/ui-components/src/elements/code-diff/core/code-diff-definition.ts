/**
 * The CodeDiff's Definition: what changed in some code, in one column or side by
 * side. The colors and the font of the code are a theme of `@sgx4u/code`.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import {
    codeBlockThemes,
    type CodeBlockThemeType,
} from "../../code-block/core/code-block-definition.js";

/** A value of the CodeDiff's `view` Prop. */
export type CodeDiffViewType = "unified" | "split";

/** The name of a Part inside a CodeDiff. */
export type CodeDiffPartType = keyof typeof partClasses;

const codeDiffClasses = {
    base: "min-w-0 overflow-hidden rounded-xl border",
};

const partClasses = {
    // Over the classes of the code theme, which gives its colors.
    header: "flex flex-wrap items-center gap-x-2 gap-y-1 overflow-visible rounded-none border-b px-3 py-1.5 font-sans text-sm/normal",
    name: "min-w-0 truncate font-mono text-sm font-medium",
    counts: "flex gap-2 text-xs font-medium tabular-nums",
    added: "text-[color-mix(in_oklab,var(--success-dark)_80%,currentColor)]",
    removed: "text-[color-mix(in_oklab,var(--danger-dark)_80%,currentColor)]",
    controls: "ms-auto flex items-center gap-2",
    scroll: "scrollbar-none overflow-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
    scrollShort: "max-h-96",
    pre: "m-0 w-max min-w-full rounded-none px-0 py-2 text-sm/normal",
    preWrapped: "w-full wrap-anywhere whitespace-pre-wrap",
    unified: "block",
    // Both columns are as wide as the longest line, so they stay side by side.
    split: "grid grid-cols-2",
    splitWrapped: "min-w-160",
    // The numbers and the mark are drawn by CSS, so they are never copied.
    line: "relative block ps-[calc(var(--gutter)*1ch+1.75rem)] pe-4 no-underline before:absolute before:start-4 before:whitespace-pre before:text-[color-mix(in_oklab,currentColor_70%,transparent)] before:content-[attr(data-gutter)/'']",
    secondColumn: "border-s",
    // Any stronger, and the comments of the default themes are hard to read.
    delete: "bg-danger/8",
    insert: "bg-success/10",
    // The side where a line is missing.
    none: "bg-current/4",
    deletedPiece: "underline decoration-danger decoration-2 underline-offset-4 [text-decoration-skip-ink:none]",
    insertedPiece: "underline decoration-success decoration-2 underline-offset-4 [text-decoration-skip-ink:none]",
    gap: "col-span-full my-1 flex w-full items-center gap-2 bg-current/5 px-4 py-1 font-sans text-xs text-[color-mix(in_oklab,currentColor_80%,transparent)] [&_svg]:size-3.5",
    gapButton: "cursor-pointer hover:bg-current/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
} as const;

/** The Props of the CodeDiff: the source of their values and defaults. */
export const codeDiffProps = {
    before: { type: "text", default: "" },
    after: { type: "text", default: "" },
    patch: { type: "text" },
    language: { type: "text", default: "tsx" },
    fileName: { type: "text" },
    label: { type: "text", default: "Code changes" },
    view: {
        type: "enum",
        values: ["unified", "split"] as readonly CodeDiffViewType[],
        default: "unified",
    },
    controls: { type: "boolean", default: true },
    theme: {
        type: "enum",
        values: codeBlockThemes as readonly CodeBlockThemeType[],
    },
    darkTheme: {
        type: "enum",
        values: codeBlockThemes as readonly CodeBlockThemeType[],
    },
} as const;

/** The CodeDiff: the lines that were added to some code and removed from it. */
export const codeDiffDefinition: ComponentDefinitionType<typeof codeDiffProps> =
    /* @__PURE__ */ defineComponent({
        name: "CodeDiff",
        description: "What changed in some code: its text before and after, or a patch.",
        pattern: "static",
        parts: {
            root: { element: "div" },
            code: { element: "div", role: "region", nameRequired: true },
        },
        children: [],
        props: codeDiffProps,
        nameProp: "label",
        classes: codeDiffClasses,
    });

/**
 * Gives the classes of the box of a CodeDiff.
 *
 * @example
 * codeDiffClassName();
 * @see {@link codeDiffPartClassName} Gives those of what is in it.
 */
export function codeDiffClassName(): string {
    return codeDiffClasses.base;
}

/**
 * Gives the classes of one Part inside a CodeDiff.
 *
 * @example
 * codeDiffPartClassName("line");
 * @see {@link codeDiffClassName} Gives those of the box.
 */
export function codeDiffPartClassName(part: CodeDiffPartType): string {
    return partClasses[part];
}
