import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const SIZES = [
    { name: "SM", size: "sm" },
    { name: "Default", size: "md" },
    { name: "LG", size: "lg" },
] as const;

export function TooltipSizesDemo(): JSX.Element {
    return (
        <div className="flex items-center justify-center gap-2">
            {SIZES.map(({ name, size }) => (
                <Tooltip key={size}>
                    <TooltipTrigger>
                        <Button variant="outline">{name}</Button>
                    </TooltipTrigger>
                    <TooltipContent size={size}>Save this page</TooltipContent>
                </Tooltip>
            ))}
        </div>
    );
}
