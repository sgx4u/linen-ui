/**
 * The module of the Trace: its Parts, arranged from an array of steps.
 */

import type { ReactElement, ReactNode } from "react";
import { isDrawn } from "linen-ui/react";
import {
    Trace,
    TraceContent,
    TraceDescription,
    TraceIcon,
    TraceItem,
    TraceLine,
    TraceLink,
    TraceTitle,
    TraceTrigger,
    type TraceItemPropsType,
    type TraceLinkPropsType,
    type TracePropsType,
} from "../../../elements/trace/react/trace.js";

/** One line of a `TraceModule`. */
export type TraceModuleItemType = Pick<
    TraceItemPropsType,
    "status" | "defaultOpen" | "openWhileRunning"
> & {
    /** What the line says. */
    readonly title: ReactNode;
    /** A few quiet words after the title. */
    readonly description?: ReactNode;
    /** Its icon. With none, it is one for the `status`. */
    readonly icon?: ReactNode;
    /** What the line opens under it. */
    readonly content?: ReactNode;
    /** The lines it opens under it, after the `content`. */
    readonly items?: readonly TraceModuleItemType[] | undefined;
    /** The page it leads to, in a new tab. A line with a page opens nothing. */
    readonly href?: string | undefined;
};

/** The words of every line that opens a new tab, also of those inside another. */
type NewTabType = Pick<TraceLinkPropsType, "newTabLabel">;

/** The Props of a `TraceItemModule`: one line, and those of a `TraceItem`. */
export type TraceItemModulePropsType = Omit<
    TraceItemPropsType,
    keyof TraceModuleItemType
> &
    TraceModuleItemType &
    NewTabType;

/** The Props of a `TraceModule`: those of a `Trace`, and its lines. */
export type TraceModulePropsType = TracePropsType &
    NewTabType & {
        /** The lines, in order, before the children. */
        readonly items?: readonly TraceModuleItemType[] | undefined;
    };

/**
 * Renders a whole Trace from an array. A line with `content` or `items` opens
 * them, one with an `href` is a link, and the others only tell.
 *
 * @example
 * <TraceModule
 *     items={[
 *         { title: "Installed 41 packages", description: "8s" },
 *         { title: "Running the tests", status: "running" },
 *         { title: "Publish", status: "pending" },
 *     ]}
 * />
 * @see {@link Trace} Composes the Parts by hand.
 */
export function TraceModule({
    items = [],
    newTabLabel,
    children,
    ...props
}: TraceModulePropsType): ReactElement {
    return (
        <Trace {...props}>
            {items.map((item, index) => (
                <TraceItemModule
                    key={index}
                    {...item}
                    newTabLabel={newTabLabel}
                />
            ))}
            {children}
        </Trace>
    );
}

/**
 * Renders one line of a Trace, and what it opens: the `content`, the `items`, then
 * the children. Put it in a `Trace` beside items of your own.
 *
 * @example
 * <TraceItemModule title="Edited page.tsx" content="2 lines changed" />
 * @see {@link TraceModule} Renders a whole Trace of them.
 */
export function TraceItemModule({
    title,
    description,
    icon,
    content,
    items,
    href,
    newTabLabel,
    children,
    ...item
}: TraceItemModulePropsType): ReactElement {
    const words = (
        <>
            <TraceIcon>{icon}</TraceIcon>
            <TraceTitle>{title}</TraceTitle>
            {isDrawn(description) && (
                <TraceDescription>{description}</TraceDescription>
            )}
        </>
    );
    if (href !== undefined) {
        return (
            <TraceItem {...item}>
                <TraceLink
                    href={href}
                    target="_blank"
                    newTabLabel={newTabLabel}
                >
                    {words}
                </TraceLink>
            </TraceItem>
        );
    }
    const hasItems = items !== undefined && items.length > 0;
    if (!isDrawn(content) && !hasItems && !isDrawn(children)) {
        return (
            <TraceItem {...item}>
                <TraceLine>{words}</TraceLine>
            </TraceItem>
        );
    }

    return (
        <TraceItem {...item}>
            <TraceTrigger>{words}</TraceTrigger>
            <TraceContent>
                {content}
                {hasItems && (
                    <TraceModule items={items} newTabLabel={newTabLabel} />
                )}
                {children}
            </TraceContent>
        </TraceItem>
    );
}
