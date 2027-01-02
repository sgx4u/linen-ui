import type { JSX } from "react";
import {
    ArrowDownIcon,
    ArrowLeftIcon,
    ArrowRightIcon,
    ArrowUpIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card";

const SIDES = [
    {
        side: "top",
        label: "Top",
        text: "Good for a word in a text, so the next line stays in view.",
        icon: ArrowUpIcon,
        place: "col-start-2 row-start-1",
    },
    {
        side: "left",
        label: "Left",
        text: "Good for a list at the end of the page.",
        icon: ArrowLeftIcon,
        place: "col-start-1 row-start-2",
    },
    {
        side: "right",
        label: "Right",
        text: "Good for a list or a menu at the start of the page.",
        icon: ArrowRightIcon,
        place: "col-start-3 row-start-2",
    },
    {
        side: "bottom",
        label: "Bottom",
        text: "The side a card takes when you name none.",
        icon: ArrowDownIcon,
        place: "col-start-2 row-start-3",
    },
] as const;

export function HoverCardSideDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-3 gap-2">
            {SIDES.map(({ side, label, text, icon: Icon, place }) => (
                <HoverCard key={side} className={place}>
                    <HoverCardTrigger>
                        <Button variant="outline" className="w-full">
                            <Icon aria-hidden="true" />
                            {label}
                        </Button>
                    </HoverCardTrigger>
                    <HoverCardContent side={side} className="w-52 text-sm">
                        <p className="font-semibold">{label}</p>
                        <p className="text-muted-foreground">{text}</p>
                    </HoverCardContent>
                </HoverCard>
            ))}
        </div>
    );
}
