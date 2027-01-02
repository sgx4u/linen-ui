"use client";

import { type JSX, useState } from "react";

import { Message, MessageBody, MessageContent } from "@/components/ui/message";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const RADII = [
    { value: "none", label: "Boxy" },
    { value: "md", label: "Default" },
    { value: "2xl", label: "Round" },
] as const;

export function MessageRadiusDemo(): JSX.Element {
    const [radius, setRadius] =
        useState<(typeof RADII)[number]["value"]>("2xl");

    return (
        <div className="flex w-full max-w-lg flex-col items-center gap-6">
            <div className="flex w-full flex-col gap-4">
                <Message>
                    <MessageBody>
                        <MessageContent variant="secondary" radius={radius}>
                            How round should the bubbles be?
                        </MessageContent>
                        <MessageContent variant="secondary" radius={radius}>
                            The rest of the page has soft corners.
                        </MessageContent>
                    </MessageBody>
                </Message>
                <Message align="end">
                    <MessageBody>
                        <MessageContent radius={radius}>
                            Then keep them the same as the cards.
                        </MessageContent>
                    </MessageBody>
                </Message>
            </div>
            <ToggleGroup
                label="Radius of the bubbles"
                value={[radius]}
                onValueChange={([next]) => {
                    const found = RADII.find(({ value }) => value === next);
                    if (found !== undefined) setRadius(found.value);
                }}
            >
                {RADII.map(({ value, label }) => (
                    <ToggleGroupItem key={value} value={value} size="md">
                        {label}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
        </div>
    );
}
