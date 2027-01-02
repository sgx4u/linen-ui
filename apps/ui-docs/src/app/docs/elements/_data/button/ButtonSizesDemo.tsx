import type { JSX } from "react";
import { BoxesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

const ICON_SIZES = [
    { size: "icon-xs", label: "Components, extra small" },
    { size: "icon-sm", label: "Components, small" },
    { size: "icon", label: "Components, default" },
    { size: "icon-lg", label: "Components, large" },
    { size: "icon-xl", label: "Components, extra large" },
] as const;

export function ButtonSizesDemo(): JSX.Element {
    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-center gap-2">
                <Button size="xs">Extra Small</Button>
                <Button size="sm">Small</Button>
                <Button size="md">Default</Button>
                <Button size="lg">Large</Button>
                <Button size="xl">Extra Large</Button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
                {ICON_SIZES.map(({ size, label }) => (
                    <Button
                        key={size}
                        size={size}
                        variant="outline"
                        aria-label={label}
                    >
                        <BoxesIcon aria-hidden="true" />
                    </Button>
                ))}
            </div>
        </div>
    );
}
