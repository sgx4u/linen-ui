"use client";

import { type JSX, useState } from "react";

import { URLS } from "@/constants/url.constant";

import { Gallery, GalleryItem } from "@/components/ui/gallery";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const TOPICS = ["All", "Flowers", "Leaves", "Water"];

const PICTURES = [
    { file: "138", topic: "Flowers", alt: "White flowers that cover a wall" },
    { file: "61", topic: "Water", alt: "A calm gray sea" },
    { file: "127", topic: "Leaves", alt: "Leaves with raindrops" },
    { file: "28", topic: "Flowers", alt: "A butterfly on orange marigolds" },
    { file: "135", topic: "Water", alt: "Dark water in the evening light" },
    { file: "15", topic: "Leaves", alt: "Dark leaf with drops" },
    { file: "8", topic: "Flowers", alt: "A white and a red rose in the dark" },
    { file: "13", topic: "Leaves", alt: "Morning dew" },
].map(({ file, topic, alt }) => ({
    src: `${URLS.IMAGE_URLS.NATURE}/${file}.webp`,
    topic,
    alt,
    caption: alt,
}));

export function GalleryFilterDemo(): JSX.Element {
    const [topic, setTopic] = useState("All");
    // The large view goes through these pictures only.
    const pictures = PICTURES.filter(
        (picture) => topic === "All" || picture.topic === topic,
    );

    return (
        <div className="flex w-full max-w-3xl flex-col gap-3 tablet:min-h-86">
            <ToggleGroup
                label="Topic"
                size="sm"
                value={[topic]}
                onValueChange={([next]) => {
                    if (next !== undefined) setTopic(next);
                }}
                className="self-center"
            >
                {TOPICS.map((name) => (
                    <ToggleGroupItem key={name} value={name}>
                        {name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <Gallery
                label={topic === "All" ? "Nature" : topic}
                pictures={pictures}
                className="grid-cols-2 tablet:grid-cols-4"
            >
                {pictures.map(({ src }, index) => (
                    <GalleryItem key={src} index={index} />
                ))}
            </Gallery>
        </div>
    );
}
