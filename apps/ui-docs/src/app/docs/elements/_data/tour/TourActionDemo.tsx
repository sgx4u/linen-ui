"use client";

import { CompassIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
    Tour,
    TourActions,
    TourBody,
    TourContent,
    TourDescription,
    TourNext,
    TourPrevious,
    TourProgress,
    TourTitle,
    type TourStepType,
} from "@/components/ui/tour";

const SETTINGS = [
    {
        id: "tour-action-save",
        name: "Save by itself",
        text: "Keeps your work while you type.",
    },
    {
        id: "tour-action-notes",
        name: "Release notes",
        text: "Shows what changed after an update.",
    },
];

const STEPS: readonly TourStepType[] = SETTINGS.map(({ id, name }) => ({
    target: `#${id}`,
    title: name,
    content: "Turn it on to go to the next step.",
}));

export function TourActionDemo(): JSX.Element {
    const [open, setOpen] = useState(false);
    const [step, setStep] = useState(0);
    const [chosen, setChosen] = useState<readonly string[]>([]);
    const isDone = chosen.includes(SETTINGS[step]?.id ?? "");

    return (
        <div className="mx-auto grid w-full max-w-sm justify-items-center gap-3">
            <div className="w-full divide-y divide-border">
                {SETTINGS.map(({ id, name, text }) => (
                    <div
                        key={id}
                        id={id}
                        className="flex items-center gap-2 px-2 py-3"
                    >
                        <div className="flex-1">
                            <p className="text-sm font-medium">{name}</p>
                            <p className="text-xs text-muted-foreground">
                                {text}
                            </p>
                        </div>
                        <Switch
                            aria-label={name}
                            checked={chosen.includes(id)}
                            onCheckedChange={(checked) => {
                                setChosen(
                                    checked
                                        ? [...chosen, id]
                                        : chosen.filter((one) => one !== id),
                                );
                            }}
                        />
                    </div>
                ))}
            </div>
            <Button
                variant="outline"
                onClick={() => {
                    setChosen([]);
                    setStep(0);
                    setOpen(true);
                }}
            >
                <CompassIcon aria-hidden="true" />
                Set it up with me
            </Button>

            <Tour
                steps={STEPS}
                open={open}
                onOpenChange={setOpen}
                step={step}
                onStepChange={setStep}
            >
                <TourContent>
                    <TourBody>
                        <TourProgress />
                        <TourTitle />
                        <TourDescription>
                            {isDone ? "Great, it is on." : undefined}
                        </TourDescription>
                    </TourBody>
                    <TourActions>
                        <TourNext disabled={!isDone} focusableWhenDisabled />
                        <TourPrevious />
                    </TourActions>
                </TourContent>
            </Tour>
        </div>
    );
}
