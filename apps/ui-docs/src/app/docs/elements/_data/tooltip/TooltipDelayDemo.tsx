import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const DELAYS = [
    { name: "None", delay: 0, text: "Shows at once" },
    { name: "Default", delay: 300, text: "Shows after 300 ms" },
    { name: "Slow", delay: 1000, text: "Shows after one second" },
];

export function TooltipDelayDemo(): JSX.Element {
    return (
        <div className="flex items-center justify-center gap-2">
            {DELAYS.map(({ name, delay, text }) => (
                <Tooltip key={name} openDelay={delay}>
                    <TooltipTrigger>
                        <Button variant="outline">{name}</Button>
                    </TooltipTrigger>
                    <TooltipContent>{text}</TooltipContent>
                </Tooltip>
            ))}
        </div>
    );
}
