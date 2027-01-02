/**
 * The CodeBlock's Definition: a region with code in color, and the buttons over
 * its corner. The colors and the font are a theme of `@sgx4u/code`.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import type { CodeTokenKindType } from "@sgx4u/code";

/** A piece of a CodeBlock. */
export type CodeBlockPartType = keyof typeof partClasses;

const partClasses = {
    pre: "m-0 scrollbar-none rounded-none text-sm/normal outline-hidden",
    preWrapped: "wrap-anywhere whitespace-pre-wrap",
    // Each child is a line, as wide as the block, also over its padding.
    code: "block w-max min-w-full *:-mx-[1em] *:block *:min-h-lh *:px-[1em]",
    codeWrapped: "w-full",
    // CSS counts the lines, so the numbers are never selected or copied.
    codeWithNumbers: "[counter-reset:line] *:relative *:ps-[calc(2.5em+var(--digits)*1ch)] *:[counter-increment:line] *:before:absolute *:before:start-[1em] *:before:w-[calc(var(--digits)*1ch)] *:before:text-end *:before:text-[color-mix(in_oklab,currentColor_70%,transparent)] *:before:content-[counter(line)/'']",
    marked: "bg-secondary/8 text-inherit shadow-[inset_2px_0_0_var(--color-secondary)] forced-colors:bg-[Mark] forced-colors:text-[MarkText]",
    // Room above the code for the buttons over it. They share its cell, so they
    // can stick to the top all the way down.
    withControls: "grid grid-cols-[minmax(0,1fr)] *:[grid-area:1/1] *:data-[slot=code-block-pre]:pbs-12",
    // The copy button alone is beside the first line. Code that scrolls stops at
    // a border, and would go on under a padding.
    withCopy: "*:data-[slot=code-block-pre]:border-r-40 *:data-[slot=code-block-pre]:border-transparent",
    controls: "flex shrink-0 gap-1 overflow-visible rounded-md p-0",
    corner: "absolute top-2 right-2",
    // A pill in a wash of the theme, which hides the code that scrolls under it.
    toolbar: "sticky top-(--controls-top) mt-2 mr-2 mb-2 self-start [justify-self:right] rounded-full bg-[color-mix(in_oklab,currentColor_7%,var(--code-background))] p-0.5 *:rounded-full",
    // Over those of a ghost Button and Toggle: the colors of the code theme.
    control: "hover:bg-current/10 aria-pressed:bg-current/15",
} as const;

const codeBlockClasses = {
    base: "relative scrollbar-none overflow-auto rounded-xl border has-[>pre:focus-visible]:outline-2 has-[>pre:focus-visible]:outline-offset-2 has-[>pre:focus-visible]:outline-primary",
    variants: {
        height: {
            short: "max-h-96 [--controls-top:0.5rem]",
            // Clipped and not scrolled, so that the buttons stick to the page.
            full: "overflow-clip [--controls-top:var(--code-block-top,0.5rem)]",
        },
    },
};

/** Every theme of `@sgx4u/code`: the light ones, then the dark ones. */
export const codeBlockThemes = [
    "light",
    "paper",
    "rose",
    "frost",
    "sage",
    "dark",
    "midnight",
    "forest",
    "sunset",
    "contrast",
] as const;

/** A value of the CodeBlock's `theme` and `darkTheme` Props. */
export type CodeBlockThemeType = (typeof codeBlockThemes)[number];

/** The Props of the CodeBlock: the source of their values and defaults. */
export const codeBlockProps = {
    code: { type: "text", required: true },
    language: { type: "text", default: "tsx" },
    label: { type: "text", default: "Code" },
    controls: { type: "boolean", default: true },
    lineNumbers: { type: "boolean", default: false },
    markedLines: { type: "text" },
    theme: {
        type: "enum",
        values: codeBlockThemes as readonly CodeBlockThemeType[],
    },
    darkTheme: {
        type: "enum",
        values: codeBlockThemes as readonly CodeBlockThemeType[],
    },
} as const;

/**
 * The CodeBlock: code in the colors of its language.
 */
export const codeBlockDefinition: ComponentDefinitionType<
    typeof codeBlockProps
> = /* @__PURE__ */ defineComponent({
    name: "CodeBlock",
    description: "Code in the colors of its language.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "region", nameRequired: true },
    },
    children: [],
    props: codeBlockProps,
    nameProp: "label",
    classes: { base: codeBlockClasses.base },
});

/**
 * Gives the classes of the region of a CodeBlock, which is as high as its code
 * when it is expanded.
 *
 * @example
 * codeBlockClassName(false);
 * @see {@link codeBlockPartClassName} Gives those of what is in it.
 */
export function codeBlockClassName(isExpanded: boolean): string {
    return classNameOf(codeBlockClasses, {
        height: isExpanded ? "full" : "short",
    });
}

/**
 * Gives the classes of one piece of a CodeBlock.
 *
 * @example
 * codeBlockPartClassName("controls");
 * @see {@link codeBlockClassName} Gives those of the region.
 */
export function codeBlockPartClassName(part: CodeBlockPartType): string {
    return partClasses[part];
}

/**
 * Gives the class a theme of `@sgx4u/code` colors one kind of code by.
 *
 * @example
 * codeColorOf("keyword"); // "code-keyword"
 */
export function codeColorOf(kind: CodeTokenKindType): string {
    return `code-${kind}`;
}

/**
 * Says whether a line, counted from 1, is one of `markedLines`: numbers and
 * ranges with commas between.
 *
 * @example
 * isLineMarked("2, 4-6", 5); // true
 */
export function isLineMarked(markedLines: string, line: number): boolean {
    return markedLines.split(",").some((range) => {
        const [from = 0, to = from] = range.split("-").map(Number);

        return line >= from && line <= to;
    });
}
