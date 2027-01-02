import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const PLACEMENTS = ["start", "center", "end", "between"] as const;

export function StackJustifyDemo(): JSX.Element {
    return (
        <Stack className="w-full max-w-md">
            {PLACEMENTS.map((justify) => (
                <Stack key={justify} gap="sm">
                    <Text variant="small">{justify}</Text>
                    <Stack
                        direction="row"
                        justify={justify}
                        gap="sm"
                        className="rounded-xl border bg-muted-accent p-3"
                    >
                        <Button variant="outline">Back</Button>
                        <Button>Next</Button>
                    </Stack>
                </Stack>
            ))}
        </Stack>
    );
}
