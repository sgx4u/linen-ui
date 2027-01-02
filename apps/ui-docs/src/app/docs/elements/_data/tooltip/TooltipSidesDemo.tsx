import {
    ArrowDownIcon,
    ArrowLeftIcon,
    ArrowRightIcon,
    ArrowUpIcon,
} from "lucide-react";
import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const SIDES = [
    { side: "top", icon: ArrowUpIcon, text: "Top", place: "col-start-2" },
    { side: "left", icon: ArrowLeftIcon, text: "Left", place: "col-start-1" },
    {
        side: "right",
        icon: ArrowRightIcon,
        text: "Right",
        place: "col-start-3",
    },
    {
        side: "bottom",
        icon: ArrowDownIcon,
        text: "Bottom",
        place: "col-start-2",
    },
] as const;

export function TooltipSidesDemo(): JSX.Element {
    return (
        <div className="mx-auto grid w-max grid-cols-3 gap-1">
            {SIDES.map(({ side, icon: SideIcon, text, place }) => (
                <Tooltip key={side}>
                    <TooltipTrigger>
                        <Button
                            variant="outline"
                            size="icon-lg"
                            aria-label={text}
                            className={place}
                        >
                            <SideIcon aria-hidden="true" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side={side}>{text}</TooltipContent>
                </Tooltip>
            ))}
        </div>
    );
}
