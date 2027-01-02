import type { JSX } from "react";

import { Rating } from "@/components/ui/rating";

export function RatingDisabledDemo(): JSX.Element {
    return (
        <Rating label="Rating closed" labelHidden defaultValue={3} disabled />
    );
}
