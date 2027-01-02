import type { JSX } from "react";
import { PlusIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Image } from "@/components/ui/image";
import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover";

const SPOTS = [
    {
        name: "The sun",
        text: "The brightest place, so the eye goes here first.",
        place: "start-[56%] top-[53%]",
    },
    {
        name: "The deer",
        text: "A dark shape on a bright lake is easy to see.",
        place: "start-[41%] top-[73%]",
    },
    {
        name: "The trees",
        text: "They frame the picture and leave the sky free for a title.",
        place: "start-[90%] top-[58%]",
    },
];

export function PopoverPictureDemo(): JSX.Element {
    return (
        <div className="relative w-full max-w-lg">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/81.webp`}
                alt="A deer by a mountain lake at sunrise"
                className="aspect-video w-full rounded-xl object-cover"
            />
            {SPOTS.map(({ name, text, place }) => (
                <Popover key={name}>
                    <PopoverTrigger
                        size="icon-xs"
                        aria-label={name}
                        className={`absolute -translate-1/2 rounded-full bg-light text-dark ring-4 ring-overlay hover:bg-light aria-expanded:*:rotate-45 rtl:translate-x-1/2 ${place}`}
                    >
                        <PlusIcon
                            aria-hidden="true"
                            className="transition-transform motion-reduce:transition-none"
                        />
                    </PopoverTrigger>
                    <PopoverContent side="top" gap={10} className="w-56">
                        <PopoverTitle>{name}</PopoverTitle>
                        <PopoverDescription>{text}</PopoverDescription>
                    </PopoverContent>
                </Popover>
            ))}
        </div>
    );
}
