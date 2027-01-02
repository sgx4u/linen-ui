/**
 * The Parts of the styled Breadcrumb, and the menu that holds the steps for which
 * there is no room.
 */

import {
    createContext,
    useContext,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { Ellipsis } from "lucide-react";
import { cn } from "linen-ui";
import { Slot } from "linen-ui/react";
import {
    breadcrumbClassName,
    breadcrumbHiddenCount,
    breadcrumbPartClassName,
} from "../core/breadcrumb-definition.js";
import { Link, LinkLookContext } from "../../link/react/link.js";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "../../popover/react/popover.js";

/**
 * The Props of a `Breadcrumb`: those of a `nav`. `className` goes on the
 * list inside it, which has the look.
 */
export type BreadcrumbPropsType = ComponentPropsWithRef<"nav"> & {
    /**
     * The accessible name of the button that opens the steps for which there is
     * no room, and of their menu.
     * @defaultValue `"More pages"`
     */
    readonly moreLabel?: string | undefined;
};

/** The Props of a `BreadcrumbItem`: those of an `li`. */
export type BreadcrumbItemPropsType = ComponentPropsWithRef<"li">;

/** The Props of a `BreadcrumbSeparator`: those of a `span`. */
export type BreadcrumbSeparatorPropsType = ComponentPropsWithRef<"span">;

/** What a Breadcrumb shares with its items. */
type BreadcrumbSharedType = {
    /** The items for which there is no room, in order. */
    readonly hidden: readonly HTMLElement[];
    /** The accessible name of the button that opens them. */
    readonly moreLabel: string;
};

const BreadcrumbContext = createContext<BreadcrumbSharedType>({
    hidden: [],
    moreLabel: "",
});

/** The width of the button with three dots before it is drawn, in pixels. */
const moreWidth = 40;

/** The look of a Link in a Breadcrumb. */
const linkLook = { className: /* @__PURE__ */ breadcrumbPartClassName("link") };

/**
 * Renders a `nav` named Breadcrumb that holds an ordered list. Put a
 * `BreadcrumbItem` in it for each crumb. A `plain` `Link` in it is quiet, and
 * stands out only under the pointer.
 *
 * When the steps do not fit on one line, those after the first one leave, and a
 * button with three dots opens a menu of them, after the `BreadcrumbSeparator` of
 * the first one that left. The first and the last step always
 * stay, and so does one that holds no Link. A step that you hide, with `hidden` or
 * a class, is not in the menu.
 *
 * @example
 * <Breadcrumb>
 *     <BreadcrumbItem>
 *         <Link href="/">Home</Link>
 *     </BreadcrumbItem>
 *     <BreadcrumbItem>
 *         <BreadcrumbSeparator />
 *         <Link href="/docs" active>
 *             Docs
 *         </Link>
 *     </BreadcrumbItem>
 * </Breadcrumb>
 * @see BreadcrumbModule, the whole of it from its children.
 */
export function Breadcrumb({
    moreLabel = "More pages",
    className,
    children,
    ...props
}: BreadcrumbPropsType): ReactElement {
    const list = useRef<HTMLOListElement>(null);
    const [hidden, setHidden] = useState<readonly HTMLElement[]>([]);
    const measure = (): void => {
        const found = hiddenItems(list.current as HTMLOListElement);
        const same =
            found.length === hidden.length &&
            found.every((item, index) => item === hidden[index]);
        if (!same) setHidden(found);
    };
    const latest = useRef(measure);
    // After each render, because the steps may be others.
    useLayoutEffect(() => {
        latest.current = measure;
        measure();
    });
    useLayoutEffect(() => {
        const node = list.current as HTMLOListElement;
        const sizes = new ResizeObserver(() => {
            latest.current();
        });
        sizes.observe(node);
        // Where the trail is only as wide as its steps, the box around it tells.
        const around = node.parentElement?.parentElement;
        if (around) sizes.observe(around);
        // A step can change its words without a render of the trail.
        const changes = new MutationObserver(() => {
            latest.current();
        });
        changes.observe(node, {
            subtree: true,
            childList: true,
            characterData: true,
        });

        return () => {
            changes.disconnect();
            sizes.disconnect();
        };
    }, []);

    return (
        <nav data-slot="breadcrumb" aria-label="Breadcrumb" {...props}>
            <ol
                ref={list}
                data-slot="breadcrumb-list"
                className={cn(breadcrumbClassName(), className)}
            >
                <BreadcrumbContext value={{ hidden, moreLabel }}>
                    <LinkLookContext value={linkLook}>
                        {children}
                    </LinkLookContext>
                </BreadcrumbContext>
            </ol>
        </nav>
    );
}

/** Gives the items of a Breadcrumb that have to leave for it to fit on one line. */
function hiddenItems(list: HTMLOListElement): HTMLElement[] {
    const items = [
        ...list.querySelectorAll<HTMLElement>(":scope > [data-slot=breadcrumb-item]"),
    ];
    const more = list.querySelector<HTMLElement>(":scope > [data-slot=breadcrumb-more]");
    const gap = parseFloat(getComputedStyle(list).columnGap);
    // As a transform around the trail, such as that of a Dialog that opens, does
    // not change it. A step that a class hides has the width `auto`, and no room.
    const widthOf = (element: Element): number =>
        parseFloat(getComputedStyle(element).width) || 0;
    const moreRoom = more === null ? moreWidth : widthOf(more);
    // They are measured as if all were there, before the browser draws. Without
    // the button, or the room of a list as wide as its steps would follow from
    // the last result, and the next one from that. It is taken out of the row and
    // not hidden, because its menu would close and open again.
    const were = items.map((item) => item.hidden);
    for (const item of items) item.hidden = false;
    if (more !== null) more.style.position = "absolute";
    const drawn = items.filter((item) => widthOf(item) > 0);
    const middle = drawn.slice(1, -1).filter((item) =>
        // Not one in an open layer of the step, which is no Link of the trail.
        [...item.querySelectorAll("a[href]")].some(
            (link) => !item.contains(link.closest("[popover]")),
        ),
    );
    const count = breadcrumbHiddenCount({
        total:
            drawn.reduce((sum, item) => sum + widthOf(item), 0) +
            gap * (drawn.length - 1),
        middle: middle.map(widthOf),
        gap,
        more: moreRoom,
        // The widths are rounded, each by less than a hundredth of a pixel.
        room: widthOf(list) + 0.1,
    });
    if (more !== null) more.style.position = "";
    for (const [index, item] of items.entries()) {
        item.hidden = were[index] === true;
    }

    return middle.slice(0, count);
}

/**
 * Renders one crumb, an `li`: a `BreadcrumbSeparator` before every one but the
 * first, and then a `Link`.
 *
 * @example
 * <BreadcrumbItem>
 *     <Link href="/">Home</Link>
 * </BreadcrumbItem>
 * @see {@link Breadcrumb}
 */
export function BreadcrumbItem({
    hidden: isHidden = false,
    className,
    ...props
}: BreadcrumbItemPropsType): ReactElement {
    const { hidden } = useContext(BreadcrumbContext);
    const [item, setItem] = useState<HTMLElement | null>(null);

    return (
        <>
            {item !== null && hidden[0] === item && (
                <BreadcrumbMore first={item} />
            )}
            <Slot ref={setItem}>
                <li
                    {...props}
                    hidden={
                        isHidden || (item !== null && hidden.includes(item))
                    }
                    // Last, because the Breadcrumb finds its steps by it.
                    data-slot="breadcrumb-item"
                    className={cn(
                        breadcrumbPartClassName("item"),
                        className,
                        // The Breadcrumb takes the attribute away to measure.
                        isHidden && "hidden",
                    )}
                />
            </Slot>
        </>
    );
}

/**
 * Renders the button with three dots, and the menu of the steps that left. The
 * mark before it is a copy of the one of the first of them.
 */
function BreadcrumbMore({
    first,
}: {
    /** The first of the steps that left. */
    readonly first: HTMLElement;
}): ReactElement {
    const { moreLabel } = useContext(BreadcrumbContext);
    const [open, setOpen] = useState(false);
    const separator = useRef<HTMLSpanElement>(null);
    useLayoutEffect(() => {
        const node = separator.current as HTMLSpanElement;
        const copy = (): void => {
            const mark = first.querySelector("[data-slot=breadcrumb-separator]");
            node.replaceChildren(...(mark ? [mark.cloneNode(true)] : []));
        };
        copy();
        // The step can get another mark without a render of this.
        const changes = new MutationObserver(copy);
        changes.observe(first, {
            subtree: true,
            childList: true,
            characterData: true,
            // Not `hidden`, which the Breadcrumb changes each time it measures.
            attributeFilter: ["class"],
        });

        return () => {
            changes.disconnect();
        };
    }, [first]);

    return (
        <li
            data-slot="breadcrumb-more"
            className={breadcrumbPartClassName("item")}
        >
            <span
                data-slot="breadcrumb-more-separator"
                className="contents"
                ref={separator}
            />
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger
                    variant="plain"
                    size="xs"
                    className={breadcrumbPartClassName("more")}
                    aria-label={moreLabel}
                >
                    <Ellipsis className="size-4" aria-hidden="true" />
                </PopoverTrigger>
                <PopoverContent
                    aria-label={moreLabel}
                    className={breadcrumbPartClassName("menu")}
                >
                    <BreadcrumbHiddenLinks
                        onFollow={() => {
                            setOpen(false);
                        }}
                    />
                </PopoverContent>
            </Popover>
        </li>
    );
}

/** Renders a Link for each step that left. It is drawn only while the menu is open. */
function BreadcrumbHiddenLinks({
    onFollow,
}: {
    /** Runs as one of them is followed. */
    readonly onFollow: () => void;
}): ReactElement {
    const { hidden } = useContext(BreadcrumbContext);
    const links = hidden.flatMap((item) => [
        ...item.querySelectorAll<HTMLAnchorElement>("a[href]"),
    ]);

    return (
        <ul
            data-slot="breadcrumb-menu"
            className={breadcrumbPartClassName("list")}
        >
            {links.map((link, index) => (
                <li
                    data-slot="breadcrumb-menu-item"
                    key={index}
                    onClick={(event) => {
                        // A new tab is the browser's to open.
                        const { metaKey, ctrlKey, shiftKey, altKey } = event;
                        if (metaKey || ctrlKey || shiftKey || altKey) return;

                        // The step itself may be the Link of a router.
                        event.preventDefault();
                        onFollow();
                        link.click();
                    }}
                >
                    <Link
                        href={link.getAttribute("href") as string}
                        active={link.getAttribute("aria-current") === "page"}
                        className={breadcrumbPartClassName("menuLink")}
                    >
                        {link.getAttribute("aria-label") ?? link.textContent}
                    </Link>
                </li>
            ))}
        </ul>
    );
}

/**
 * Renders the mark between two crumbs, a slash unless it has children. A screen
 * reader skips it.
 *
 * @example
 * <BreadcrumbSeparator />
 * @see {@link BreadcrumbItem}
 */
export function BreadcrumbSeparator({
    children = "/",
    ...props
}: BreadcrumbSeparatorPropsType): ReactElement {
    return (
        <span
            aria-hidden="true"
            {...props}
            // Last, because the three dots copy the mark of a step by it.
            data-slot="breadcrumb-separator"
        >
            {children}
        </span>
    );
}
