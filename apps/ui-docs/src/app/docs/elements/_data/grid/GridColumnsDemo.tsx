"use client";

import { type JSX, useState } from "react";

import { Grid, type GridPropsType } from "@/components/ui/grid";
import { Image } from "@/components/ui/image";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { URLS } from "@/constants/url.constant";
import { cn } from "linen-ui";

const COLUMNS = ["1", "2", "3", "4"] as const;
const GAPS = ["sm", "md", "lg"] as const;
const FILES = [
    "23.webp",
    "118.webp",
    "105.webp",
    "122.webp",
    "107.webp",
    "109.webp",
    "99.webp",
    "33.webp",
];

export function GridColumnsDemo(): JSX.Element {
    const [columns, setColumns] =
        useState<NonNullable<GridPropsType["columns"]>>("4");
    const [gap, setGap] = useState<NonNullable<GridPropsType["gap"]>>("md");

    return (
        <div className="flex w-full max-w-3xl flex-col gap-6">
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm">
                <div className="flex items-center gap-1.5">
                    <span aria-hidden="true">Columns</span>
                    <ToggleGroup
                        label="Columns"
                        size="sm"
                        value={[columns]}
                        onValueChange={([next]) => {
                            const chosen = COLUMNS.find((one) => one === next);
                            if (chosen !== undefined) setColumns(chosen);
                        }}
                    >
                        {COLUMNS.map((name) => (
                            <ToggleGroupItem key={name} value={name}>
                                {name}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>
                <div className="flex items-center gap-1.5">
                    <span aria-hidden="true">Gap</span>
                    <ToggleGroup
                        label="Gap"
                        size="sm"
                        value={[gap]}
                        onValueChange={([next]) => {
                            const chosen = GAPS.find((one) => one === next);
                            if (chosen !== undefined) setGap(chosen);
                        }}
                    >
                        {GAPS.map((name) => (
                            <ToggleGroupItem key={name} value={name}>
                                {name}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>
            </div>
            <Grid columns={columns} gap={gap}>
                {FILES.slice(0, Number(columns) * 2).map((file) => (
                    <Image
                        key={file}
                        src={`${URLS.IMAGE_URLS.NATURE}/${file}`}
                        alt=""
                        className={cn(
                            "w-full rounded-md object-cover",
                            columns === "1" ? "h-24" : "h-28",
                        )}
                    />
                ))}
            </Grid>
        </div>
    );
}
