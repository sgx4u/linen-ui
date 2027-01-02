/**
 * The Parts of the styled Trace: a list, and lines that only tell, open more
 * under them, or lead to another page.
 */

import {
    createContext,
    useContext,
    useState,
    type ComponentPropsWithRef,
    type HTMLAttributeAnchorTarget,
    type ReactElement,
    type ReactNode,
} from "react";
import { ArrowUpRight, ChevronRight, CircleDashed, X } from "lucide-react";
import { cn } from "linen-ui";
import { isDrawn, safeUrl } from "linen-ui/react";
import {
    traceClassName,
    traceIconClassName,
    traceLineClassName,
    tracePartClassName,
    traceTitleClassName,
    type TraceStatusType,
} from "../core/trace-definition.js";
import { traceItemProps } from "../core/trace-item-definition.js";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
    type CollapsibleContentPropsType,
    type CollapsibleTriggerPropsType,
} from "../../collapsible/react/collapsible.js";
import { Icon } from "../../icon/react/icon.js";
import { Loader } from "../../loader/react/loader.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The Props of a `Trace`: those of a `ul`. */
export type TracePropsType = ComponentPropsWithRef<"ul">;

/** The Props of a `TraceItem`: its state, and those of a `li`. */
export type TraceItemPropsType = ComponentPropsWithRef<"li"> & {
    /**
     * The state of the work: `done`, `running`, `error` or `pending`. A screen
     * reader does not hear it, so the title says it too, as "Running the tests".
     *
     * @defaultValue `"done"`
     */
    readonly status?: TraceStatusType | undefined;
    /** Whether its content is shown. Giving it controls the item. */
    readonly open?: boolean | undefined;
    /**
     * Whether one that is not controlled starts open.
     *
     * @defaultValue `false`
     */
    readonly defaultOpen?: boolean | undefined;
    /**
     * Shows the content while the `status` is `running` and hides it after,
     * until the reader opens or closes it.
     *
     * @defaultValue `false`
     */
    readonly openWhileRunning?: boolean | undefined;
    /** Runs when the reader opens or closes it. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
};

/** The Props of the Parts of a line: those of a `span`. */
export type TraceTextPropsType = ComponentPropsWithRef<"span">;

/** The Props of a `TraceTrigger`: those of a `button`. */
export type TraceTriggerPropsType = Omit<
    CollapsibleTriggerPropsType,
    "variant" | "headingLevel" | "hideArrow"
>;

/** The Props of a `TraceLink`: those of an `a`, and where it opens. */
export type TraceLinkPropsType = ComponentPropsWithRef<"a"> & {
    /** The page it leads to. A URL that can run script is left out. */
    readonly href: string;
    /**
     * Where the page opens. `_blank` is a new tab, and the line says so with an
     * arrow and in words.
     */
    readonly target?: HTMLAttributeAnchorTarget | undefined;
    /**
     * What a screen reader reads after the title of one that opens a new tab.
     *
     * @defaultValue `"(opens in a new tab)"`
     */
    readonly newTabLabel?: string | undefined;
};

const TraceStatusContext = createContext<TraceStatusType>("done");

/**
 * Renders a list of lines about work, such as the steps of an agent, a build or
 * an import. Each line is in a `TraceItem`, and an item can hold another Trace.
 *
 * @example
 * <Trace>
 *     <TraceItem status="running">
 *         <TraceLine>
 *             <TraceIcon />
 *             <TraceTitle>Running the tests</TraceTitle>
 *         </TraceLine>
 *     </TraceItem>
 * </Trace>
 * @see TraceModule, the whole of it from an array.
 */
export function Trace({ className, ...props }: TracePropsType): ReactElement {
    return (
        <ul
            data-slot="trace"
            // Safari takes the role from a list without marks.
            role="list"
            {...props}
            className={cn(traceClassName(), className)}
        />
    );
}

/**
 * Holds one line, and what a `TraceTrigger` in it opens.
 *
 * @example
 * <TraceItem>
 *     <TraceTrigger><TraceTitle>Edited 2 files</TraceTitle></TraceTrigger>
 *     <TraceContent>page.tsx and layout.tsx</TraceContent>
 * </TraceItem>
 * @see {@link Trace}
 */
export function TraceItem({
    status = traceItemProps.status.default,
    open,
    defaultOpen = traceItemProps.defaultOpen.default,
    openWhileRunning = traceItemProps.openWhileRunning.default,
    onOpenChange,
    className,
    children,
    ...props
}: TraceItemPropsType): ReactElement {
    // What the reader chose counts more than the status.
    const [chosen, setChosen] = useState<boolean>();
    const isShown =
        open ??
        chosen ??
        (defaultOpen || (openWhileRunning && status === "running"));

    return (
        <TraceStatusContext value={status}>
            <li
                data-slot="trace-item"
                data-status={status}
                {...props}
                className={cn(tracePartClassName("item"), className)}
            >
                <Collapsible
                    open={isShown}
                    onOpenChange={(next) => {
                        setChosen(next);
                        onOpenChange?.(next);
                    }}
                >
                    {children}
                </Collapsible>
            </li>
        </TraceStatusContext>
    );
}

/**
 * Renders a line that only tells. It is no button and takes no focus. Put it in
 * the trigger of a Dialog or a Sheet to open one from it.
 *
 * @example
 * <TraceLine><TraceIcon /><TraceTitle>Read 3 files</TraceTitle></TraceLine>
 * @see {@link TraceTrigger} Opens more under it.
 * @see {@link TraceLink} Leads to another page.
 */
export function TraceLine({
    className,
    ...props
}: TraceTextPropsType): ReactElement {
    return (
        <span
            data-slot="trace-line"
            {...props}
            className={cn(traceLineClassName(), className)}
        />
    );
}

/**
 * Renders a line that opens and closes the `TraceContent` of its item.
 *
 * @throws {Error} When it is not inside a `TraceItem`.
 * @example
 * <TraceTrigger><TraceIcon /><TraceTitle>Edited 2 files</TraceTitle></TraceTrigger>
 * @see {@link TraceContent}
 */
export function TraceTrigger({
    className,
    children,
    ...props
}: TraceTriggerPropsType): ReactElement {
    return (
        <CollapsibleTrigger
            data-slot="trace-trigger"
            {...props}
            hideArrow
            className={cn(
                traceLineClassName(),
                tracePartClassName("press"),
                tracePartClassName("trigger"),
                className,
            )}
        >
            {children}
            <ChevronRight
                className={tracePartClassName("arrow")}
                aria-hidden="true"
            />
        </CollapsibleTrigger>
    );
}

/**
 * Renders a line that is a link.
 *
 * @example
 * <TraceLink href="https://react.dev" target="_blank">
 *     <TraceTitle>React documentation</TraceTitle>
 * </TraceLink>
 * @see {@link TraceLine} A line that leads nowhere.
 */
export function TraceLink({
    href,
    target,
    newTabLabel = "(opens in a new tab)",
    className,
    children,
    ...props
}: TraceLinkPropsType): ReactElement {
    return (
        <a
            data-slot="trace-link"
            target={target}
            {...(target === "_blank" && { rel: "noopener noreferrer" })}
            {...props}
            href={safeUrl(href, "href")}
            className={cn(
                traceLineClassName(),
                tracePartClassName("press"),
                className,
            )}
        >
            {children}
            {target === "_blank" && (
                <>
                    <VisuallyHidden>{newTabLabel}</VisuallyHidden>
                    <ArrowUpRight
                        className={tracePartClassName("away")}
                        aria-hidden="true"
                    />
                </>
            )}
        </a>
    );
}

/** Gives the icon a line has when it names none: one for its state. */
function statusIcon(status: TraceStatusType): ReactNode {
    return {
        done: <Icon name="check" size="sm" />,
        running: <Loader />,
        error: <X />,
        pending: <CircleDashed />,
    }[status];
}

/**
 * Renders the icon of a line. Without children it is one for the state of the
 * item. A screen reader skips it.
 *
 * @example
 * <TraceIcon><Terminal /></TraceIcon>
 * @see {@link TraceTitle}
 */
export function TraceIcon({
    className,
    children,
    ...props
}: TraceTextPropsType): ReactElement {
    const status = useContext(TraceStatusContext);

    return (
        <span
            data-slot="trace-icon"
            aria-hidden="true"
            {...props}
            className={cn(traceIconClassName(status), className)}
        >
            {isDrawn(children) ? children : statusIcon(status)}
        </span>
    );
}

/**
 * Renders what the line says, on one line. It is the accessible name of a line
 * that opens or leads somewhere, so write what happened: "Edited page.tsx".
 *
 * @example
 * <TraceTitle>Edited page.tsx</TraceTitle>
 * @see {@link TraceDescription}
 */
export function TraceTitle({
    className,
    ...props
}: TraceTextPropsType): ReactElement {
    const status = useContext(TraceStatusContext);

    return (
        <span
            data-slot="trace-title"
            {...props}
            className={cn(traceTitleClassName(status), className)}
        />
    );
}

/**
 * Renders a few quiet words after the title, such as a count or a duration. They
 * are never cut off.
 *
 * @example
 * <TraceDescription>8s</TraceDescription>
 * @see {@link TraceTitle}
 */
export function TraceDescription({
    className,
    ...props
}: TraceTextPropsType): ReactElement {
    return (
        <span
            data-slot="trace-description"
            {...props}
            className={cn(tracePartClassName("description"), className)}
        />
    );
}

/**
 * Renders what the `TraceTrigger` of its item opens. The search of the browser
 * finds words in it while it is closed.
 *
 * @throws {Error} When it is not inside a `TraceItem`.
 * @example
 * <TraceContent>page.tsx and layout.tsx</TraceContent>
 * @see {@link TraceTrigger}
 */
export function TraceContent({
    className,
    ...props
}: CollapsibleContentPropsType): ReactElement {
    return (
        <CollapsibleContent
            data-slot="trace-content"
            {...props}
            className={cn(tracePartClassName("content"), className)}
        />
    );
}
