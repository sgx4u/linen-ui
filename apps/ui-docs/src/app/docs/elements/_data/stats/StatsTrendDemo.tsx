"use client";

import { type JSX, useState } from "react";
import {
    MinusIcon,
    PlusIcon,
    TrendingDownIcon,
    TrendingUpIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Stats,
    StatsHelper,
    StatsLabel,
    StatsTrend,
    StatsValue,
} from "@/components/ui/stats";

const settings = [
    { label: "Corners", saved: 8, value: 12, step: 2, max: 24 },
    { label: "Text size", saved: 16, value: 14, step: 1, max: 24 },
    { label: "Spacing", saved: 16, value: 16, step: 4, max: 48 },
];

export function StatsTrendDemo(): JSX.Element {
    const [values, setValues] = useState(settings.map(({ value }) => value));

    return (
        <div className="grid w-full max-w-2xl gap-4 desktop:grid-cols-3">
            {settings.map(({ label, saved, step, max }, index) => {
                const value = values[index]!;
                const change = value - saved;
                const setValue = (next: number): void =>
                    setValues(values.with(index, next));

                return (
                    <div
                        key={label}
                        className="flex items-end justify-between gap-2 rounded-xl border p-4 desktop:flex-col desktop:items-stretch desktop:gap-3"
                    >
                        <Stats aria-live="polite">
                            <StatsLabel>{label}</StatsLabel>
                            <div className="flex items-center gap-2">
                                <StatsValue className="tabular-nums">
                                    {value}px
                                </StatsValue>
                                {change === 0 ? (
                                    <StatsTrend trend="neutral" label="">
                                        <MinusIcon
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Same
                                    </StatsTrend>
                                ) : (
                                    <StatsTrend
                                        trend={change > 0 ? "up" : "down"}
                                    >
                                        {change > 0 ? (
                                            <TrendingUpIcon
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <TrendingDownIcon
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        )}
                                        {change > 0 && "+"}
                                        {change}
                                    </StatsTrend>
                                )}
                            </div>
                            <StatsHelper className="text-muted-foreground">
                                Saved: {saved}px
                            </StatsHelper>
                        </Stats>
                        <div className="flex gap-2 desktop:*:flex-1">
                            <Button
                                variant="outline"
                                size="icon"
                                aria-label={`Less ${label.toLowerCase()}`}
                                onClick={() =>
                                    setValue(Math.max(0, value - step))
                                }
                            >
                                <MinusIcon aria-hidden="true" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                aria-label={`More ${label.toLowerCase()}`}
                                onClick={() =>
                                    setValue(Math.min(max, value + step))
                                }
                            >
                                <PlusIcon aria-hidden="true" />
                            </Button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
