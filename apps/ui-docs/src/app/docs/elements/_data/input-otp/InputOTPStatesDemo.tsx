import type { JSX } from "react";

import { InputOtp } from "@/components/ui/input-otp";

const STATES = [
    {
        state: "success",
        code: "4821",
        text: "This code is right.",
        color: "text-success-dark",
    },
    {
        state: "warn",
        code: "48",
        text: "This code ends in one minute.",
        color: "text-warn-dark",
    },
    {
        state: "danger",
        code: "4812",
        text: "This code is not right.",
        color: "text-danger-dark",
    },
] as const;

export function InputOTPStatesDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-1 gap-4 mobile:grid-cols-2">
            {STATES.map(({ state, code, text, color }) => (
                <div key={state} className="space-y-1.5">
                    <InputOtp
                        label={state}
                        maxLength={4}
                        defaultValue={code}
                        state={state}
                        aria-describedby={`input-otp-${state}`}
                    />
                    <p id={`input-otp-${state}`} className={`text-sm ${color}`}>
                        {text}
                    </p>
                </div>
            ))}
            <div className="space-y-1.5">
                <InputOtp
                    label="disabled"
                    maxLength={4}
                    disabled
                    aria-describedby="input-otp-disabled"
                />
                <p
                    id="input-otp-disabled"
                    className="text-sm text-muted-foreground"
                >
                    Send a code first.
                </p>
            </div>
        </div>
    );
}
