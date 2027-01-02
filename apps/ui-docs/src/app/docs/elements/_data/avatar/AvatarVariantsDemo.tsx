import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const PROJECTS = [
    { name: "Docs website", image: "92", radius: "none" },
    { name: "Theme colors", image: "77", radius: "md" },
    { name: "Page builder", image: "113", radius: "xl" },
    { name: "Icon set", image: "51", radius: "3xl" },
    { name: "Release notes", image: "65", radius: "full" },
] as const;

export function AvatarVariantsDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-4">
            {PROJECTS.map(({ name, image, radius }) => (
                <Avatar key={radius} size="xl" radius={radius} label={name}>
                    <AvatarImage
                        src={`${URLS.IMAGE_URLS.NATURE}/${image}.webp`}
                        alt={name}
                    />
                    <AvatarFallback>{name}</AvatarFallback>
                </Avatar>
            ))}
        </div>
    );
}
