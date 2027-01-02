/**
 * One step of a TimelineModule. A TimelineItem Node in a Page document renders
 * through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    TimelineConnector,
    TimelineContent,
    TimelineItem,
    TimelineStep,
    type TimelineConnectorPropsType,
    type TimelineContentPropsType,
    type TimelineItemPropsType,
    type TimelineStepPropsType,
} from "../../../elements/timeline/react/timeline-item.js";
import { isDrawn, textBefore } from "linen-ui/react";

/** The Props of a `TimelineItemModule`: those of `TimelineItem`, its words and its Parts. */
export type TimelineItemModulePropsType = TimelineItemPropsType & {
    /** The words of the step, before its children. */
    readonly text?: string | undefined;
    /**
     * What the marker shows, such as an icon or a number, in place of its dot or
     * its mark. A screen reader skips it.
     */
    readonly step?: ReactNode;
    /** More Props for the marker. */
    readonly stepProps?: TimelineStepPropsType | undefined;
    /** More Props for the line to the next step. */
    readonly connectorProps?: TimelineConnectorPropsType | undefined;
    /** More Props for the box of the content. */
    readonly contentProps?: TimelineContentPropsType | undefined;
};

/**
 * Renders one step of a Timeline in an `li` element.
 *
 * Its content is `text`, then the children; with neither,
 * only the marker is drawn. An `active` item is the current step, and a
 * `completed` or a `failed` one also says so in words that are not shown,
 * read before the content.
 *
 * @example
 * <TimelineItemModule status="completed" text="Ordered" />
 * @see {@link TimelineItem} Composes the Parts by hand.
 * @see Timeline, the list that holds the steps.
 */
export function TimelineItemModule({
    text,
    step,
    stepProps,
    connectorProps,
    contentProps,
    children,
    ...root
}: TimelineItemModulePropsType): ReactElement {
    return (
        <TimelineItem {...root}>
            <TimelineStep {...stepProps}>{step}</TimelineStep>
            <TimelineConnector {...connectorProps} />
            {(text !== undefined || isDrawn(children)) && (
                <TimelineContent {...contentProps}>
                    {textBefore(text, children)}
                </TimelineContent>
            )}
        </TimelineItem>
    );
}
