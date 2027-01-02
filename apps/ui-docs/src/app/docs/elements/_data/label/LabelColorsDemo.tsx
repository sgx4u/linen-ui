import type { JSX } from "react";

import { Label } from "@/components/ui/label";

const COLORS = [
    "default",
    "primary",
    "secondary",
    "success",
    "warn",
    "danger",
    "muted",
] as const;

export function LabelColorsDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-4">
            {COLORS.map((color) => (
                <Label key={color} color={color} className="capitalize">
                    {color}
                </Label>
            ))}
        </div>
    );
}
