import type { JSX } from "react";

import { PaginationModule } from "@/components/ui/pagination-module";

export function PaginationDefaultDemo(): JSX.Element {
    return (
        <PaginationModule
            count={5}
            defaultPage={3}
            contentProps={{ className: "gap-0.5" }}
        />
    );
}
