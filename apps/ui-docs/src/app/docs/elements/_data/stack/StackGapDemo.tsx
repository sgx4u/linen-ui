import type { JSX } from "react";

import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const GAPS = ["none", "sm", "md", "lg", "xl"] as const;
const ITEMS = ["Button", "Card", "Tabs"];

export function StackGapDemo(): JSX.Element {
    return (
        <Stack direction="row" align="start" justify="center">
            {GAPS.map((gap) => (
                <Stack key={gap} gap="sm" align="center">
                    <Text variant="small">{gap}</Text>
                    <Stack
                        gap={gap}
                        className="rounded-xl border bg-muted-accent p-3"
                    >
                        {ITEMS.map((item) => (
                            <span
                                key={item}
                                className="rounded-md border bg-background px-3 py-2 text-center text-sm"
                            >
                                {item}
                            </span>
                        ))}
                    </Stack>
                </Stack>
            ))}
        </Stack>
    );
}
