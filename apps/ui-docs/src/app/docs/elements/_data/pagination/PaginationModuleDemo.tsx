import type { JSX } from "react";

import { PaginationModule } from "@/components/ui/pagination-module";

export function PaginationModuleDemo(): JSX.Element {
    return (
        <PaginationModule
            count={12}
            defaultPage={1}
            siblings={0}
            contentProps={{ className: "gap-0.5" }}
        />
    );
}
