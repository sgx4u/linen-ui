"use client";

import { type JSX, type ReactNode, useState } from "react";
import { RotateCcwIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { Slot } from "@/components/ui/slot";

/** Closes the panel, whatever the button inside does on its own. */
function CloseOnPress({
    onClose,
    children,
}: {
    onClose: () => void;
    children: ReactNode;
}): JSX.Element {
    return <Slot onClick={onClose}>{children}</Slot>;
}

export function SlotEventsDemo(): JSX.Element {
    const [open, setOpen] = useState(true);
    const [steps, setSteps] = useState<Array<string>>([]);

    const addStep = (step: string): void => setSteps((all) => [...all, step]);
    const close = (): void => {
        setOpen(false);
        addStep("The Slot closed the panel");
    };

    return (
        <div className="grid w-full max-w-2xl items-center gap-6 tablet:grid-cols-2">
            <div className="flex min-h-64 items-center justify-center rounded-xl border">
                {open ? (
                    <div className="w-full space-y-3 p-6">
                        <img
                            src={`${URLS.IMAGE_URLS.NATURE}/53.webp`}
                            alt="Green moss on the forest floor"
                            className="h-28 w-full rounded-md object-cover"
                        />
                        <div className="text-sm">
                            <p className="font-semibold">Save this theme?</p>
                            <p className="text-muted-foreground">
                                It has your colors and corners.
                            </p>
                        </div>
                        <div className="flex gap-2 *:flex-1">
                            <CloseOnPress onClose={close}>
                                <Button
                                    variant="outline"
                                    onClick={() =>
                                        addStep("The button kept the old theme")
                                    }
                                >
                                    Keep old
                                </Button>
                            </CloseOnPress>
                            <CloseOnPress onClose={close}>
                                <Button
                                    onClick={() =>
                                        addStep("The button saved the theme")
                                    }
                                >
                                    Save
                                </Button>
                            </CloseOnPress>
                        </div>
                    </div>
                ) : (
                    <Button
                        variant="outline"
                        onClick={() => {
                            setOpen(true);
                            setSteps([]);
                        }}
                    >
                        <RotateCcwIcon aria-hidden="true" />
                        Open again
                    </Button>
                )}
            </div>
            <div className="min-h-28 space-y-3 text-sm" aria-live="polite">
                <p className="text-sm font-semibold">What ran</p>
                {steps.length > 0 ? (
                    <ol className="space-y-2">
                        {steps.map((step, index) => (
                            <li key={step} className="flex items-center gap-2">
                                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground tabular-nums">
                                    {index + 1}
                                </span>
                                {step}
                            </li>
                        ))}
                    </ol>
                ) : (
                    <p className="text-muted-foreground">
                        Press a button. Its own event runs first, then the one
                        of the Slot.
                    </p>
                )}
            </div>
        </div>
    );
}
