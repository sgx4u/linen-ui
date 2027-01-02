import { PlusIcon } from "lucide-react";
import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { URLS } from "@/constants/url.constant";

const POINTS = [
    {
        name: "Peak",
        text: "Snow stays up here for most of the year.",
        place: "top-[12%] left-[52%]",
    },
    {
        name: "Clouds",
        text: "The low sun gives them their color.",
        place: "top-[42%] left-[20%]",
    },
    {
        name: "Forest",
        text: "The dark trees end where the snow begins.",
        place: "top-[58%] left-[72%]",
    },
    {
        name: "Lake",
        text: "Still water shows the grass a second time.",
        place: "top-[88%] left-[42%]",
    },
];

export function TooltipDefaultDemo(): JSX.Element {
    return (
        <div className="relative mx-auto w-full max-w-lg">
            <img
                src={`${URLS.IMAGE_URLS.NATURE}/56.webp`}
                alt="Snowy mountain beside a lake"
                className="aspect-video w-full rounded-xl object-cover"
            />
            {POINTS.map(({ name, text, place }) => (
                <Tooltip key={name} openDelay={100}>
                    <TooltipTrigger>
                        <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={name}
                            className={`absolute -translate-1/2 rounded-full bg-light! text-dark! shadow-md ring-4 ring-overlay hover:ring-8 ${place}`}
                        >
                            <PlusIcon aria-hidden="true" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-52 text-balance">
                        <span className="block font-medium">{name}</span>
                        <span className="block text-xs text-muted-foreground">
                            {text}
                        </span>
                    </TooltipContent>
                </Tooltip>
            ))}
        </div>
    );
}
