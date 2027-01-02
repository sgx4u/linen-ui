import type { JSX } from "react";

import { Rating } from "@/components/ui/rating";

export function RatingMaxDemo(): JSX.Element {
    return (
        <div className="flex flex-col items-center gap-6">
            <div>
                <Rating label="Out of 3" max={3} defaultValue={2} />
            </div>
            <div>
                <Rating label="Out of 10" max={10} defaultValue={7} />
            </div>
        </div>
    );
}
