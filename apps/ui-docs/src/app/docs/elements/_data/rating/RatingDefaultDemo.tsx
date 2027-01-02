import type { JSX } from "react";

import { Rating } from "@/components/ui/rating";

export function RatingDefaultDemo(): JSX.Element {
    return <Rating label="Rate these docs" labelHidden defaultValue={3} />;
}
