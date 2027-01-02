"use client";

import { type JSX, useState } from "react";

import {
    Alert,
    AlertContent,
    AlertDescription,
    AlertIcon,
    AlertTitle,
} from "@/components/ui/alert";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const STATUSES = ["info", "success", "warn", "danger"] as const;

const VARIANTS = [
    { variant: "outline", text: "A plain box. Only the icon has the color." },
    { variant: "tinted", text: "The color is behind the whole message." },
    { variant: "bar", text: "The color runs along the start of the box." },
] as const;

export function AlertVariantsDemo(): JSX.Element {
    const [status, setStatus] = useState<(typeof STATUSES)[number]>("info");

    return (
        <div className="flex w-full max-w-lg flex-col items-center gap-6">
            <ToggleGroup
                label="Status"
                size="sm"
                value={[status]}
                onValueChange={(value) => {
                    const next = STATUSES.find((name) => name === value[0]);
                    if (next !== undefined) setStatus(next);
                }}
            >
                {STATUSES.map((name) => (
                    <ToggleGroupItem
                        key={name}
                        value={name}
                        className="capitalize"
                    >
                        {name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <div className="grid w-full gap-4">
                {VARIANTS.map(({ variant, text }) => (
                    <Alert
                        key={variant}
                        status={status}
                        variant={variant}
                        role="note"
                    >
                        <AlertIcon />
                        <AlertContent>
                            <AlertTitle className="capitalize">
                                {variant}
                            </AlertTitle>
                            <AlertDescription>{text}</AlertDescription>
                        </AlertContent>
                    </Alert>
                ))}
            </div>
        </div>
    );
}
