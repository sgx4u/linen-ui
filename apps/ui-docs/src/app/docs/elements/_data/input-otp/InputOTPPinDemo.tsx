"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import { InputOtp } from "@/components/ui/input-otp";

const LENGTH = 4;

export function InputOTPPinDemo(): JSX.Element {
    const [pin, setPin] = useState("");
    const [again, setAgain] = useState("");
    const isReady = pin.length === LENGTH && again.length === LENGTH;
    const isSame = pin === again;

    return (
        <div className="space-y-4">
            <InputOtp
                label="New PIN"
                maxLength={LENGTH}
                value={pin}
                onValueChange={setPin}
            />
            <InputOtp
                label="The same PIN again"
                maxLength={LENGTH}
                value={again}
                state={!isReady ? "none" : isSame ? "success" : "danger"}
                aria-describedby="input-otp-pin"
                onValueChange={setAgain}
            />
            <p
                id="input-otp-pin"
                role="status"
                className={cn(
                    "text-sm text-muted-foreground",
                    isReady &&
                        (isSame ? "text-success-dark" : "text-danger-dark"),
                )}
            >
                {!isReady
                    ? "4 numbers, to lock your drafts."
                    : isSame
                      ? "Your PIN is set."
                      : "The two are not the same."}
            </p>
        </div>
    );
}
