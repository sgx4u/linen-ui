import type { JSX } from "react";

import { Rating } from "@/components/ui/rating";

const SIZES = [
    { size: "xs", name: "X-small" },
    { size: "sm", name: "Small" },
    { size: "md", name: "Medium" },
    { size: "lg", name: "Large" },
    { size: "xl", name: "X-large" },
] as const;

export function RatingSizesDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-[auto_auto] items-center gap-x-4 gap-y-3 text-sm">
            {SIZES.map(({ size, name }) => (
                <div key={size} className="contents">
                    {name}
                    <Rating
                        label={name}
                        labelHidden
                        size={size}
                        defaultValue={3}
                    />
                </div>
            ))}
        </div>
    );
}
