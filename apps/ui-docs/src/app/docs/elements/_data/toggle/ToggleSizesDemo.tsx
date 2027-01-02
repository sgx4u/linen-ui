import { BoldIcon } from "lucide-react";
import type { JSX } from "react";

import { Toggle } from "@/components/ui/toggle";

const WORDS = [
    { size: "xs", label: "XS" },
    { size: "sm", label: "SM" },
    { size: "md", label: "Default" },
    { size: "lg", label: "LG" },
    { size: "xl", label: "XL" },
] as const;

const ICONS = [
    { size: "icon-xs", label: "Bold, extra small" },
    { size: "icon-sm", label: "Bold, small" },
    { size: "icon", label: "Bold, default" },
    { size: "icon-lg", label: "Bold, large" },
    { size: "icon-xl", label: "Bold, extra large" },
] as const;

export function ToggleSizesDemo(): JSX.Element {
    return (
        <div className="grid justify-items-center gap-6">
            <div className="flex items-center gap-0.5 min-[23rem]:gap-1 mobile:gap-2">
                {WORDS.map(({ size, label }) => (
                    <Toggle
                        key={size}
                        variant="outline"
                        size={size}
                        label={label}
                        defaultPressed={size === "md"}
                    />
                ))}
            </div>
            <div className="flex items-center gap-2">
                {ICONS.map(({ size, label }) => (
                    <Toggle
                        key={size}
                        variant="outline"
                        size={size}
                        aria-label={label}
                        defaultPressed={size === "icon"}
                    >
                        <BoldIcon aria-hidden="true" />
                    </Toggle>
                ))}
            </div>
        </div>
    );
}
