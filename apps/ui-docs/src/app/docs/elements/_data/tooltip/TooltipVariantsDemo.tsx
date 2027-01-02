import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const VARIANTS = [
    { name: "Default", variant: "plain", text: "Opens the preview" },
    { name: "Primary", variant: "primary", text: "New in this release" },
    { name: "Success", variant: "success", text: "Every check passed" },
    { name: "Warn", variant: "warn", text: "You have unsaved changes" },
    { name: "Danger", variant: "danger", text: "This cannot be undone" },
    { name: "Dark", variant: "dark", text: "Dark in both themes" },
    { name: "Light", variant: "light", text: "Light in both themes" },
] as const;

export function TooltipVariantsDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            {VARIANTS.map(({ name, variant, text }) => (
                <Tooltip key={variant}>
                    <TooltipTrigger>
                        <Button variant="outline">{name}</Button>
                    </TooltipTrigger>
                    <TooltipContent variant={variant}>{text}</TooltipContent>
                </Tooltip>
            ))}
        </div>
    );
}
