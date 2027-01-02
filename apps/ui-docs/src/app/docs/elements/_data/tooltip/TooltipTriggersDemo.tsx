import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

export function TooltipTriggersDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            <Tooltip>
                <TooltipTrigger>
                    <Button variant="outline">Hover me</Button>
                </TooltipTrigger>
                <TooltipContent>Works with the pointer</TooltipContent>
            </Tooltip>
            {/* A tooltip does not open on a click, so this is a Popover. */}
            <Popover>
                <PopoverTrigger variant="outline">Click me</PopoverTrigger>
                <PopoverContent aria-label="Note" className="text-sm">
                    This one is a popover, so a click opens it.
                </PopoverContent>
            </Popover>
            <Tooltip>
                <TooltipTrigger>
                    <Input
                        aria-label="Name"
                        placeholder="Focus me"
                        className="w-52 mobile:w-32"
                    />
                </TooltipTrigger>
                <TooltipContent>Works with the Tab key too</TooltipContent>
            </Tooltip>
        </div>
    );
}
