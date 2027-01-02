/**
 * The Parts of the styled Pagination: the root keeps the page, and its other
 * Parts go to one.
 */

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import { getPaginationRange } from "@sgx4u/array";
import { cn } from "linen-ui";
import {
    paginationClassName,
    paginationGapClassName,
    paginationPageClassName,
    paginationProps,
} from "../core/pagination-definition.js";
import { type ButtonVariantType } from "../../button/core/button-definition.js";
import { isDrawn, safeUrl, useValue } from "linen-ui/react";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    FocusableButtonType,
    GhostButtonType,
    PageButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";

/** The Props of a `Pagination`, and every other one of a `nav`. */
export type PaginationPropsType = ComponentPropsWithRef<"nav"> & {
    /**
     * The accessible name, to tell it from another on the page.
     * @defaultValue `"Pagination"`
     */
    readonly label?: string | undefined;
    /** How many pages there are. */
    readonly count: number;
    /** The current page, from 1. Giving it controls the Pagination. */
    readonly page?: number | undefined;
    /**
     * The page to start with.
     * @defaultValue `1`
     */
    readonly defaultPage?: number | undefined;
    /** Runs with the page the user goes to. */
    readonly onPageChange?: ((page: number) => void) | undefined;
    /**
     * The variant of the current page, which is one of a Button.
     * @defaultValue `"primary"`
     */
    readonly variant?: ButtonVariantType | undefined;
    /**
     * The address of a page, with `{page}` in place of its number, such as
     * `/blog?page={page}`. It makes each number a link.
     */
    readonly href?: string | undefined;
    /** Gives the address of a page, in place of `href`, which makes each number a link to it. */
    readonly hrefOf?: ((page: number) => string) | undefined;
};

/** The Props of a `PaginationContent`: those of a `ul`. */
export type PaginationContentPropsType = ComponentPropsWithRef<"ul">;

/** The Props of a `PaginationItem`: those of an `li`. */
export type PaginationItemPropsType = ComponentPropsWithRef<"li">;

/** The Props of a `PaginationLink`: its page, and those of a Button. */
export type PaginationLinkPropsType = Omit<
    ButtonPropsType,
    "asChild" | "variant" | "size"
> &
    PageButtonType &
    SmallButtonType & {
        /** The page it goes to, from 1. */
        readonly page: number;
    };

/** The Props of a `PaginationPrevious` and a `PaginationNext`: those of a Button. */
export type PaginationStepPropsType = Omit<
    ButtonPropsType,
    "asChild" | "variant" | "size" | "focusableWhenDisabled"
> &
    GhostButtonType &
    SmallButtonType &
    FocusableButtonType;

/** The Props of a `PaginationEllipsis`: those of a `span`. */
export type PaginationEllipsisPropsType = ComponentPropsWithRef<"span"> & {
    /**
     * The accessible name of the dots.
     * @defaultValue `"More pages"`
     */
    readonly gapLabel?: string | undefined;
};

/** The Props of `PaginationPages`. */
export type PaginationPagesPropsType = {
    /**
     * How many pages to show on each side of the current one.
     * @defaultValue `1`
     */
    readonly siblings?: number | undefined;
    /**
     * Gives the accessible name of a page, such as in another language.
     * @defaultValue Page and its number
     */
    readonly pageLabel?: ((page: number) => string) | undefined;
    /**
     * The accessible name of the dots for the pages left out.
     * @defaultValue `"More pages"`
     */
    readonly gapLabel?: string | undefined;
};

/** What a Pagination shares with its Parts. */
export type PaginationSharedType = {
    /** The current page, from 1. */
    readonly page: number;
    /** How many pages there are. */
    readonly count: number;
    /** Goes to a page. */
    readonly setPage: (page: number) => void;
    /** The variant of the current page. */
    readonly variant: ButtonVariantType;
    /** Gives the address of a page, when the numbers are links. */
    readonly hrefOf: ((page: number) => string) | undefined;
};

const PaginationContext = createContext<PaginationSharedType | null>(null);

/**
 * Gives what the Pagination around a Part shares, such as the current page to
 * draw a row of your own.
 *
 * @throws {Error} When `part` is not inside a `Pagination`.
 * @example
 * const { page, count } = usePagination("PageCount");
 * @see {@link Pagination}
 */
export function usePagination(part: string): PaginationSharedType {
    const shared = useContext(PaginationContext);
    if (shared === null)
        throw new Error(`${part} must be inside a Pagination.`);

    return shared;
}

