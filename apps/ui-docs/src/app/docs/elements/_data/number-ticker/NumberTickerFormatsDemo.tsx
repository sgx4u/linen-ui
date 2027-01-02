"use client";

import { ShuffleIcon } from "lucide-react";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { NumberTicker } from "@/components/ui/number-ticker";

const FORMATS = [
    {
        name: "Currency",
        scale: 1,
        locale: "de",
        format: { style: "currency", currency: "EUR" },
    },
    {
        name: "Percent",
        scale: 0.0001,
        locale: "en",
        format: { style: "percent", minimumFractionDigits: 1 },
    },
    {
        name: "Compact",
        scale: 1000,
        locale: "en",
        format: { notation: "compact", minimumFractionDigits: 1 },
    },
    {
        name: "Unit",
        scale: 0.1,
        locale: "en",
        format: { style: "unit", unit: "kilometer", maximumFractionDigits: 0 },
    },
] as const;

const NUMBERS = [2350.5, 7412.25, 981.75, 5608.9];

export function NumberTickerFormatsDemo(): JSX.Element {
    const [turn, setTurn] = useState(0);
    const number = NUMBERS[turn % NUMBERS.length] ?? 0;

    return (
        <div className="flex flex-col items-center gap-6">
            <dl className="grid grid-cols-1 gap-6 mobile:grid-cols-2">
                {FORMATS.map(({ name, scale, locale, format }) => (
                    <div key={name}>
                        <dt className="text-sm text-muted-foreground">
                            {name}
                        </dt>
                        <dd className="text-2xl font-semibold">
                            <NumberTicker
                                value={number * scale}
                                locale={locale}
                                format={format}
                            />
                        </dd>
                    </div>
                ))}
            </dl>
            <Button
                variant="outline"
                size="sm"
                onClick={() => {
                    setTurn(turn + 1);
                }}
            >
                <ShuffleIcon aria-hidden="true" />
                Another number
            </Button>
        </div>
    );
}
