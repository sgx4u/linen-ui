import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Rating } from "@/components/ui/rating";

export function RatingPictureDemo(): JSX.Element {
    return (
        <div className="relative w-full max-w-sm">
            <img
                src={`${URLS.IMAGE_URLS.NATURE}/137.webp`}
                alt="White bougainvillea in warm light"
                className="aspect-video w-full rounded-xl object-cover"
            />
            <div className="absolute inset-x-0 bottom-3 mx-auto flex w-fit rounded-full bg-light px-3 py-1.5 shadow-lg">
                <Rating
                    label="Rate this picture"
                    labelHidden
                    defaultValue={4}
                    className="text-dark"
                />
            </div>
        </div>
    );
}
