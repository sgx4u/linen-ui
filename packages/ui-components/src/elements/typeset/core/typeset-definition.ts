/**
 * The styled Typeset's Definition: the look of plain HTML, such as an article, a
 * page of docs or the reply of an AI.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Typeset's `size` Prop: how large the words are. */
export type TypesetSizeType = keyof typeof sizeClasses;

/** A value of the Typeset's `leading` Prop: how far apart the lines are. */
export type TypesetLeadingType = keyof typeof leadingClasses;

/** A value of the Typeset's `flow` Prop: the space between two blocks. */
export type TypesetFlowType = keyof typeof flowClasses;

const sizeClasses = {
    xs: "text-xs",
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
    xl: "text-xl",
} as const;

// After the size, whose class also sets a height of the lines.
const leadingClasses = {
    tight: "leading-normal",
    normal: "leading-relaxed",
    loose: "leading-loose",
} as const;

const flowClasses = {
    xs: "[--flow:0.5em]",
    sm: "[--flow:0.75em]",
    md: "[--flow:1.25em]",
    lg: "[--flow:1.5em]",
    xl: "[--flow:2em]",
} as const;

// Each rule leaves out an element with a `data-slot`, which every Component has,
// so a CodeBlock or a Table inside keeps its own look. Every size is in `em`, so
// it follows `size`. A block has space only over it: one that comes in later, as
// in a reply that is still being written, moves nothing that is there.
const blockClasses = [
    "[&>*+*]:mbs-(--flow)",
    "[&_:is(li,blockquote,details,td):not([data-slot])>*+*:not([data-slot])]:mbs-[calc(var(--flow)*0.5)]",
    "[&>*+:is(h1,h2,h3,h4,h5,h6):not([data-slot])]:mbs-[calc(var(--flow)*1.75)]",
    "[&>:is(h1,h2,h3,h4,h5,h6):not([data-slot])+*]:mbs-[calc(var(--flow)*0.6)]",
    "[&>*+hr:not([data-slot])]:mbs-[calc(var(--flow)*1.75)] [&>hr:not([data-slot])+*]:mbs-[calc(var(--flow)*1.75)]",
];

const headingClasses = [
    "[&_:is(h1,h2,h3,h4,h5,h6):not([data-slot])]:font-semibold [&_:is(h1,h2,h3,h4,h5,h6):not([data-slot])]:text-balance",
    "[&_h1:not([data-slot])]:text-[2em] [&_h1:not([data-slot])]:leading-tight [&_h1:not([data-slot])]:font-bold",
    "[&_h2:not([data-slot])]:text-[1.5em] [&_h2:not([data-slot])]:leading-tight",
    "[&_h3:not([data-slot])]:text-[1.25em] [&_h3:not([data-slot])]:leading-snug",
    "[&_h4:not([data-slot])]:text-[1.1em] [&_h4:not([data-slot])]:leading-snug",
    "[&_h6:not([data-slot])]:text-muted-foreground",
];

const wordClasses = [
    "[&_:is(strong,b,th,dt):not([data-slot])]:font-semibold",
    "[&_a:not([data-slot])]:font-medium [&_a:not([data-slot])]:underline [&_a:not([data-slot])]:decoration-muted-dark [&_a:not([data-slot])]:underline-offset-4 [&_a:not([data-slot])]:hover:decoration-current [&_a:not([data-slot])]:focus-visible:outline-2 [&_a:not([data-slot])]:focus-visible:outline-offset-2 [&_a:not([data-slot])]:focus-visible:outline-primary",
    "[&_:is(code,kbd):not([data-slot],pre_*)]:rounded-sm [&_:is(code,kbd):not([data-slot],pre_*)]:bg-muted-light [&_:is(code,kbd):not([data-slot],pre_*)]:px-[0.35em] [&_:is(code,kbd):not([data-slot],pre_*)]:py-[0.15em]",
    "[&_:is(code,kbd,pre):not([data-slot])]:font-mono [&_:is(code,kbd,pre):not([data-slot],pre_*)]:text-[0.875em]",
    "[&_mark:not([data-slot])]:rounded-sm [&_mark:not([data-slot])]:bg-warn-light [&_mark:not([data-slot])]:px-[0.2em] [&_mark:not([data-slot])]:text-inherit",
];

