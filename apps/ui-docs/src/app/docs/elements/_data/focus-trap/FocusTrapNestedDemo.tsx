"use client";

import { type JSX, useState } from "react";
import { PencilIcon, TrashIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FocusTrap } from "@/components/ui/focus-trap";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

type StepType = "closed" | "editing" | "asking";

export function FocusTrapNestedDemo(): JSX.Element {
    const [step, setStep] = useState<StepType>("closed");
    const [name, setName] = useState("Red rose");
    const [isEmpty, setIsEmpty] = useState(false);
    const isEditing = step !== "closed";
    const isAsking = step === "asking";

    return (
        <div className="flex w-full max-w-sm flex-col overflow-hidden rounded-xl border">
            {isEmpty ? (
                <div className="flex h-44 items-center justify-center bg-muted-accent">
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setIsEmpty(false)}
                    >
                        Put the picture back
                    </Button>
                </div>
            ) : (
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/122.webp`}
                    alt={name}
                    className="h-44 w-full object-cover"
                />
            )}
            {/* This button stays, so focus can come back to it. */}
            <div className="flex items-center justify-between gap-2 p-6">
                <p className="truncate text-sm font-semibold">{name}</p>
                <Button
                    size="sm"
                    variant="outline"
                    aria-expanded={isEditing}
                    onClick={() => setStep("editing")}
                >
                    <PencilIcon aria-hidden="true" />
                    Edit
                </Button>
            </div>
            {isEditing && (
                <FocusTrap
                    role="group"
                    aria-label="Edit the picture"
                    className="flex flex-col gap-3 border-bs p-6"
                    onKeyDown={(event) => {
                        if (event.key !== "Escape") return;

                        // Escape goes back one step at a time.
                        setStep(isAsking ? "editing" : "closed");
                    }}
                >
                    <div
                        className={cn(
                            "flex flex-col gap-3 transition-opacity",
                            isAsking && "opacity-40",
                        )}
                    >
                        <Input
                            label="Name"
                            name="picture-name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                        />
                        <div className="flex gap-2">
                            <Button size="sm" onClick={() => setStep("closed")}>
                                Done
                            </Button>
                            <Button
                                size="sm"
                                variant="danger-ghost"
                                disabled={isEmpty}
                                onClick={() => setStep("asking")}
                            >
                                <TrashIcon aria-hidden="true" />
                                Remove picture
                            </Button>
                        </div>
                    </div>
                    {isAsking && (
                        <FocusTrap
                            role="group"
                            aria-label="Remove this picture?"
                            className="rounded-xl bg-danger-accent p-3"
                        >
                            <p className="text-sm font-semibold">
                                Remove this picture?
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Tab now moves between these two buttons only.
                            </p>
                            <div className="mbs-3 flex gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setStep("editing")}
                                >
                                    Keep it
                                </Button>
                                <Button
                                    size="sm"
                                    variant="danger"
                                    onClick={() => {
                                        setIsEmpty(true);
                                        setStep("closed");
                                    }}
                                >
                                    Remove
                                </Button>
                            </div>
                        </FocusTrap>
                    )}
                </FocusTrap>
            )}
        </div>
    );
}
