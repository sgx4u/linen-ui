import type { JSX } from "react";

import { Rating } from "@/components/ui/rating";

export function RatingHalfPrecisionDemo(): JSX.Element {
    return (
        <Rating label="Half-star rating" labelHidden defaultValue={3.5} half />
    );
}
