import type { JSX } from "react";

import { ToggleGroup } from "@/components/ui/toggle-group";

const VARIANTS = [
    { name: "Default", variant: "outline" },
    { name: "Ghost", variant: "ghost" },
    { name: "Primary outline", variant: "primary-outline" },
    { name: "Secondary light", variant: "secondary-light" },
    { name: "Success ghost", variant: "success-ghost" },
] as const;

export function ToggleGroupVariantsDemo(): JSX.Element {
    return (
        <div className="mx-auto grid w-full max-w-md gap-4">
            {VARIANTS.map(({ name, variant }) => (
                <div
                    key={variant}
                    className="flex flex-col gap-1.5 mobile:flex-row mobile:items-center mobile:justify-between"
                >
                    <span className="text-sm text-muted-foreground">
                        {name}
                    </span>
                    <ToggleGroup
                        label={`Theme, ${name.toLowerCase()}`}
                        variant={variant}
                        options={["Light", "Dark", "System"]}
                        defaultValue={["Light"]}
                    />
                </div>
            ))}
        </div>
    );
}
