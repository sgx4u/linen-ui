/**
 * The Parts of the styled Empty. Markup and classes only: they share no state.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { Inbox } from "lucide-react";
import { cn } from "linen-ui";
import {
    emptyClassName,
    emptyPartClassName,
} from "../core/empty-definition.js";

/** The Props of an `Empty`, an `EmptyIcon` and an `EmptyActions`: those of a `div`. */
export type EmptyPartPropsType = ComponentPropsWithRef<"div">;

/** The Props of an `EmptyTitle` and an `EmptyDescription`: those of a `p`. */
export type EmptyTextPropsType = ComponentPropsWithRef<"p">;

/**
 * Holds what a place that has nothing in it yet says. Compose the Parts inside
 * it, in any order. It has no role and no accessible name.
 *
 * @example
 * <Empty>
 *     <EmptyIcon><Inbox /></EmptyIcon>
 *     <EmptyTitle>No files</EmptyTitle>
 *     <EmptyDescription>Upload one to start.</EmptyDescription>
 *     <EmptyActions><Button label="Upload" /></EmptyActions>
 * </Empty>
 * @see EmptyModule, the whole of it from a few Props.
 */
export function Empty({
    className,
    ...props
}: EmptyPartPropsType): ReactElement {
    return (
        <div
            {...props}
            // Last, because a class looks for it.
            data-slot="empty"
            className={cn(emptyClassName(), className)}
        />
    );
}

/**
 * Renders the picture above the words, an inbox when it has no children. A
 * screen reader skips it.
 *
 * @example
 * <EmptyIcon><Search /></EmptyIcon>
 * @see {@link Empty}
 */
export function EmptyIcon({
    children = <Inbox />,
    className,
    ...props
}: EmptyPartPropsType): ReactElement {
    return (
        <div
            data-slot="empty-icon"
            aria-hidden="true"
            {...props}
            className={cn(emptyPartClassName("icon"), className)}
        >
            {children}
        </div>
    );
}

/**
 * Renders what is missing, in a few words.
 *
 * @example
 * <EmptyTitle>No files</EmptyTitle>
 * @see {@link Empty}
 */
export function EmptyTitle({
    className,
    ...props
}: EmptyTextPropsType): ReactElement {
    return (
        <p
            {...props}
            // Last, because a class looks for it.
            data-slot="empty-title"
            className={cn(emptyPartClassName("title"), className)}
        />
    );
}

/**
 * Renders a line more about it.
 *
 * @example
 * <EmptyDescription>Upload one to start.</EmptyDescription>
 * @see {@link Empty}
 */
export function EmptyDescription({
    className,
    ...props
}: EmptyTextPropsType): ReactElement {
    return (
        <p
            data-slot="empty-description"
            {...props}
            className={cn(emptyPartClassName("description"), className)}
        />
    );
}

/**
 * Renders a row for the next step, such as a Button and a Link.
 *
 * @example
 * <EmptyActions><Button label="Upload" /></EmptyActions>
 * @see {@link Empty}
 */
export function EmptyActions({
    className,
    ...props
}: EmptyPartPropsType): ReactElement {
    return (
        <div
            data-slot="empty-actions"
            {...props}
            className={cn(emptyPartClassName("actions"), className)}
        />
    );
}
