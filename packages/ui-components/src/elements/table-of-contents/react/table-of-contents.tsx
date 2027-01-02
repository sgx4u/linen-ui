/**
 * The styled TableOfContents: a `nav` of links to the parts of a page, with a
 * line that moves to the part being read.
 */

import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type MouseEvent,
    type ReactElement,
    type RefObject,
} from "react";
import { cn } from "linen-ui";
import { currentPartIndex } from "../core/current-part.js";
import {
    tableOfContentsClassName,
    tableOfContentsPartClassName,
    tableOfContentsProps,
} from "../core/table-of-contents-definition.js";

/** One part of a page. */
export type TableOfContentsItemType = {
    /** The `id` of the element the part starts with. */
    readonly id: string;
    /** The words of its link. */
    readonly label: string;
    /**
     * How deep it is, as of a heading: a higher number is set further in.
     * @defaultValue `1`
     */
    readonly level?: number | undefined;
};

/**
 * The Props of a `TableOfContents`, and every other one of a `nav` except
 * `children`.
 */
export type TableOfContentsPropsType = Omit<
    ComponentPropsWithRef<"nav">,
    "children"
> & {
    /**
     * The parts, in the order they are on the page. Without it, they are the
     * headings with an `id` in `container`. The title of a layer in it, such as a
     * Dialog, is left out.
     */
    readonly items?: readonly TableOfContentsItemType[] | undefined;
    /**
     * Where the headings are read from: a ref, or a CSS selector. An element
     * that comes later, or takes the place of another, is read then.
     * @defaultValue the body of the page
     */
    readonly container?: RefObject<Element | null> | string | undefined;
    /**
     * The height, in pixels, of what covers the top, such as a sticky header. A
     * part counts as read from there, and a link scrolls it to there.
     * @defaultValue `0`
     */
    readonly offset?: number | undefined;
};

/**
 * Renders a `nav`, named On this page, of links to the parts of a page, and
 * marks the one being read with `aria-current="location"` and a line beside it.
 * It follows the scrolling of the page or of any box the parts are in. At the
 * end of it the last part is marked, and a part whose link was pressed stays
 * marked until something scrolls it away or the user goes back.
 *
 * A link goes to its `#id`, smoothly unless the user wants less motion, and
 * moves the focus there.
 *
 * Without `items`, the links appear once the page has loaded.
 *
 * @example
 * <TableOfContents container="article" offset={64} />
 * @example
 * <TableOfContents
 *     items={[{ id: "install", label: "Install" }]}
 * />
 */
