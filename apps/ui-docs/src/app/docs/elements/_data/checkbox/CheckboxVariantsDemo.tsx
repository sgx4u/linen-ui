import type { JSX } from "react";

import { Checkbox } from "@/components/ui/checkbox";

const variants = [
    { variant: "primary", label: "Primary" },
    { variant: "secondary", label: "Secondary" },
    { variant: "success", label: "Success" },
    { variant: "warn", label: "Warn" },
    { variant: "danger", label: "Danger" },
] as const;

export function CheckboxVariantsDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-2 gap-4 tablet:flex">
            {variants.map(({ variant, label }) => (
                <Checkbox
                    key={variant}
                    variant={variant}
                    label={label}
                    defaultChecked
                />
            ))}
        </div>
    );
}
