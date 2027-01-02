import type { JSX } from "react";

import { Rating } from "@/components/ui/rating";

export function RatingColorsDemo(): JSX.Element {
    return (
        <div className="flex flex-col items-center gap-4">
            <Rating
                label="Primary"
                labelHidden
                defaultValue={4}
                className="**:data-[slot=rating-fill]:text-primary"
            />
            <Rating
                label="Secondary"
                labelHidden
                defaultValue={3}
                className="**:data-[slot=rating-fill]:text-secondary"
            />
            <Rating
                label="Danger"
                labelHidden
                defaultValue={5}
                className="**:data-[slot=rating-fill]:text-danger"
            />
        </div>
    );
}
