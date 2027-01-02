"use client";

import { type RefObject, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** A place of the page that a link goes to. */
export type PageSectionType = {
    id: string;
    title: string;
    /** The places inside it, such as each example. */
    items: Array<{ id: string; title: string }>;
};

/** How far under the top of the view a section starts to count as open, in pixels. */
const OPEN_OFFSET = 120;

const SECTIONS = "[id][data-quick-link]";
const ITEMS = "[id][data-quick-item]";

/** The title of a section: the one it is given, its heading, or its id in words. */
function getTitle(section: HTMLElement): string {
    const { quickLink, quickItem } = section.dataset;
    const given = quickLink ?? quickItem;
    if (given !== undefined && given !== "true") return given;
    if (/^H\d$/.test(section.tagName)) return section.textContent.trim();

    const words = section.id.replaceAll("-", " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * Lists what matches on the open page. Next.js keeps the pages visited last in
 * the document, hidden, and their sections have the same ids.
 */
function findVisible(box: HTMLElement, selector: string): Array<HTMLElement> {
    return [...box.querySelectorAll<HTMLElement>(selector)].filter((element) =>
        element.checkVisibility(),
    );
}

/** Scrolls to the section of the open page with this id. */
export function scrollToSection(box: HTMLElement | null, id: string): void {
    if (box === null) return;

    findVisible(box, `[id="${CSS.escape(id)}"]`)[0]?.scrollIntoView();
}

/** Finds the sections of the open page, and which one is in view. */
export function usePageSections(box: RefObject<HTMLElement | null>): {
    sections: Array<PageSectionType>;
    /** The id of the section in view, and of the item in it. */
    active: { section: string; item: string };
} {
    const pathname = usePathname();
    const [sections, setSections] = useState<Array<PageSectionType>>([]);
    const [active, setActive] = useState({ section: "", item: "" });

    useEffect(() => {
        const scroller = box.current;
        if (scroller === null) return undefined;

        const parts = findVisible(scroller, SECTIONS);
        const items = findVisible(scroller, ITEMS);
        const ownItems = (part: HTMLElement): Array<HTMLElement> =>
            items.filter((item) => part.contains(item));

        // The page is drawn elsewhere, so its sections are read once it is there.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSections(
            parts.map((part) => ({
                id: part.id,
                title: getTitle(part),
                items: ownItems(part).map((item) => ({
                    id: item.id,
                    title: getTitle(item),
                })),
            })),
        );

        /** The last one that starts above the line. */
        const findOpen = (
            elements: Array<HTMLElement>,
        ): HTMLElement | undefined => {
            const line = scroller.getBoundingClientRect().top + OPEN_OFFSET;
            const isAtEnd =
                scroller.scrollTop > 0 &&
                scroller.scrollTop + scroller.clientHeight >=
                    scroller.scrollHeight - 2;

            return isAtEnd
                ? elements.at(-1)
                : elements.findLast(
                      (element) =>
                          element.getBoundingClientRect().top <= line &&
                          element.checkVisibility(),
                  );
        };

        let frame = 0;
        const update = (): void => {
            frame = 0;
            const section = findOpen(parts) ?? parts[0];
            const item =
                section === undefined ? undefined : findOpen(ownItems(section));
            const next = { section: section?.id ?? "", item: item?.id ?? "" };
            setActive((old) =>
                old.section === next.section && old.item === next.item
                    ? old
                    : next,
            );
        };
        const schedule = (): void => {
            frame ||= requestAnimationFrame(update);
        };

        update();
        scroller.addEventListener("scroll", schedule, { passive: true });
        return (): void => {
            cancelAnimationFrame(frame);
            scroller.removeEventListener("scroll", schedule);
        };
    }, [box, pathname]);

    return { sections, active };
}
