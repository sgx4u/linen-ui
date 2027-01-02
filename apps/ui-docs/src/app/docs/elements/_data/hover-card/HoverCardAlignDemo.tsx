import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from "@/components/ui/hover-card";

const ALIGNS = [
    {
        align: "start",
        label: "Start",
        text: "The card starts where the button starts.",
    },
    {
        align: "center",
        label: "Center",
        text: "The middle of the card is below the button.",
    },
    {
        align: "end",
        label: "End",
        text: "The card ends where the button ends.",
    },
] as const;

export function HoverCardAlignDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            {ALIGNS.map(({ align, label, text }) => (
                <HoverCard key={align}>
                    <HoverCardTrigger>
                        <Button variant="outline">{label}</Button>
                    </HoverCardTrigger>
                    <HoverCardContent align={align} className="w-72 text-sm">
                        {text}
                    </HoverCardContent>
                </HoverCard>
            ))}
        </div>
    );
}
