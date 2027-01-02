"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Step,
    StepContent,
    StepDescription,
    Stepper,
    StepRail,
    StepSeparator,
    StepTitle,
    StepTrigger,
} from "@/components/ui/stepper";

const steps = [
    {
        title: "See what changed",
        text: "Compares the components in your project with the latest ones. It changes nothing.",
        command: "pnpm dlx linen-ui@latest diff",
    },
    {
        title: "Update the components",
        text: "Replaces the ones that changed. Those you edited yourself stay as they are.",
        command: "pnpm dlx linen-ui@latest update",
    },
    {
        title: "Check the project",
        text: "Looks for problems in the configuration, the stylesheet and the components.",
        command: "pnpm dlx linen-ui@latest doctor",
    },
];

export function StepperOrientationDemo(): JSX.Element {
    const [step, setStep] = useState(1);
    const finished = step === steps.length;

    return (
        <div className="flex w-full max-w-lg flex-col gap-3">
            <Stepper
                interactive
                orientation="vertical"
                value={step}
                onValueChange={setStep}
            >
                {steps.map(({ title, text, command }, index) => (
                    <Step key={title}>
                        <StepRail>
                            <StepTrigger
                                aria-label={`Go to step ${index + 1}, ${title}`}
                            />
                            <StepSeparator />
                        </StepRail>
                        <StepContent className="flex-1 pt-1.5 pb-6">
                            <StepTitle>{title}</StepTitle>
                            <StepDescription>{text}</StepDescription>
                            {index === step && (
                                <div className="mt-3 flex flex-col items-start gap-3">
                                    <code className="w-full rounded-md bg-muted-accent p-3 font-mono text-xs wrap-anywhere">
                                        {command}
                                    </code>
                                    <Button
                                        size="sm"
                                        onClick={() => setStep(index + 1)}
                                    >
                                        Mark as done
                                    </Button>
                                </div>
                            )}
                        </StepContent>
                    </Step>
                ))}
            </Stepper>

            <p className="text-sm text-muted-foreground" aria-live="polite">
                {finished
                    ? "All done. Your components are up to date."
                    : `${step} of ${steps.length} done`}
            </p>
        </div>
    );
}
