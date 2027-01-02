"use client";

import { type JSX, useState } from "react";

import { URLS } from "@/constants/url.constant";

import { Slider } from "@/components/ui/slider";

const corners = [
    { name: "Top left", short: "TL" },
    { name: "Top right", short: "TR" },
    { name: "Bottom right", short: "BR" },
    { name: "Bottom left", short: "BL" },
];

const starts = [64, 16, 64, 16];

export function SliderVerticalDemo(): JSX.Element {
    const [sizes, setSizes] = useState(starts);

    return (
        <div className="flex flex-col items-center gap-6 mobile:flex-row">
            <img
                src={`${URLS.IMAGE_URLS.NATURE}/1.webp`}
                alt="Purple and gold swirls of paint"
                className="h-48 w-64 object-cover"
                style={{
                    borderRadius: sizes.map((size) => `${size}px`).join(" "),
                }}
            />
            <div className="flex gap-4">
                {corners.map(({ name, short }, index) => (
                    <div
                        key={name}
                        className="flex w-8 flex-col items-center gap-1.5 text-xs"
                    >
                        <span className="tabular-nums" aria-hidden="true">
                            {sizes[index]}
                        </span>
                        <Slider
                            orientation="vertical"
                            label={`${name} corner`}
                            labelHidden
                            max={96}
                            value={sizes[index]}
                            defaultValue={starts[index]}
                            resetOnDoubleClick
                            valueText={(value) => `${value} pixels`}
                            onValueChange={(value) =>
                                setSizes(sizes.with(index, value as number))
                            }
                        />
                        <span
                            className="text-muted-foreground"
                            aria-hidden="true"
                        >
                            {short}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
