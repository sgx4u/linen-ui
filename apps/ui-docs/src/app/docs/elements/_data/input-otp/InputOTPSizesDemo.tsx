import type { JSX } from "react";

import { InputOtp } from "@/components/ui/input-otp";

const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;

export function InputOTPSizesDemo(): JSX.Element {
    return (
        <div className="space-y-4">
            {SIZES.map((size) => (
                <div key={size} className="flex items-center gap-1.5">
                    <span className="w-6 text-sm text-muted-foreground">
                        {size}
                    </span>
                    <InputOtp
                        label={`Code, size ${size}`}
                        labelHidden
                        maxLength={4}
                        size={size}
                        defaultValue="2027"
                    />
                </div>
            ))}
        </div>
    );
}
