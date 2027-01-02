import type { JSX } from "react";

import { Input } from "@/components/ui/input";

const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;

export function InputSizesDemo(): JSX.Element {
    return (
        <div className="w-full max-w-sm space-y-4">
            {SIZES.map((size) => (
                <Input
                    key={size}
                    size={size}
                    name={`input-size-${size}`}
                    aria-label={`Size ${size}`}
                    placeholder={`Name of the project (${size})`}
                />
            ))}
        </div>
    );
}
