import type { JSX } from "react";

import { NumberInput } from "@/components/ui/number-input";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export function NumberInputSizesDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-48 flex-col gap-4">
            {sizes.map((size) => (
                <NumberInput
                    key={size}
                    size={size}
                    label={`Size ${size}`}
                    labelHidden
                    controls="split"
                    defaultValue={4}
                />
            ))}
        </div>
    );
}
