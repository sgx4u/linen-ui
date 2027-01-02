import type { JSX } from "react";

import { PaginationModule } from "@/components/ui/pagination-module";

const VARIANTS = ["primary", "secondary", "primary-light", "outline"] as const;

export function PaginationVariantsDemo(): JSX.Element {
    return (
        <div className="flex flex-col items-center gap-4">
            {VARIANTS.map((variant) => (
                <PaginationModule
                    key={variant}
                    label={`Pagination, ${variant}`}
                    count={5}
                    defaultPage={3}
                    variant={variant}
                    contentProps={{ className: "gap-0.5" }}
                />
            ))}
        </div>
    );
}
