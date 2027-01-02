/**
 * The module of the Tour: its Parts, arranged from a list of stops. A Tour Node
 * in a Page document renders through it.
 */

import type { ReactElement } from "react";
import { useValue, wordsOr } from "linen-ui/react";
import {
    Button,
    type ButtonPropsType,
} from "../../../elements/button/react/button.js";
import { tourProps } from "../../../elements/tour/core/tour-definition.js";
import {
    TourActions,
    TourBody,
    TourContent,
    TourDescription,
    TourNext,
    TourPrevious,
    TourProgress,
    Tour,
    TourSkip,
    TourTitle,
    type TourButtonPropsType,
    type TourContentPropsType,
    type TourPropsType,
    type TourStepType,
} from "../../../elements/tour/react/tour.js";

export type { TourStepType } from "../../../elements/tour/react/tour.js";

/** The Props of a `TourModule`: those of a `Tour`, and its Parts. */
export type TourModulePropsType = Omit<TourPropsType, "children" | "steps"> & {
    /** The stops, in order. Left out, they are made from `titles`. */
    readonly steps?: readonly TourStepType[] | undefined;
    /**
     * The title of each stop. With `titles` it also draws the button that starts
     * the Tour.
     */
    readonly titles?: readonly string[] | undefined;
    /** What each stop tells, in the order of `titles`. */
    readonly contents?: readonly string[] | undefined;
    /** The `id` of the part of the page each stop is about, such as `prices`. */
    readonly anchors?: readonly string[] | undefined;
    /**
     * The words of the button. Blank ones count as none.
     * @defaultValue `"Start tour"`
     */
    readonly triggerLabel?: string | undefined;
    /** Props for the button. */
    readonly triggerProps?: ButtonPropsType | undefined;
    /** Props for the `TourContent`, such as the `padding` around the lit part. */
    readonly contentProps?: TourContentPropsType | undefined;
    /** Props for the `TourSkip`. */
    readonly skipProps?: TourButtonPropsType | undefined;
    /** Props for the `TourPrevious`. */
    readonly previousProps?: TourButtonPropsType | undefined;
    /** Props for the `TourNext`. */
    readonly nextProps?: TourButtonPropsType | undefined;
};

/** The selector of an id, made without the `CSS` that a server does not have. */
function selectorOf(anchor = ""): string {
    const id = anchor.replace(/^#/u, "").replaceAll(/["\\]/gu, String.raw`\$&`);

    return `[id="${id}"]`;
}

/**
 * Renders a card beside one part of the page after another, and makes the rest of
 * the page darker.
 *
 * The part is scrolled into view, and it still works under the light. Focus is in
 * the card. Skip, Done and Escape end the Tour.
 *
 * @example
 * <TourModule
 *     defaultOpen
 *     steps={[
 *         { target: "#search", title: "Search", content: "Finds any page." },
 *         { target: "#new", title: "New page", side: "left" },
 *     ]}
 * />
 * @see {@link Tour} Composes the Parts by hand.
 */
export function TourModule({
    titles,
    contents = [],
    anchors = [],
    triggerLabel,
    triggerProps,
    steps = titles?.map((title, place) => ({
        title,
        content: contents[place],
        target: selectorOf(anchors[place]),
    })) ?? [],
    open: openProp,
    defaultOpen = tourProps.defaultOpen.default,
    onOpenChange,
    contentProps,
    skipProps,
    previousProps,
    nextProps,
    ...root
}: TourModulePropsType): ReactElement {
    const [open, setOpen] = useValue({
        value: openProp,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });
    if (steps.length === 0) return <></>;

    return (
        <Tour {...root} steps={steps} open={open} onOpenChange={setOpen}>
            {titles !== undefined && (
                <Button
                    variant="outline"
                    {...triggerProps}
                    onClick={(event) => {
                        setOpen(true);

                        return triggerProps?.onClick?.(event);
                    }}
                >
                    {wordsOr(triggerLabel, tourProps.triggerLabel.default)}
                </Button>
            )}
            <TourContent {...contentProps}>
                <TourBody>
                    <TourProgress />
                    <TourTitle />
                    <TourDescription />
                </TourBody>
                <TourActions>
                    <TourNext {...nextProps} />
                    <TourPrevious {...previousProps} />
                    <TourSkip {...skipProps} />
                </TourActions>
            </TourContent>
        </Tour>
    );
}
