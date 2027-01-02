/**
 * An input that goes to any page of a long list, beside a Pagination.
 */

import {
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { paginationJumpClassName } from "../core/pagination-definition.js";
import { Input, type InputPropsType } from "../../input/react/input.js";
import type { SmallInputType } from "../../input/react/input-defaults.js";

/** The Props of a PaginationJump, and every other one of an Input. */
export type PaginationJumpPropsType = Omit<
    InputPropsType,
    "value" | "defaultValue" | "children" | "size"
> &
    SmallInputType & {
        /** How many pages there are. */
        readonly count: number;
        /** The current page, from 1. */
        readonly page: number;
        /** Runs with the page the user goes to. */
        readonly onPageChange: (page: number) => void;
    };

/**
 * Renders an input with the current page. Enter goes to the page that is typed,
 * or to the nearest one there is, and puts the current page back when it is no
 * number. Leaving the field goes to the page too. Without a `label` it is named
 * "Go to page".
 *
 * It asks for a page once, and shows the current page after the field is left, so
 * a page that the parent does not take goes away again.
 *
 * @example
 * <PaginationJump count={20} page={page} onPageChange={setPage} />
 * @see PaginationModule, the row of page numbers.
 */
export function PaginationJump({
    count,
    page,
    onPageChange,
    label,
    className,
    onKeyDown,
    onBlur,
    onChange,
    ref,
    ...props
}: PaginationJumpPropsType): ReactElement {
    const field = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => field.current as HTMLInputElement, []);
    /** The page that was asked for last, which the parent may not have yet. */
    const asked = useRef(page);
    // Written into the same input, so focus stays in it.
    useLayoutEffect(() => {
        (field.current as HTMLInputElement).value = String(page);
        asked.current = page;
    }, [page]);

    /** Goes to the page in the field. */
    const go = (): void => {
        const input = field.current as HTMLInputElement;
        const typed = Number.parseInt(input.value, 10);
        const next = Number.isNaN(typed)
            ? page
            : Math.max(1, Math.min(count, typed));
        input.value = String(next);
        if (next !== page && next !== asked.current) onPageChange(next);
        asked.current = next;
    };

    return (
        <Input
            data-slot="pagination-jump"
            size="sm"
            inputMode="numeric"
            autoComplete="off"
            aria-label={label === undefined ? "Go to page" : undefined}
            {...props}
            label={label}
            ref={field}
            defaultValue={page}
            className={cn(paginationJumpClassName(), className)}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                if (event.key !== "Enter" || event.defaultPrevented) return;

                // The form around it, if any, is not sent.
                event.preventDefault();
                go();
            }}
            onChange={(event) => {
                onChange?.(event);
                // A page typed again is asked for again, as the parent may have
                // kept its own.
                asked.current = page;
            }}
            onBlur={(event) => {
                onBlur?.(event);
                // The number keys of a phone have no Enter.
                go();
                event.currentTarget.value = String(page);
                asked.current = page;
            }}
        />
    );
}
