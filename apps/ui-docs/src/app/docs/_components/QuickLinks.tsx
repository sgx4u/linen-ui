"use client";

import { type JSX, useState } from "react";
import { ChevronDownIcon } from "lucide-react";

import { cn } from "linen-ui";

import type { PageSectionType } from "../_utils/usePageSections.hook";

import { SiteLink } from "@/app/_components/site/SiteLink";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

type QuickLinksPropsType = {
    sections: Array<PageSectionType>;
    /** The id of the section in view, and of the item in it. */
    active: { section: string; item: string };
    /** Goes to a section by its id. */
    onOpen: (id: string) => void;
};

/** Renders the links to the sections. The one in view also shows its items. */
function SectionLinks({
    sections,
    active,
    onOpen,
}: QuickLinksPropsType): Array<JSX.Element> {
    return sections.map((section) => {
        const isActive = section.id === active.section;

        return (
            <div key={section.id} className="flex flex-col gap-2">
                <SiteLink
                    href={`#${section.id}`}
                    onClick={() => onOpen(section.id)}
                    active={isActive}
                    aria-current={isActive ? "location" : undefined}
                    activeSide="left"
                    className="text-start text-sm whitespace-normal"
                >
                    {section.title}
                </SiteLink>
                {isActive && section.items.length > 0 && (
                    <div className="flex flex-col gap-2 ps-4">
                        {section.items.map((item) => (
                            <SiteLink
                                key={item.id}
                                href={`#${item.id}`}
                                onClick={() => onOpen(item.id)}
                                aria-current={
                                    item.id === active.item
                                        ? "location"
                                        : undefined
                                }
                                className={cn(
                                    "justify-start text-start text-sm whitespace-normal text-muted-foreground",
                                    item.id === active.item &&
                                        "text-foreground",
                                )}
                            >
                                {item.title}
                            </SiteLink>
                        ))}
                    </div>
                )}
            </div>
        );
    });
}

/** Renders the sections of the page beside it, where there is room. */
export function QuickLinks(props: QuickLinksPropsType): JSX.Element {
    return (
        <nav
            aria-label="On this page"
            className="sticky top-0 ms-7 hidden max-h-full w-60 shrink-0 scrollbar-none flex-col gap-2 overflow-y-auto ps-4 2xl:flex"
        >
            <SectionLinks {...props} />
        </nav>
    );
}

/** Renders the same links as a menu at the top, where there is no room. */
export function QuickLinksMenu({
    sections,
    active,
    onOpen,
}: QuickLinksPropsType): JSX.Element {
    const [isOpen, setIsOpen] = useState(false);
    const section = sections.find(({ id }) => id === active.section);

    return (
        <div className="sticky -top-4 z-10 -mx-4 -mbs-4 mbe-6 flex min-h-10 items-center justify-end border-b bg-background px-4 backdrop-blur-sm tablet:-top-6 tablet:-mx-6 tablet:-mbs-6 tablet:px-6 laptop:-top-10 laptop:-mx-10 laptop:-mbs-10 laptop:px-10 2xl:hidden">
            <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger
                    variant="plain"
                    size="wrapper"
                    className="inline-flex max-w-full min-w-0 items-center gap-1.5 px-0 py-2 text-sm font-medium"
                >
                    <span className="shrink-0 text-muted-foreground">
                        On this page
                    </span>
                    <span className="truncate">{section?.title}</span>
                    <ChevronDownIcon
                        className="size-4 shrink-0"
                        aria-hidden="true"
                    />
                </PopoverTrigger>
                <PopoverContent
                    align="end"
                    aria-label="On this page"
                    className="max-h-[min(26rem,var(--room))] w-72 flex-col gap-2 overflow-y-auto p-4 ps-7 open:flex"
                >
                    <SectionLinks
                        sections={sections}
                        active={active}
                        onOpen={(id) => {
                            setIsOpen(false);
                            onOpen(id);
                        }}
                    />
                </PopoverContent>
            </Popover>
        </div>
    );
}
