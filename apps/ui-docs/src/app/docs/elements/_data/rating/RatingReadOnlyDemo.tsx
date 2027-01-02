import type { JSX } from "react";

import { Rating } from "@/components/ui/rating";

const VALUES = [5, 4.3, 2.5];

export function RatingReadOnlyDemo(): JSX.Element {
    return (
        <div className="space-y-2">
            {VALUES.map((value) => (
                <div key={value} className="flex items-center gap-1.5 text-sm">
                    <Rating label="Rating" value={value} readOnly />
                    <span className="tabular-nums" aria-hidden="true">
                        {value.toFixed(1)}
                    </span>
                </div>
            ))}
        </div>
    );
}