/**
 * Holds the current page and the row that goes to others. It is a `nav`. A page
 * after the last one counts as the last.
 *
 * @example
 * <Pagination count={20}>
 *     <PaginationContent>
 *         <PaginationItem><PaginationPrevious /></PaginationItem>
 *         <PaginationPages />
 *         <PaginationItem><PaginationNext /></PaginationItem>
 *     </PaginationContent>
 * </Pagination>
 * @example
 * <Pagination count={3}>
 *     <PaginationContent>
 *         <PaginationItem><PaginationPrevious /></PaginationItem>
 *         <PaginationItem><PaginationLink page={1} /></PaginationItem>
 *         <PaginationItem><PaginationEllipsis /></PaginationItem>
 *         <PaginationItem><PaginationNext /></PaginationItem>
 *     </PaginationContent>
 * </Pagination>
 * @see PaginationModule, the whole of it from a few Props.
 */
export function Pagination({
    label = paginationProps.label.default,
    count,
    page: pageProp,
    defaultPage = paginationProps.defaultPage.default,
    onPageChange,
    variant = paginationProps.variant.default,
    href,
    hrefOf = href === undefined
        ? undefined
        : (to) => href.replaceAll("{page}", String(to)),
    ...props
}: PaginationPropsType): ReactElement {
    const [asked, setPage] = useValue({
        value: pageProp,
        defaultValue: defaultPage,
        onChange: onPageChange,
    });
    // Fewer pages can leave the one that was asked for past the end.
    const page = Math.min(asked, Math.max(1, count));

    return (
        <PaginationContext value={{ page, count, setPage, variant, hrefOf }}>
            <nav data-slot="pagination" aria-label={label} {...props} />
        </PaginationContext>
    );
}

/**
 * Renders the list of the row, a `ul`.
 *
 * @example
 * <PaginationContent>
 *     <PaginationItem><PaginationNext /></PaginationItem>
 * </PaginationContent>
 * @see {@link Pagination}
 */
export function PaginationContent({
    className,
    ...props
}: PaginationContentPropsType): ReactElement {
    return (
        <ul
            data-slot="pagination-content"
            {...props}
            className={cn(paginationClassName(), className)}
        />
    );
}

/**
 * Renders one place in the row, an `li`.
 *
 * @example
 * <PaginationItem><PaginationLink page={1} /></PaginationItem>
 * @see {@link PaginationContent}
 */
export function PaginationItem(props: PaginationItemPropsType): ReactElement {
    return <li data-slot="pagination-item" {...props} />;
}

/**
 * Draws the button, or the link when the Pagination has addresses, that goes to
 * a page. The caller's `onClick` runs first. A disabled link has no address, so
 * nothing can follow it. A press goes to the address the link had, also when it
 * changes the page and so the address.
 */
function PageButton({
    to,
    shared,
    className,
    children,
    disabled = false,
    onClick,
    ...props
}: Omit<ButtonPropsType, "asChild"> & {
    /** The page it goes to. */
    readonly to: number;
    /** What the Pagination around it shares. */
    readonly shared: PaginationSharedType;
}): ReactElement {
    const { hrefOf, setPage } = shared;
    const href =
        hrefOf === undefined || disabled
            ? undefined
            : safeUrl(hrefOf(to), "href");
    /** The address that was pressed, until the browser has followed it. */
    const [pressed, setPressed] = useState<string>();
    // React draws the new page before the browser reads the address of the link.
    useEffect(() => {
        if (pressed === undefined) return;

        const timer = setTimeout(() => {
            setPressed(undefined);
        });

        return () => {
            clearTimeout(timer);
        };
    }, [pressed]);

    return (
        <Button
            size="sm"
            variant="ghost"
            {...props}
            className={cn(paginationPageClassName(), className)}
            disabled={disabled}
            asChild={hrefOf !== undefined}
            onClick={(event) => {
                // A click that opens a link elsewhere does not get here.
                const result = onClick?.(event);
                setPressed(href);
                setPage(to);

                return result;
            }}
        >
            {hrefOf === undefined ? (
                children
            ) : (
                <a href={pressed ?? href}>{children}</a>
            )}
        </Button>
    );
}

/**
 * Renders the number of a page. The current one has `aria-current` and the
 * `variant` of the Pagination. Without words of its own it is named `Page` and
 * its number.
 *
 * @throws {Error} When it is not inside a `Pagination`.
 * @example
 * <PaginationLink page={2} />
 * @see {@link PaginationItem}
 */
