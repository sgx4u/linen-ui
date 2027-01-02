import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const TEAM = [
    { name: "SGX4U", image: `${URLS.IMAGE_URLS.NATURE}/89.webp` },
    { name: "Theme Designer", image: `${URLS.IMAGE_URLS.NATURE}/128.webp` },
    { name: "Page Builder", image: `${URLS.IMAGE_URLS.NATURE}/111.webp` },
    { name: "Docs Writer", image: `${URLS.IMAGE_URLS.NATURE}/149.webp` },
    { name: "Code Reviewer", image: undefined },
];

export function AvatarDefaultDemo(): JSX.Element {
    return (
        <ul
            aria-label="Team of linen-ui"
            className="flex items-center justify-center -space-x-3 py-4"
        >
            {TEAM.map(({ name, image }) => (
                <li
                    key={name}
                    className="relative transition-transform focus-within:z-1 focus-within:-translate-y-1 hover:z-1 hover:-translate-y-1 motion-reduce:transition-none"
                >
                    <Tooltip>
                        <TooltipTrigger>
                            <button
                                type="button"
                                className="flex rounded-full ring-3 ring-background"
                            >
                                <Avatar size="lg" label={name}>
                                    <AvatarImage src={image} alt={name} />
                                    <AvatarFallback>{name}</AvatarFallback>
                                </Avatar>
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>{name}</TooltipContent>
                    </Tooltip>
                </li>
            ))}
        </ul>
    );
}
