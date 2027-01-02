"use client";

import { type JSX, useState } from "react";
import {
    ClockIcon,
    LetterTextIcon,
    RulerIcon,
    WholeWordIcon,
} from "lucide-react";

import {
    Stats,
    StatsHelper,
    StatsLabel,
    StatsValue,
} from "@/components/ui/stats";
import { Textarea } from "@/components/ui/textarea";

const start = "Add a component and it is yours. The file lives in your project, so you can read it, change it and keep it. Set your colors and corners once, and every component follows them.";

export function StatsDefaultDemo(): JSX.Element {
    const [text, setText] = useState(start);

    const words = text.match(/[\p{L}\p{N}'’-]+/gu) ?? [];
    const sentences = text.match(/[^.!?]+[.!?]*/g)?.filter((s) => s.trim());
    const longest = words.reduce(
        (best, word) => (word.length > best.length ? word : best),
        "",
    );

    const stats = [
        {
            label: "Words",
            value: words.length,
            helper: `Sentences: ${sentences?.length ?? 0}`,
            icon: WholeWordIcon,
        },
        {
            label: "Characters",
            value: text.length,
            helper: `Letters: ${text.match(/\p{L}/gu)?.length ?? 0}`,
            icon: LetterTextIcon,
        },
        {
            label: "Reading time",
            value: `${Math.ceil((words.length / 200) * 60)}s`,
            helper: "200 a minute",
            icon: ClockIcon,
        },
        {
            label: "Longest word",
            value: longest.length,
            helper: longest || "No words yet",
            icon: RulerIcon,
        },
    ];

    return (
        <div className="w-full max-w-3xl space-y-6">
            <div className="grid grid-cols-2 gap-4 desktop:grid-cols-4">
                {stats.map(({ label, value, helper, icon: Icon }) => (
                    <Stats key={label} className="rounded-xl border p-4">
                        <div className="flex items-center justify-between gap-2">
                            <StatsLabel>{label}</StatsLabel>
                            <Icon
                                className="size-4 shrink-0 text-muted-foreground max-mobile:hidden"
                                aria-hidden="true"
                            />
                        </div>
                        <StatsValue className="tabular-nums">
                            {value}
                        </StatsValue>
                        <StatsHelper className="truncate text-muted-foreground">
                            {helper}
                        </StatsHelper>
                    </Stats>
                ))}
            </div>
            <Textarea
                label="Write something"
                rows={4}
                value={text}
                onChange={(event) => setText(event.target.value)}
            />
        </div>
    );
}
