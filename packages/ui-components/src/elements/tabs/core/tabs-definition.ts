/**
 * The styled Tabs' Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Tabs' `orientation` Prop. */
export type TabsOrientationType = keyof typeof tabsOrientationClasses;

/** A value of the Tabs' `variant` Prop. */
export type TabsVariantType = keyof typeof tabListVariantClasses;

const tabsOrientationClasses = {
    horizontal: "flex-col",
    vertical: "flex-row",
} as const;

const tabsClasses = {
    base: "flex w-full gap-3",
    variants: { orientation: tabsOrientationClasses },
};

const tabListVariantClasses = {
    filled: "rounded-xl bg-muted-accent p-1 [--hint-color:var(--color-muted-accent)]",
    pill: "rounded-full bg-muted-accent p-1 [--hint-color:var(--color-muted-accent)]",
    outline: "p-1",
    underline: "rounded-t-xl bg-muted-accent [--hint-color:var(--color-muted-accent)]",
} as const;

const tabListOrientationClasses = {
    horizontal: "w-max scrollbar-none flex-row",
    vertical: "h-max flex-col",
} as const;

const tabListClasses = {
    base: "relative isolate flex max-w-full shrink-0 gap-1 overflow-auto [anchor-scope:--tab]",
    variants: {
        variant: tabListVariantClasses,
        orientation: tabListOrientationClasses,
    },
};

const tabVariantClasses = {
    filled: "rounded-lg not-supports-[anchor-scope:--tab]:aria-selected:bg-background",
    pill: "rounded-full not-supports-[anchor-scope:--tab]:aria-selected:bg-background",
    outline: "border border-transparent not-supports-[anchor-scope:--tab]:aria-selected:border-border",
    underline: "not-supports-[anchor-scope:--tab]:aria-selected:underline",
} as const;

const tabClasses = {
    base: "inline-flex min-h-8 shrink-0 cursor-pointer scroll-mx-14 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 aria-selected:text-foreground aria-selected:[anchor-name:--tab]",
    variants: { variant: tabVariantClasses },
};

const tabMarkerVariantClasses = {
    filled: "rounded-lg bg-background shadow-sm forced-colors:border-2 forced-colors:border-[Highlight]",
    // The edge that leads goes first and a little too far, and the other one
    // follows, so the pill stretches on the way.
    pill: "right-[anchor(right)] bottom-[anchor(bottom)] h-auto w-auto rounded-full bg-background shadow-sm [--follow:var(--transition-duration-slow)_var(--ease-appear)_80ms] [--lead:var(--transition-duration-slow)_cubic-bezier(0.34,1.15,0.64,1)] [transition:top_var(--lead),left_var(--lead),right_var(--follow),bottom_var(--follow)] data-next:[transition:top_var(--follow),left_var(--follow),right_var(--lead),bottom_var(--lead)] motion-reduce:[transition:none]! rtl:not-data-next:[transition:top_var(--lead),left_var(--follow),right_var(--lead),bottom_var(--follow)] rtl:data-next:[transition:top_var(--follow),left_var(--lead),right_var(--follow),bottom_var(--lead)] forced-colors:border-2 forced-colors:border-[Highlight]",
    outline: "rounded-md border",
    underline: "border-b-2 border-primary",
} as const;

const tabMarkerClasses = {
    base: "absolute top-[anchor(top)] left-[anchor(left)] -z-10 h-[anchor-size(height)] w-[anchor-size(width)] transition-[top,left,width,height] duration-normal [position-anchor:--tab] not-supports-[anchor-scope:--tab]:hidden motion-reduce:transition-none",
    variants: { variant: tabMarkerVariantClasses },
};

/** The Props of the Tabs: the source of their values and defaults. */
export const tabsProps = {
    label: { type: "text", required: true },
    tabs: { type: "text-list", required: true },
    defaultValue: { type: "text" },
    variant: {
        type: "enum",
        values: Object.keys(tabListVariantClasses) as TabsVariantType[],
        default: "filled",
    },
    orientation: {
        type: "enum",
        values: Object.keys(tabsOrientationClasses) as TabsOrientationType[],
        default: "horizontal",
    },
} as const;

/**
 * The Tabs: a row of tabs, of which the chosen one shows its panel.
 */
export const tabsDefinition: ComponentDefinitionType<typeof tabsProps> =
    /* @__PURE__ */ defineComponent({
        name: "Tabs",
        description: "Shows one panel at a time.",
        pattern: "static",
        parts: {
            root: { element: "div" },
            list: { element: "div", role: "tablist" },
            tab: { element: "button", role: "tab" },
            panel: { element: "div", role: "tabpanel" },
        },
        children: ["TabPanel"],
        props: tabsProps,
        classes: tabsClasses,
    });

/**
 * Gives the classes of the element around the tabs and the panels.
 *
 * @example
 * tabsClassName("horizontal");
 * @see {@link tabsDefinition} The Definition of the Tabs.
 */
export function tabsClassName(orientation: TabsOrientationType): string {
    return classNameOf(tabsClasses, { orientation });
}

/**
 * Gives the classes of the row of tabs. A row that is too long scrolls, with no
 * scrollbar.
 *
 * @example
 * tabListClassName({ variant: "filled", orientation: "horizontal" });
 * @see {@link tabsDefinition} The Definition of the Tabs.
 */
export function tabListClassName(input: {
    /** The variant to draw. */
    readonly variant: TabsVariantType;
    /** The orientation to draw. */
    readonly orientation: TabsOrientationType;
}): string {
    return classNameOf(tabListClasses, input);
}

/**
 * Gives the classes of one tab. Where the browser cannot move the marker to
 * the chosen tab, the tab draws its own.
 *
 * @example
 * tabClassName("filled");
 * @see {@link tabsDefinition} The Definition of the Tabs.
 */
export function tabClassName(variant: TabsVariantType): string {
    return classNameOf(tabClasses, { variant });
}

/**
 * Gives the classes of the marker, which slides to the chosen tab.
 *
 * @example
 * tabMarkerClassName("filled");
 * @see {@link tabsDefinition} The Definition of the Tabs.
 */
export function tabMarkerClassName(variant: TabsVariantType): string {
    return classNameOf(tabMarkerClasses, { variant });
}

/**
 * Gives the classes that put the fade of a ScrollArea over one edge of the row
 * of tabs. It stays there while the row scrolls, and takes no room in it:
 * `--tab-gap` and `--tab-padding` are those of the row. It is solid under its
 * arrow, and a pixel wider than the row, so no tab shows at the edge.
 *
 * @example
 * tabHintClassName("left");
 * @see {@link tabListClassName} Gives the classes of the row.
 */
export function tabHintClassName(edge: "left" | "right"): string {
    // The left one is first in the row, and last in a right-to-left one.
    const place = {
        left: "left-[calc(-1px-var(--tab-padding,0.25rem))] order-first mr-[calc(-3.5rem-var(--tab-gap,0.25rem))] justify-start pl-1 rtl:order-last rtl:justify-end",
        right: "right-[calc(-1px-var(--tab-padding,0.25rem))] order-last ml-[calc(-3.5rem-var(--tab-gap,0.25rem))] justify-end pr-1 rtl:order-first rtl:justify-start",
    };

    return `sticky w-14 shrink-0 cursor-pointer self-stretch [--hint-solid:1.5rem] ${place[edge]}`;
}