const boxClasses = [
    "[&_:is(ul,ol):not([data-slot])]:ps-[1.5em] [&_ol:not([data-slot])]:list-decimal [&_ul_ul:not([data-slot])]:list-[circle] [&_ul:not([data-slot])]:list-disc",
    "[&_:is(ul,ol):not([data-slot])>li+li]:mbs-[calc(var(--flow)*0.35)] [&_li:not([data-slot])::marker]:text-muted-foreground",
    // A list of tasks has boxes in place of its dots.
    "[&_li:not([data-slot]):has(>input[type=checkbox])]:-ms-[1.5em] [&_li:not([data-slot]):has(>input[type=checkbox])]:list-none [&_li:not([data-slot])>input[type=checkbox]]:me-[0.5em]",
    "[&_blockquote:not([data-slot])]:border-s-2 [&_blockquote:not([data-slot])]:ps-[1em] [&_blockquote:not([data-slot])]:text-muted-foreground",
    "[&_pre:not([data-slot])]:overflow-x-auto [&_pre:not([data-slot])]:rounded-xl [&_pre:not([data-slot])]:border [&_pre:not([data-slot])]:bg-background-light [&_pre:not([data-slot])]:p-[1em]",
    // A wide table scrolls by itself, and not the page.
    "[&_table:not([data-slot])]:block [&_table:not([data-slot])]:w-max [&_table:not([data-slot])]:max-w-full [&_table:not([data-slot])]:overflow-x-auto [&_table:not([data-slot])]:text-[0.9em]",
    // A table from Markdown can set the side of a column with `align`.
    "[&_:is(th,td):not([data-slot])]:border-b [&_:is(th,td):not([data-slot])]:py-[0.6em] [&_:is(th,td):not([data-slot])]:pe-[1.5em] [&_:is(th,td):not([data-slot])]:align-top [&_:is(th,td):not([data-slot])]:wrap-break-word [&_:is(th,td):not([data-slot],[align])]:text-start",
    "[&_:is(img,video):not([data-slot])]:h-auto [&_:is(img,video):not([data-slot])]:max-w-full [&_:is(img,video):not([data-slot])]:rounded-xl",
    "[&_figcaption:not([data-slot])]:mbs-[0.6em] [&_figcaption:not([data-slot])]:text-[0.875em] [&_figcaption:not([data-slot])]:text-muted-foreground",
    "[&_dd:not([data-slot])]:ps-[1.5em] [&_summary:not([data-slot])]:cursor-pointer [&_summary:not([data-slot])]:font-medium",
];

const typesetClasses = {
    base: [
        "min-w-0 wrap-anywhere text-foreground",
        ...blockClasses,
        ...headingClasses,
        ...wordClasses,
        ...boxClasses,
    ].join(" "),
    variants: {
        size: sizeClasses,
        leading: leadingClasses,
        flow: flowClasses,
    },
};

/** The Props of the Typeset: the source of their values and defaults. */
export const typesetProps = {
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as TypesetSizeType[],
        default: "md",
    },
    leading: {
        type: "enum",
        values: Object.keys(leadingClasses) as TypesetLeadingType[],
        default: "normal",
    },
    flow: {
        type: "enum",
        values: Object.keys(flowClasses) as TypesetFlowType[],
        default: "md",
    },
} as const;

/**
 * The Typeset: the look of plain HTML inside it.
 */
export const typesetDefinition: ComponentDefinitionType<typeof typesetProps> =
    /* @__PURE__ */ defineComponent({
        name: "Typeset",
        description: "Gives plain HTML, such as an article, the look of the Theme.",
        pattern: "static",
        parts: { root: { element: "div" } },
        children: "any",
        props: typesetProps,
        classes: typesetClasses,
    });

/**
 * Gives the classes of a Typeset.
 *
 * @example
 * typesetClassName({ size: "md", leading: "normal", flow: "md" });
 * @see {@link typesetDefinition} The Definition of the Typeset.
 */
export function typesetClassName(input: {
    /** How large the words are. */
    readonly size: TypesetSizeType;
    /** How far apart the lines are. */
    readonly leading: TypesetLeadingType;
    /** The space between two blocks. */
    readonly flow: TypesetFlowType;
}): string {
    return classNameOf(typesetClasses, input);
}
