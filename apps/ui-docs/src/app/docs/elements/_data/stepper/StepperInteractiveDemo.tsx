"use client";

import { type JSX, useState } from "react";
import {
    EyeIcon,
    FlaskConicalIcon,
    GitForkIcon,
    HammerIcon,
} from "lucide-react";

import { URLS } from "@/constants/url.constant";

import {
    Step,
    StepContent,
    Stepper,
    StepRail,
    StepSeparator,
    StepTitle,
    StepTrigger,
} from "@/components/ui/stepper";

const steps = [
    {
        title: "Fork",
        text: "Make your own copy of the repository and start a branch from develop.",
        icon: GitForkIcon,
        picture: 115,
        alt: "A white sign that says welcome",
    },
    {
        title: "Build",
        text: "Change one thing at a time, and keep the element small and easy to use.",
        icon: HammerIcon,
        picture: 132,
        alt: "The sun above a sea of clouds",
    },
    {
        title: "Test",
        text: "Add tests for the behavior you changed, then run pnpm test.",
        icon: FlaskConicalIcon,
        picture: 16,
        alt: "Red maple leaves in the dark",
    },
    {
        title: "Review",
        text: "Open a pull request into develop and say what changed in plain words.",
        icon: EyeIcon,
        picture: 39,
        alt: "A white rose in the morning light",
    },
];

export function StepperInteractiveDemo(): JSX.Element {
    const [step, setStep] = useState(1);
    const current = steps[step] ?? steps[0];

    return (
        <div className="flex w-full max-w-2xl flex-col gap-3">
            <Stepper interactive value={step} onValueChange={setStep}>
                {steps.map(({ title, icon: Icon }, index) => (
                    <Step key={title}>
                        <StepRail>
                            <StepTrigger
                                aria-label={`Go to step ${index + 1}, ${title}`}
                                className="size-10 hover:ring-4 hover:ring-muted-light"
                            >
                                <Icon className="size-5" aria-hidden="true" />
                            </StepTrigger>
                            <StepSeparator />
                        </StepRail>
                        <StepContent>
                            <StepTitle>{title}</StepTitle>
                        </StepContent>
                    </Step>
                ))}
            </Stepper>

            {current && (
                <div
                    className="relative h-64 overflow-hidden rounded-xl"
                    aria-live="polite"
                >
                    <img
                        src={`${URLS.IMAGE_URLS.NATURE}/${current.picture}.webp`}
                        alt={current.alt}
                        className="size-full object-cover"
                    />
                    <div className="absolute inset-x-2 bottom-2 rounded-md bg-light p-3 text-dark">
                        <h3 className="text-sm font-semibold">
                            {current.title}
                        </h3>
                        <p className="text-sm">{current.text}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
