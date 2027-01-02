"use client";

import { type JSX, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationNext,
    PaginationPages,
    PaginationPrevious,
} from "@/components/ui/pagination";

const COUNT = 6;

export function PaginationWordsDemo(): JSX.Element {
    const [page, setPage] = useState(2);

    return (
        <Pagination
            className="w-full max-w-xl"
            count={COUNT}
            page={page}
            variant="outline"
            onPageChange={setPage}
        >
            <PaginationContent className="flex-nowrap">
                <PaginationItem className="me-auto">
                    <PaginationPrevious
                        variant="outline"
                        className="w-auto gap-1.5 ps-2 pe-3"
                    >
                        <ChevronLeftIcon
                            aria-hidden="true"
                            className="rtl:-scale-x-100"
                        />
                        Previous
                    </PaginationPrevious>
                </PaginationItem>
                {/* A phone has no room for the numbers. */}
                <PaginationItem className="text-sm text-muted-foreground tabular-nums tablet:hidden">
                    {page} of {COUNT}
                </PaginationItem>
                <PaginationItem className="hidden tablet:block">
                    <ul className="flex gap-1">
                        <PaginationPages />
                    </ul>
                </PaginationItem>
                <PaginationItem className="ms-auto">
                    <PaginationNext
                        variant="outline"
                        className="w-auto gap-1.5 ps-3 pe-2"
                    >
                        Next
                        <ChevronRightIcon
                            aria-hidden="true"
                            className="rtl:-scale-x-100"
                        />
                    </PaginationNext>
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    );
}
