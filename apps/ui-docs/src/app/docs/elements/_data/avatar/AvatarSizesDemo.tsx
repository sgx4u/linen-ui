import type { JSX } from "react";

import { IMAGES } from "@/constants/image.constant";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const TEAM = [
    { name: "Code Reviewer", image: IMAGES.USER[3], size: "xs" },
    { name: "Docs Writer", image: IMAGES.USER[4], size: "sm" },
    { name: "Page Builder", image: IMAGES.USER[2], size: "md" },
    { name: "Theme Designer", image: IMAGES.USER[1], size: "lg" },
    { name: "SGX4U", image: IMAGES.USER[0], size: "xl" },
] as const;

export function AvatarSizesDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-4">
            {TEAM.map(({ name, image, size }) => (
                <Avatar key={size} size={size} label={name}>
                    <AvatarImage src={image} alt={name} />
                    <AvatarFallback>{name}</AvatarFallback>
                </Avatar>
            ))}
        </div>
    );
}
