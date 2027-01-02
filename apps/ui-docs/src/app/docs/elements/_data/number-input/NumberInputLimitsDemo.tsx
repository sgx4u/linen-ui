"use client";

import { type JSX, useState } from "react";

import { NumberInput } from "@/components/ui/number-input";
import { Text } from "@/components/ui/text";

export function NumberInputLimitsDemo(): JSX.Element {
    const [pages, setPages] = useState<number | null>(8);

    return (
        <div className="flex w-full max-w-56 flex-col gap-1.5">
            <NumberInput
                label="Pages in the sidebar"
                controls="split"
                min={1}
                max={10}
                value={pages}
                onValueChange={setPages}
            />
            <Text variant="small" color="muted">
                From 1 to 10. Home and End go to the limits.
            </Text>
        </div>
    );
}
