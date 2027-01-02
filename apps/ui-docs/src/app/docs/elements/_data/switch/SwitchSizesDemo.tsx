import type { JSX } from "react";

import { Switch } from "@/components/ui/switch";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export function SwitchSizesDemo(): JSX.Element {
    return (
        <div className="flex items-end gap-2 mobile:gap-4">
            {sizes.map((size) => (
                <div key={size} className="flex flex-col items-center gap-1.5">
                    <Switch
                        aria-label={`Size ${size}`}
                        size={size}
                        defaultChecked
                    />
                    <span className="text-xs text-muted-foreground">
                        {size}
                    </span>
                </div>
            ))}
        </div>
    );
}
