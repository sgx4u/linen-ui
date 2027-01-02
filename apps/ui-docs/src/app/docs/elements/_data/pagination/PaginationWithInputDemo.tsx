"use client";

import { type JSX, useRef, useState } from "react";

import { getPaginationRange } from "@sgx4u/array";

import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationJump,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";

export function PaginationWithInputDemo(): JSX.Element {
    const [page, setPage] = useState(8);
    const field = useRef<HTMLInputElement>(null);

    return (
        <Pagination page={page} count={20} onPageChange={setPage}>
            <PaginationContent className="gap-0 mobile:gap-1">
                <PaginationItem>
                    <PaginationPrevious />
                </PaginationItem>
                {getPaginationRange({
                    page,
                    pageCount: 20,
                    siblingCount: 0,
                }).map((item, index) => (
                    <PaginationItem
                        // The field stays the same one, so it keeps the focus.
                        key={
                            item === "gap"
                                ? `gap-${index}`
                                : item === page
                                  ? "field"
                                  : item
                        }
                    >
                        {item === "gap" ? (
                            <PaginationEllipsis />
                        ) : item === page ? (
                            <PaginationJump
                                ref={field}
                                count={20}
                                page={page}
                                onPageChange={setPage}
                                className="w-12"
                            />
                        ) : (
                            <PaginationLink
                                page={item}
                                onClick={(event) => {
                                    // The field takes the place of the link, and
                                    // so its focus. A tap would open the keyboard.
                                    if (event.detail === 0)
                                        field.current?.focus();
                                }}
                            />
                        )}
                    </PaginationItem>
                ))}
                <PaginationItem>
                    <PaginationNext />
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    );
}
