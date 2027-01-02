import type { JSX } from "react";

import { AutoScroller } from "@/components/ui/auto-scroller";
import { Text } from "@/components/ui/text";

const GAPS = ["xs", "sm", "md", "lg", "xl"] as const;

const FILES = [
    { name: "button.tsx", size: "6 KB" },
    { name: "card.tsx", size: "3 KB" },
    { name: "carousel.tsx", size: "14 KB" },
    { name: "chart.tsx", size: "18 KB" },
    { name: "checkbox.tsx", size: "4 KB" },
    { name: "dialog.tsx", size: "9 KB" },
    { name: "drawer.tsx", size: "8 KB" },
    { name: "input.tsx", size: "5 KB" },
    { name: "select.tsx", size: "12 KB" },
];

export function AutoScrollerScrollbarGapDemo(): JSX.Element {
    return (
        <div className="flex w-full max-w-3xl flex-wrap justify-center gap-4">
            {GAPS.map((gap) => (
                <div
                    key={gap}
                    className="flex w-full max-w-60 flex-col gap-1.5"
                >
                    <Text variant="small">{gap}</Text>
                    <div className="h-48 rounded-xl border p-6">
                        <AutoScroller
                            label={`Files, gap ${gap}`}
                            follow={false}
                            buttonLabel="Go to the last file"
                            scrollbarGap={gap}
                        >
                            <ul className="flex flex-col gap-2 text-sm">
                                {FILES.map(({ name, size }) => (
                                    <li
                                        key={name}
                                        className="flex justify-between gap-2 rounded-md bg-muted-accent px-3 py-2"
                                    >
                                        {name}
                                        <span className="text-muted-foreground">
                                            {size}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </AutoScroller>
                    </div>
                </div>
            ))}
        </div>
    );
}