export function TableOfContents({
    items: givenItems,
    container,
    offset = tableOfContentsProps.offset.default,
    className,
    ...props
}: TableOfContentsPropsType): ReactElement {
    const [found, setFound] = useState<readonly TableOfContentsItemType[]>([]);
    const [current, setCurrent] = useState<string | null>(null);
    const list = useRef<HTMLUListElement>(null);
    const mark = useRef<HTMLLIElement>(null);
    // The part whose link was pressed, and whether the scroll to it has ended.
    const chosen = useRef<{
        readonly id: string;
        readonly arrived: boolean;
    }>(null);
    const items = givenItems ?? found;
    const least = Math.min(...items.map((item) => item.level ?? 1));
    const ids = items.map((item) => item.id).join(" ");
    const given = givenItems !== undefined;

    // Passive, so a `container` that is drawn after this has its ref by now.
    useEffect(() => {
        if (given) return;

        const read = (): void => {
            const box = boxOf(container);
            const next = box === null ? [] : headingsOf(box);
            setFound((old) => (same(old, next) ? old : next));
        };
        read();
        const changes = new MutationObserver(read);
        // Not the container, which may come later or be replaced by another.
        changes.observe(document.body, {
            subtree: true,
            childList: true,
            characterData: true,
            attributeFilter: ["id"],
        });

        return () => {
            changes.disconnect();
        };
    }, [given, container]);

    useEffect(() => {
        const names = ids === "" ? [] : ids.split(" ");
        let frame = 0;
        const update = (): void => {
            frame = 0;
            const targets = names.flatMap(
                (id) => document.getElementById(id) ?? [],
            );
            const first = targets[0];
            if (first === undefined) return;
            const asked = targets.find(({ id }) => id === chosen.current?.id);
            if (chosen.current !== null && asked) {
                const arrived = isScrolledTo(asked, offset);
                if (arrived || !chosen.current.arrived) {
                    chosen.current = { id: asked.id, arrived };
                    setCurrent(asked.id);

                    return;
                }
                chosen.current = null;
            }

            const scroller = scrollerOf(first);
            const page = scroller ?? document.documentElement;
            const top = scroller?.getBoundingClientRect().top ?? 0;
            const room = page.scrollHeight - page.clientHeight;
            const index = currentPartIndex({
                tops: targets.map(
                    (target) => target.getBoundingClientRect().top - top,
                ),
                // A little more, for a part that was scrolled to the line.
                line: offset + 8,
                atEnd: room > 1 && page.scrollTop >= room - 2,
            });
            setCurrent((targets[index] as HTMLElement).id);
        };
        const later = (): void => {
            frame ||= requestAnimationFrame(update);
        };
        // The user may have stopped the glide, which then arrives no more. The mark
        // stays when the part is where the link put it.
        const settle = (): void => {
            if (chosen.current === null) return;

            chosen.current = { ...chosen.current, arrived: true };
            later();
        };
        const release = (): void => {
            chosen.current = null;
            later();
        };
        const listening = new AbortController();
        const passive = { passive: true, signal: listening.signal };
        // A box that scrolls does not bubble, so it is caught on the way down.
        document.addEventListener("scroll", later, {
            ...passive,
            capture: true,
        });
        window.addEventListener("resize", later, passive);
        for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
            window.addEventListener(type, settle, passive);
        }
        window.addEventListener("popstate", release, passive);
        const sizes = new ResizeObserver(later);
        sizes.observe(document.body);
        // Parts that are drawn later in a box that scrolls leave the page its size.
        const changes = new MutationObserver(later);
        changes.observe(document.body, { subtree: true, childList: true });
        later();

        return () => {
            listening.abort();
            sizes.disconnect();
            changes.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [ids, offset]);

    // The line is moved by its style, after the links have their places.
    useLayoutEffect(() => {
        const links = list.current as HTMLUListElement;
        const line = mark.current as HTMLLIElement;
        const place = (): void => {
            const link = links.querySelector<HTMLElement>("[aria-current=location]");
            line.hidden = link === null;
            if (link === null) return;

            line.style.translate = `0 ${link.offsetTop}px`;
            line.style.height = `${link.offsetHeight}px`;
        };
        place();
        // The links wrap anew in another width.
        const sizes = new ResizeObserver(place);
        sizes.observe(links);

        return () => {
            sizes.disconnect();
        };
    });

    const follow = (event: MouseEvent<HTMLAnchorElement>, id: string): void => {
        // A new tab is the browser's to open.
        const { button, metaKey, ctrlKey, shiftKey, altKey } = event;
        const target = document.getElementById(id);
        if (button !== 0 || metaKey || ctrlKey || shiftKey || altKey) return;
        if (target === null) return;

        event.preventDefault();
        setCurrent(id);
        scrollToPart(target, offset);
        chosen.current = { id, arrived: isScrolledTo(target, offset) };
        // As the browser does, which keeps one entry for the same place. Both
        // are encoded the same way.
        const { hash } = event.currentTarget;
        if (hash !== location.hash) history.pushState(history.state, "", hash);
    };

    return (
        <nav
            data-slot="table-of-contents"
            aria-label="On this page"
            {...props}
            className={cn(tableOfContentsClassName(), className)}
        >
            <ul
                data-slot="table-of-contents-list"
                ref={list}
                className={tableOfContentsPartClassName("list")}
            >
                {items.map((item, place) => (
                    // Two can lead to one place.
                    <li data-slot="table-of-contents-item" key={place}>
                        <a
                            data-slot="table-of-contents-link"
                            href={`#${item.id}`}
                            aria-current={
                                item.id === current ? "location" : undefined
                            }
                            className={tableOfContentsPartClassName("link")}
                            style={{
                                paddingInlineStart: `${0.5 + ((item.level ?? 1) - least) * 0.75}rem`,
                            }}
                            onClick={(event) => {
                                follow(event, item.id);
                            }}
                        >
                            {item.label}
                        </a>
                    </li>
                ))}
                <li
                    ref={mark}
                    hidden
                    aria-hidden="true"
                    data-slot="table-of-contents-mark"
                    className={tableOfContentsPartClassName("mark")}
                />
            </ul>
        </nav>
    );
}

/** Gives the element the headings are read from. */
function boxOf(
    container: TableOfContentsPropsType["container"],
): Element | null {
    if (container === undefined) return document.body;
    if (typeof container === "string") {
        return document.querySelector(container);
    }

    return container.current;
}

/** What is over the page, and not a part of it. */
const layers = "dialog, [role=dialog], [popover]";

/** Reads the headings with an `id` as parts, without those of a layer in `box`. */
function headingsOf(box: Element): TableOfContentsItemType[] {
    return [
        ...box.querySelectorAll("h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]"),
    ]
        .filter((heading) => heading.closest(layers) === box.closest(layers))
        .map((heading) => ({
            id: heading.id,
            label: heading.textContent,
            level: Number(heading.tagName.slice(1)),
        }));
}

/** Tells whether two lists of parts read the same. */
function same(
    one: readonly TableOfContentsItemType[],
    other: readonly TableOfContentsItemType[],
): boolean {
    return (
        one.length === other.length &&
        one.every((item, index) => {
            const next = other[index];

            return (
                item.id === next?.id &&
                item.label === next.label &&
                item.level === next.level
            );
        })
    );
}

/** Gives the box around an element that scrolls up and down, or `null` for the page. */
function scrollerOf(element: Element): HTMLElement | null {
    for (
        let box = element.parentElement;
        box && box !== document.body && box !== document.documentElement;
        box = box.parentElement
    ) {
        const { overflowY } = getComputedStyle(box);
        if (
            /auto|scroll/u.test(overflowY) &&
            box.scrollHeight > box.clientHeight
        ) {
            return box;
        }
    }

    return null;
}

/** Gives how far a part is from `offset` pixels under the top of its view. */
function distanceTo(
    target: Element,
    scroller: Element | null,
    offset: number,
): number {
    return (
        target.getBoundingClientRect().top -
        (scroller?.getBoundingClientRect().top ?? 0) -
        offset
    );
}

/** Tells whether a part is where a link scrolls it to, or as near as it can be. */
function isScrolledTo(target: Element, offset: number): boolean {
    const scroller = scrollerOf(target);
    const page = scroller ?? document.documentElement;
    const distance = distanceTo(target, scroller, offset);
    if (Math.abs(distance) < 2) return true;

    return distance > 0
        ? page.scrollTop >= page.scrollHeight - page.clientHeight - 2
        : page.scrollTop <= 0;
}

/** Scrolls a part to `offset` pixels under the top of its view, and focuses it. */
function scrollToPart(target: HTMLElement, offset: number): void {
    const scroller = scrollerOf(target);
    const top = distanceTo(target, scroller, offset);
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    (scroller ?? window).scrollBy({
        top,
        behavior: smooth ? "smooth" : "instant",
    });
    // So that Tab goes on from the part, as after a link the browser follows.
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
}
