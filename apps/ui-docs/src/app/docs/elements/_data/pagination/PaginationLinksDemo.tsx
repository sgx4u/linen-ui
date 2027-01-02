"use client";

import type { JSX } from "react";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";

import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";

const PAGES = [
    { name: "Navigation Menu", href: "/docs/elements/navigation-menu" },
    { name: "Pagination", href: "/docs/elements/pagination" },
    { name: "Popover", href: "/docs/elements/popover" },
];

const CURRENT = 2;

export function PaginationLinksDemo(): JSX.Element {
    return (
        <Pagination
            label="More elements"
            className="w-full max-w-xl"
            count={PAGES.length}
            page={CURRENT}
            hrefOf={(page) => PAGES[page - 1]?.href ?? "/docs"}
        >
            <PaginationContent className="grid grid-cols-1 gap-4 mobile:grid-cols-2">
                <PaginationItem>
                    <PaginationPrevious
                        aria-label={`Previous: ${PAGES[CURRENT - 2]?.name ?? ""}`}
                        variant="outline"
                        className="h-auto w-full justify-start gap-1.5 px-3 py-2 text-start"
                    >
                        <ArrowLeftIcon
                            aria-hidden="true"
                            className="rtl:-scale-x-100"
                        />
                        <span className="flex min-w-0 flex-col">
                            <span className="text-xs font-normal text-muted-foreground">
                                Previous
                            </span>
                            {PAGES[CURRENT - 2]?.name}
                        </span>
                    </PaginationPrevious>
                </PaginationItem>
                <PaginationItem>
                    <PaginationNext
                        aria-label={`Next: ${PAGES[CURRENT]?.name ?? ""}`}
                        variant="outline"
                        className="h-auto w-full justify-end gap-1.5 px-3 py-2 text-end"
                    >
                        <span className="flex min-w-0 flex-col">
                            <span className="text-xs font-normal text-muted-foreground">
                                Next
                            </span>
                            {PAGES[CURRENT]?.name}
                        </span>
                        <ArrowRightIcon
                            aria-hidden="true"
                            className="rtl:-scale-x-100"
                        />
                    </PaginationNext>
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    );
}
