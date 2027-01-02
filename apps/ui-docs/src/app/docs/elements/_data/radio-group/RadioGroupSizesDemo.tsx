import type { JSX } from "react";

import { RadioGroup } from "@/components/ui/radio-group";

const SIZES = [
    { size: "sm", name: "Small" },
    { size: "md", name: "Medium" },
    { size: "lg", name: "Large" },
    { size: "xl", name: "Extra large" },
] as const;

export function RadioGroupSizesDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-2 gap-6 tablet:grid-cols-4">
            {SIZES.map(({ size, name }) => (
                <div key={size}>
                    <RadioGroup
                        label={name}
                        size={size}
                        defaultValue="On"
                        options={["On", "Off"]}
                    />
                </div>
            ))}
        </div>
    );
}
