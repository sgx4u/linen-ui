"use client";

import { type JSX, useState } from "react";

import { FieldModule } from "@/components/ui/field-module";
import { NumberTicker } from "@/components/ui/number-ticker";
import { Stats, StatsLabel, StatsValue } from "@/components/ui/stats";
import { Textarea } from "@/components/ui/textarea";

const START = "Add an element and it is yours. Read it, change it and keep it.";

export function NumberTickerStatsDemo(): JSX.Element {
    const [text, setText] = useState(START);
    const metrics = [
        ["Characters", text.length],
        ["Words", text.match(/\S+/g)?.length ?? 0],
        ["Sentences", text.match(/[^.!?]+[.!?]+/g)?.length ?? 0],
    ] as const;

    return (
        <div className="w-full max-w-lg space-y-6">
            <div className="grid grid-cols-3 gap-4 text-center">
                {metrics.map(([label, value]) => (
                    <Stats key={label}>
                        <StatsValue>
                            <NumberTicker value={value} />
                        </StatsValue>
                        <StatsLabel>{label}</StatsLabel>
                    </Stats>
                ))}
            </div>
            <FieldModule label="Your text">
                <Textarea
                    value={text}
                    rows={3}
                    onChange={(event) => {
                        setText(event.target.value);
                    }}
                />
            </FieldModule>
        </div>
    );
}
