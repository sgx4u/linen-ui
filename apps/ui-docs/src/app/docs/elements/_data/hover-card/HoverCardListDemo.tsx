import type { JSX } from "react";
import { ImageIcon } from "lucide-react";

import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Image } from "@/components/ui/image";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { URLS } from "@/constants/url.constant";

const FILES = [
    {
        name: "home-cover.webp",
        use: "Home page",
        alt: "Pink roses along a garden fence",
        file: "31.webp",
    },
    {
        name: "guide-cover.webp",
        use: "First guide",
        alt: "Young plant in the sun",
        file: "43.webp",
    },
    {
        name: "release-cover.webp",
        use: "Release notes",
        alt: "A glowing blue planet",
        file: "65.webp",
    },
    {
        name: "footer.webp",
        use: "Every page",
        alt: "Grape hyacinth flowers from close by",
        file: "148.webp",
    },
];

export function HoverCardListDemo(): JSX.Element {
    return (
        <ul className="w-full max-w-sm">
            {FILES.map(({ name, use, alt, file }) => {
                const src = `${URLS.IMAGE_URLS.NATURE}/${file}`;

                return (
                    <li key={name}>
                        <HoverCard className="block">
                            <HoverCardTrigger>
                                <a
                                    href={src}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex min-h-8 items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted-accent"
                                >
                                    <ImageIcon
                                        aria-hidden="true"
                                        className="size-4 shrink-0 text-muted-foreground"
                                    />
                                    <span className="min-w-0 flex-1 truncate font-medium">
                                        {name}
                                    </span>
                                    <span className="text-muted-foreground">
                                        {use}
                                    </span>
                                    <VisuallyHidden>
                                        (opens in a new tab)
                                    </VisuallyHidden>
                                </a>
                            </HoverCardTrigger>
                            <HoverCardContent side="right" className="w-64 p-2">
                                <Image
                                    src={src}
                                    alt={alt}
                                    className="aspect-video w-full rounded-md object-cover"
                                />
                                <p className="flex justify-between gap-2 p-2 pbe-1 text-xs text-muted-foreground">
                                    <span>800 × 450</span>
                                    <span>WebP</span>
                                </p>
                            </HoverCardContent>
                        </HoverCard>
                    </li>
                );
            })}
        </ul>
    );
}
