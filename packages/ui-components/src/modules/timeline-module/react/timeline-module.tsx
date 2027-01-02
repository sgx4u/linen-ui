/**
 * The module of the Timeline: its Parts, arranged from a list of steps. A
 * Timeline Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import {
    Timeline,
    type TimelinePropsType,
} from "../../../elements/timeline/react/timeline.js";
import {
    TimelineItemModule,
    type TimelineItemModulePropsType,
} from "./timeline-item-module.js";

/** One step of a `TimelineModule`: the Props of a `TimelineItemModule`. */
export type TimelineModuleItemType = Omit<
    TimelineItemModulePropsType,
    "children" | "content"
> & {
    /** What the step shows after its `text`. */
    readonly content?: ReactNode;
};

/** The Props of a `TimelineModule`: those of a `Timeline`, and its steps. */
export type TimelineModulePropsType = TimelinePropsType & {
    /** The steps, in order. `children` come after them. */
    readonly items?: readonly TimelineModuleItemType[] | undefined;
};

/**
 * Renders a whole Timeline from a list.
 *
 * @example
 * <TimelineModule
 *     items={[
 *         { status: "completed", text: "Ordered" },
 *         { status: "active", text: "Tested", content: "Every check passed." },
 *     ]}
 * />
 * @see Timeline, to compose the Parts by hand.
 */
export function TimelineModule({
    items = [],
    children,
    ...props
}: TimelineModulePropsType): ReactElement {
    return (
        <Timeline {...props}>
            {items.map(({ content, ...item }, index) => (
                // The place of a step is what it is: two may have one text.
                <TimelineItemModule key={index} {...item}>
                    {content}
                </TimelineItemModule>
            ))}
            {children}
        </Timeline>
    );
}
