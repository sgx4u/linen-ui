"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const STEPS = [
    "Install the package",
    "Choose a theme",
    "Add components",
    "Build a page",
];

export function ProgressStepsDemo(): JSX.Element {
    const [step, setStep] = useState(1);

    return (
        <div className="w-full max-w-sm space-y-3 text-sm">
            <p className="flex justify-between gap-2" aria-live="polite">
                <span className="font-medium">
                    {STEPS[step] ?? "Ready to use"}
                </span>
                <span className="shrink-0 tabular-nums">
                    {step} of {STEPS.length} done
                </span>
            </p>
            <div className="flex gap-1.5">
                {STEPS.map((name, index) => (
                    <Progress
                        key={name}
                        value={index < step ? 100 : 0}
                        label={name}
                        className="flex-1"
                    />
                ))}
            </div>
            <div className="flex justify-between">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={step === 0}
                    focusableWhenDisabled
                    onClick={() => setStep(step - 1)}
                >
                    Back
                </Button>
                <Button
                    size="sm"
                    disabled={step === STEPS.length}
                    focusableWhenDisabled
                    onClick={() => setStep(step + 1)}
                >
                    Done
                </Button>
            </div>
        </div>
    );
}
