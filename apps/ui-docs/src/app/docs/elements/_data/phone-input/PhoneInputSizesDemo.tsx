import type { ReactElement } from "react";

import { PhoneInput } from "@/components/ui/phone-input";

/** From `xs` to `xl`, as high as the other fields. */
export function PhoneInputSizesDemo(): ReactElement {
    return (
        <div className="flex w-full max-w-xs flex-col gap-4">
            {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
                <PhoneInput
                    key={size}
                    size={size}
                    label={`Phone, size ${size}`}
                    labelHidden
                />
            ))}
        </div>
    );
}
