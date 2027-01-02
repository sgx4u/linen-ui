"use client";

import { type JSX, useState } from "react";

import { PaginationModule } from "@/components/ui/pagination-module";

export function PaginationManyPagesDemo(): JSX.Element {
    const [page, setPage] = useState(10);

    return (
        <>
            {/* `siblings` is how many pages are beside the current one. */}
            <PaginationModule
                className="tablet:hidden"
                count={20}
                page={page}
                siblings={0}
                onPageChange={setPage}
                contentProps={{ className: "gap-0" }}
            />
            <PaginationModule
                className="hidden tablet:block"
                count={20}
                page={page}
                siblings={2}
                onPageChange={setPage}
            />
        </>
    );
}
