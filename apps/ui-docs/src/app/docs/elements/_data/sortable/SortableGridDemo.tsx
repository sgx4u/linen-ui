"use client";

import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Image } from "@/components/ui/image";
import { Sortable, SortableItem } from "@/components/ui/sortable";

const PICTURES: Record<string, string> = {
    "148": "Grape hyacinth",
    "121": "Small pink flowers in soft light",
    "5": "Pink flower buds with drops of rain",
    "86": "A glowing brain on a purple background",
    "92": "Page of a dictionary",
    "150": "Red flower in a hedge",
};

export function SortableGridDemo(): JSX.Element {
    return (
        <Sortable
            label="Cover pictures"
            orientation="grid"
            defaultValues={Object.keys(PICTURES)}
            className="w-full max-w-md [--sortable-column:7rem]"
        >
            {(order) =>
                order.map((id) => (
                    <SortableItem
                        key={id}
                        value={id}
                        className="overflow-hidden"
                    >
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                            alt={PICTURES[id] ?? ""}
                            className="pointer-events-none aspect-square w-full rounded-md"
                        />
                    </SortableItem>
                ))
            }
        </Sortable>
    );
}