export function PaginationLink({
    page: to,
    label,
    children,
    ...props
}: PaginationLinkPropsType): ReactElement {
    const shared = usePagination("PaginationLink");
    const current = to === shared.page;
    const words = isDrawn(children) ? children : (label ?? to);

    return (
        <PageButton
            data-slot="pagination-link"
            to={to}
            shared={shared}
            {...(current
                ? { variant: shared.variant, "aria-current": "page" }
                : {})}
            {...props}
            aria-label={
                props["aria-label"] ??
                nameFor(words, `Page ${String(to)}`, label)
            }
        >
            {words}
        </PageButton>
    );
}

/**
 * Renders the button to the page before. It is disabled on the first page.
 *
 * @throws {Error} When it is not inside a `Pagination`.
 * @example
 * <PaginationPrevious />
 * @see {@link PaginationNext}
 */
export function PaginationPrevious({
    label,
    children,
    disabled,
    ...props
}: PaginationStepPropsType): ReactElement {
    const shared = usePagination("PaginationPrevious");
    const words = isDrawn(children) ? children : label;

    return (
        <PageButton
            data-slot="pagination-previous"
            to={shared.page - 1}
            shared={shared}
            focusableWhenDisabled
            disabled={disabled === true || shared.page <= 1}
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(words, "Previous page", label)
            }
        >
            {isDrawn(words) ? (
                words
            ) : (
                <ChevronLeft
                    // It points the other way when the page reads right to left.
                    className="size-4 rtl:-scale-x-100"
                    aria-hidden="true"
                />
            )}
        </PageButton>
    );
}

/**
 * Renders the button to the page after. It is disabled on the last page.
 *
 * @throws {Error} When it is not inside a `Pagination`.
 * @example
 * <PaginationNext />
 * @see {@link PaginationPrevious}
 */
export function PaginationNext({
    label,
    children,
    disabled,
    ...props
}: PaginationStepPropsType): ReactElement {
    const shared = usePagination("PaginationNext");
    const words = isDrawn(children) ? children : label;

    return (
        <PageButton
            data-slot="pagination-next"
            to={shared.page + 1}
            shared={shared}
            focusableWhenDisabled
            disabled={disabled === true || shared.page >= shared.count}
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(words, "Next page", label)
            }
        >
            {isDrawn(words) ? (
                words
            ) : (
                <ChevronRight
                    // It points the other way when the page reads right to left.
                    className="size-4 rtl:-scale-x-100"
                    aria-hidden="true"
                />
            )}
        </PageButton>
    );
}

/**
 * Renders what stands for the pages left out: its children, or dots named by
 * `gapLabel`.
 *
 * @example
 * <PaginationEllipsis />
 * @see {@link PaginationItem}
 */
export function PaginationEllipsis({
    gapLabel = "More pages",
    className,
    children,
    ...props
}: PaginationEllipsisPropsType): ReactElement {
    return (
        <span
            data-slot="pagination-ellipsis"
            {...props}
            className={cn(paginationGapClassName(), className)}
        >
            {isDrawn(children) ? (
                children
            ) : (
                <Ellipsis className="size-4" role="img" aria-label={gapLabel} />
            )}
        </span>
    );
}

/**
 * Renders the places of the page numbers in a `PaginationContent`: the first and
 * the last page, those around the current one, and dots for the pages left out.
 *
 * @throws {Error} When it is not inside a `Pagination`.
 * @example
 * <PaginationContent>
 *     <PaginationItem><PaginationPrevious /></PaginationItem>
 *     <PaginationPages siblings={2} />
 *     <PaginationItem><PaginationNext /></PaginationItem>
 * </PaginationContent>
 * @see {@link PaginationLink}
 */
export function PaginationPages({
    siblings = paginationProps.siblings.default,
    pageLabel,
    gapLabel,
}: PaginationPagesPropsType): ReactElement {
    const { page, count } = usePagination("PaginationPages");

    return (
        <>
            {getPaginationRange({
                page: Math.max(1, page),
                pageCount: count,
                siblingCount: siblings,
            }).map((item, index) => (
                <PaginationItem
                    key={item === "gap" ? `gap-${String(index)}` : item}
                >
                    {item === "gap" ? (
                        <PaginationEllipsis gapLabel={gapLabel} />
                    ) : (
                        <PaginationLink
                            page={item}
                            {...(pageLabel && {
                                "aria-label": pageLabel(item),
                            })}
                        />
                    )}
                </PaginationItem>
            ))}
        </>
    );
}
