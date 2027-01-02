import type { JSX } from "react";

import { Checkbox } from "@/components/ui/checkbox";

const sizes = [
    { size: "sm", label: "Small" },
    { size: "md", label: "Medium" },
    { size: "lg", label: "Large" },
    { size: "xl", label: "Extra large" },
] as const;

export function CheckboxSizesDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-2 items-center gap-4 mobile:flex">
            {sizes.map(({ size, label }) => (
                <Checkbox key={size} size={size} label={label} defaultChecked />
            ))}
        </div>
    );
}
