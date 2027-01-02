import type { JSX } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SIZES = [
    { size: "sm", name: "Small" },
    { size: "md", name: "Medium" },
    { size: "lg", name: "Large" },
] as const;

export function LabelSizesDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 items-end gap-4 mobile:grid-cols-3">
            {SIZES.map(({ size, name }) => (
                <div key={size} className="grid gap-1.5">
                    <Label htmlFor={`label-size-${size}`} size={size}>
                        {name}
                    </Label>
                    <Input
                        id={`label-size-${size}`}
                        size={size}
                        placeholder="Page title"
                    />
                </div>
            ))}
        </div>
    );
}
