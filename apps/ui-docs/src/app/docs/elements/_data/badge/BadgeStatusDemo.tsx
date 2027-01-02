import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";

const PARTS = [
    { name: "Docs website", state: "Online", variant: "success" },
    { name: "Search", state: "Slow", variant: "warn" },
    { name: "Preview builds", state: "Down", variant: "danger" },
] as const;

const DOTS = [
    { size: "status-sm", label: "Small dot" },
    { size: "status", label: "Default dot" },
    { size: "status-lg", label: "Large dot" },
] as const;

export function BadgeStatusDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-md flex-col items-center gap-6">
            <div className="flex items-center gap-2">
                {DOTS.map(({ size, label }) => (
                    <Badge
                        key={size}
                        size={size}
                        label={label}
                        variant="success"
                    />
                ))}
            </div>

            <ul className="w-full divide-y rounded-xl border">
                {PARTS.map(({ name, state, variant }) => (
                    <li
                        key={name}
                        className="flex items-center justify-between gap-2 p-3 text-sm"
                    >
                        {name}
                        <span className="flex items-center gap-1.5 text-muted-foreground">
                            <Badge
                                size="status-sm"
                                variant={variant}
                                aria-hidden="true"
                            />
                            {state}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
