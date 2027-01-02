"use client";

import { type JSX, useEffect, useState } from "react";
import { MailOpenIcon } from "lucide-react";
import { cn } from "linen-ui";

import { Button } from "@/components/ui/button";
import { InputOtp } from "@/components/ui/input-otp";

const CODE = "246810";
const WAIT = 20;

const MESSAGES = {
    empty: `The code of this example is ${CODE}.`,
    checking: "Checking the code",
    right: "The code is right. Welcome back.",
    wrong: "This code is not right. Try again.",
};

const STATES = {
    empty: { field: "none", text: "text-muted-foreground" },
    checking: { field: "none", text: "text-muted-foreground" },
    right: { field: "success", text: "text-success-dark" },
    wrong: { field: "danger", text: "text-danger-dark" },
} as const;

export function InputOTPDefaultDemo(): JSX.Element {
    const [code, setCode] = useState("");
    const [result, setResult] = useState<keyof typeof MESSAGES>("empty");
    const [seconds, setSeconds] = useState(0);

    useEffect(() => {
        if (result !== "checking") return undefined;
        // Your server checks the code here.
        const timer = setTimeout(() => {
            setResult(code === CODE ? "right" : "wrong");
        }, 900);

        return () => clearTimeout(timer);
    }, [result, code]);

    useEffect(() => {
        if (seconds === 0) return undefined;
        const timer = setTimeout(() => setSeconds(seconds - 1), 1000);

        return () => clearTimeout(timer);
    }, [seconds]);

    return (
        <div className="flex flex-col items-center gap-3 text-center">
            <span className="rounded-full bg-muted-accent p-4">
                <MailOpenIcon className="size-7" aria-hidden="true" />
            </span>
            <div>
                <p className="text-lg leading-6 font-semibold">
                    Check your email
                </p>
                <p className="text-sm text-muted-foreground">
                    We sent a code to you@example.com
                </p>
            </div>
            <InputOtp
                label="Code from the email"
                labelHidden
                size="lg"
                className="max-[22.5rem]:gap-1 max-[22.5rem]:[--slot:2.5rem]"
                value={code}
                state={STATES[result].field}
                aria-describedby="input-otp-result"
                onValueChange={(next) => {
                    setCode(next);
                    setResult("empty");
                }}
                onComplete={() => setResult("checking")}
            />
            <p
                id="input-otp-result"
                role="status"
                className={cn("text-sm", STATES[result].text)}
            >
                {MESSAGES[result]}
            </p>
            <Button
                variant="ghost"
                size="sm"
                focusableWhenDisabled
                disabled={seconds > 0}
                onClick={() => {
                    setCode("");
                    setResult("empty");
                    setSeconds(WAIT);
                }}
            >
                {seconds > 0
                    ? `Send again in ${seconds} seconds`
                    : "Send a new code"}
            </Button>
        </div>
    );
}
