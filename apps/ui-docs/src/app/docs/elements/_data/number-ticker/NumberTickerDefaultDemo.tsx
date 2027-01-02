"use client";

import { type JSX, useState } from "react";

import { NumberTicker } from "@/components/ui/number-ticker";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

export function NumberTickerDefaultDemo(): JSX.Element {
    const [pages, setPages] = useState(12);
    const [isTranslated, setIsTranslated] = useState(false);

    return (
        <div className="w-full max-w-sm space-y-6 rounded-xl border bg-card p-6">
            <div>
                <p className="text-sm text-muted-foreground">
                    Pages to write,{" "}
                    {isTranslated ? "in two languages" : "in one language"}
                </p>
                <NumberTicker
                    value={pages * (isTranslated ? 2 : 1)}
                    className="text-2xl font-semibold"
                />
            </div>
            <Slider
                label="Pages in your docs"
                min={1}
                max={150}
                value={pages}
                showValue
                className="mt-8"
                onValueChange={(next) => {
                    setPages(next as number);
                }}
            />
            <Switch
                label="Also in Arabic"
                checked={isTranslated}
                onCheckedChange={setIsTranslated}
            />
        </div>
    );
}
