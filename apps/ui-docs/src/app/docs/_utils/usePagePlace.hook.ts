"use client";

import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { scrollToSection } from "./usePageSections.hook";

/** How far down each page was left, by its address. */
const places = new Map<string, number>();

/** Gives the id in the hash of an address. One with a broken escape stays as it is. */
function getHashId(hash: string): string {
    const id = hash.slice(1);
    try {
        return decodeURIComponent(id);
    } catch {
        return id;
    }
}

/**
 * Keeps the place of the reader. The pages scroll inside a box, for which a
 * browser does not do it. Back to another page returns to where it was left, and
 * an address with a section opens at that section. A step within one page goes to
 * the section of the address, or to the top when it has none.
 */
export function usePagePlace(box: RefObject<HTMLElement | null>): void {
    const pathname = usePathname();
    /** The page on the screen, and whether it came in this very moment. */
    const shown = useRef({ pathname, isNew: false });
    const isReturning = useRef(false);

    useEffect(() => {
        // Next.js hears of Back first, and may already show the page by now.
        const handlePopState = (): void => {
            const { pathname: path, isNew } = shown.current;
            if (window.location.pathname !== path) isReturning.current = true;
            else if (isNew) box.current?.scrollTo(0, places.get(path) ?? 0);
            else if (window.location.hash === "") box.current?.scrollTo(0, 0);
            else scrollToSection(box.current, getHashId(window.location.hash));
        };

        window.addEventListener("popstate", handlePopState);
        return (): void =>
            window.removeEventListener("popstate", handlePopState);
    }, [box]);

    useLayoutEffect(() => {
        const scroller = box.current;
        if (scroller === null) return undefined;

        shown.current = { pathname, isNew: true };
        const timer = window.setTimeout(() => {
            shown.current = { pathname, isNew: false };
        });

        const place = isReturning.current ? places.get(pathname) : undefined;
        isReturning.current = false;
        if (place !== undefined) scroller.scrollTo(0, place);
        else if (window.location.hash !== "")
            scrollToSection(scroller, getHashId(window.location.hash));

        const save = (): void => {
            places.set(pathname, scroller.scrollTop);
        };
        scroller.addEventListener("scroll", save, { passive: true });
        return (): void => {
            window.clearTimeout(timer);
            scroller.removeEventListener("scroll", save);
        };
    }, [box, pathname]);
}
