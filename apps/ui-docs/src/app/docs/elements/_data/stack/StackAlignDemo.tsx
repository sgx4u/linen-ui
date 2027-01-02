import type { JSX } from "react";

import { Grid } from "@/components/ui/grid";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const ALIGNMENTS = ["stretch", "start", "center", "end"] as const;
const ITEMS = ["Card", "Dropdown Menu", "Tabs"];

export function StackAlignDemo(): JSX.Element {
    return (
        <Grid columns="2" className="w-full max-w-xl">
            {ALIGNMENTS.map((align) => (
                <Stack key={align} gap="sm">
                    <Text variant="small">{align}</Text>
                    <Stack
                        align={align}
                        gap="sm"
                        className="rounded-xl border bg-muted-accent p-3"
                    >
                        {ITEMS.map((item) => (
                            <span
                                key={item}
                                className="rounded-md border bg-background px-3 py-2 text-sm"
                            >
                                {item}
                            </span>
                        ))}
                    </Stack>
                </Stack>
            ))}
        </Grid>
    );
}
