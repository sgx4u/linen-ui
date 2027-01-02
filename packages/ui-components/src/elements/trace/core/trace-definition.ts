/**
 * The Trace's Definition: a list of lines, each with an icon, a title and a
 * description, that says what was done, is being done or comes next.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The state of the work that a line of a Trace tells about. */
export type TraceStatusType = keyof typeof titleStatusClasses;
/** The name of a Part of a Trace that has classes of its own. */
export type TracePartType = keyof typeof partClasses;

const traceClasses = {
    base: "flex w-full min-w-0 flex-col gap-0.5 text-sm",
};

const lineClasses = {
    base: "flex min-h-8 w-full min-w-0 items-center gap-2 rounded-md px-2 py-1 text-start text-sm font-normal text-foreground",
};

const titleStatusClasses = {
    done: "",
    // A light band moves over the words. With no motion they have one color.
    running: "shimmer",
    error: "text-danger-dark",
    pending: "text-muted-foreground",
} as const;

const titleClasses = {
    base: "min-w-0 truncate",
    variants: { status: titleStatusClasses },
};

const iconClasses = {
    base: "flex size-4 shrink-0 items-center justify-center text-muted-foreground *:size-4",
    variants: {
        status: {
            done: "",
            running: "",
            error: "text-danger-dark",
            pending: "",
        },
    },
};

const partClasses = {
    // Holds the words for a screen reader, which would else make the page scroll.
    item: "relative min-w-0",
    // Over those of the button of a Collapsible, whose words are in a span.
    trigger: "group/trace justify-start gap-2 [&>span]:contents",
    press: "cursor-pointer no-underline transition-colors hover:bg-muted-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none",
    arrow: "size-3.5 shrink-0 text-muted-foreground transition-transform group-aria-expanded/trace:rotate-90 motion-reduce:transition-none rtl:-scale-x-100 rtl:group-aria-expanded/trace:-rotate-90",
    away: "size-3.5 shrink-0 text-muted-foreground rtl:-scale-x-100",
    description: "shrink-0 text-xs text-muted-foreground tabular-nums",
    // The line at its start is under the middle of the icon above it.
    content: "ms-4 border-s py-1 ps-3 pe-0 text-sm text-muted-foreground",
} as const;

const traceProps = {} as const;

/** The Trace: a list of lines about work, each a TraceItem. */
export const traceDefinition: ComponentDefinitionType<typeof traceProps> =
    /* @__PURE__ */ defineComponent({
        name: "Trace",
        description: "A list of lines that says what was done and what is being done.",
        pattern: "static",
        parts: { root: { element: "ul", role: "list" } },
        children: ["TraceItem"],
        props: traceProps,
        classes: traceClasses,
    });

/**
 * Gives the classes of the list.
 *
 * @example
 * traceClassName();
 * @see {@link traceLineClassName} Gives those of a line in it.
 */
export function traceClassName(): string {
    return classNameOf(traceClasses);
}

/**
 * Gives the classes of one line, also when it is a button or a link.
 *
 * @example
 * traceLineClassName();
 * @see {@link traceClassName} Gives those of the list around it.
 */
export function traceLineClassName(): string {
    return classNameOf(lineClasses);
}

/**
 * Gives the classes of the title of a line. It stays on one line, and a light
 * moves over it while the work is running.
 *
 * @example
 * traceTitleClassName("running");
 * @see {@link traceIconClassName} Gives those of the icon before it.
 */
export function traceTitleClassName(status: TraceStatusType): string {
    return classNameOf(titleClasses, { status });
}

/**
 * Gives the classes of the box around the icon of a line.
 *
 * @example
 * traceIconClassName("error");
 * @see {@link traceTitleClassName} Gives those of the title after it.
 */
export function traceIconClassName(status: TraceStatusType): string {
    return classNameOf(iconClasses, { status });
}

/**
 * Gives the classes of one of the other Parts of a Trace.
 *
 * @example
 * tracePartClassName("content");
 * @see {@link traceClassName} Gives those of the list around them.
 */
export function tracePartClassName(part: TracePartType): string {
    return partClasses[part];
}
