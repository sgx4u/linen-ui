"use client";

import { type JSX, type ReactNode, useRef } from "react";

import { usePagePlace } from "../_utils/usePagePlace.hook";
import {
    scrollToSection,
    usePageSections,
} from "../_utils/usePageSections.hook";

import { QuickLinks, QuickLinksMenu } from "./QuickLinks";

/** Renders the box a page scrolls in, with the links to its sections. */
export function PageFrame({ children }: { children: ReactNode }): JSX.Element {
    const box = useRef<HTMLDivElement>(null);
    const { sections, active } = usePageSections(box);
    usePagePlace(box);

    const links = {
        sections,
        active,
        onOpen: (id: string): void => scrollToSection(box.current, id),
    };

    return (
        <div
            ref={box}
            data-page-box=""
            className="flex size-full justify-center overflow-auto px-4 pbs-4 tablet:px-6 tablet:pbs-6 laptop:px-10 laptop:pbs-10"
        >
            {/* A section stops under the menu at the top, where there is one. The
                box is as high as the page, so the menu stays all the way down. */}
            <div className="flex min-h-full w-full max-w-250 min-w-0 flex-col self-start max-2xl:[&_:is([data-quick-link],[data-quick-item])]:scroll-mbs-14">
                <QuickLinksMenu {...links} />
                {children}
            </div>

            <QuickLinks {...links} />
        </div>
    );
}
