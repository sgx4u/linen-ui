"use client";

import { type JSX, useState } from "react";

import { DataTable, useDataTable } from "@/components/ui/data-table";
import { Image } from "@/components/ui/image";
import { Text } from "@/components/ui/text";
import { URLS } from "@/constants/url.constant";

const pictures = [
    { picture: 12, name: "Round green leaves", size: 45 },
    { picture: 5, name: "Pink buds in the rain", size: 12 },
    { picture: 75, name: "Painted portrait", size: 92 },
    { picture: 94, name: "Tower in the mist", size: 4 },
    { picture: 132, name: "Sun above the clouds", size: 12 },
    { picture: 139, name: "White flowers in the sun", size: 30 },
    { picture: 118, name: "White hydrangeas", size: 23 },
    { picture: 34, name: "Pink garden roses", size: 35 },
    { picture: 41, name: "Wet fern", size: 46 },
    { picture: 60, name: "Tall tree", size: 89 },
    { picture: 95, name: "Office towers", size: 76 },
    { picture: 27, name: "Green bud", size: 16 },
    { picture: 111, name: "Closing laptop", size: 13 },
    { picture: 8, name: "White and red roses", size: 12 },
    { picture: 76, name: "White speaker", size: 13 },
];

export function DataTableInfiniteScrollAutoDemo(): JSX.Element {
    const [count, setCount] = useState(5);
    const [isLoading, setIsLoading] = useState(false);
    const hasMore = count < pictures.length;
    const table = useDataTable({
        rows: pictures.slice(0, count),
        idOf: (picture) => picture.name,
        columns: [
            {
                id: "name",
                header: "Picture",
                draw: ({ picture, name }) => (
                    <span className="flex items-center gap-1.5 font-medium">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                            alt=""
                            className="h-10 w-16 shrink-0 rounded-md object-cover"
                        />
                        {name}
                    </span>
                ),
            },
            {
                id: "size",
                header: "Size",
                text: (picture) => `${picture.size} KB`,
                alignEnd: true,
            },
        ],
    });

    /** Waits as a request would, then shows five more rows. */
    const loadMore = (): void => {
        setIsLoading(true);
        window.setTimeout(() => {
            setCount((now) => now + 5);
            setIsLoading(false);
        }, 400);
    };

    return (
        <div className="flex w-full flex-col gap-3">
            <DataTable
                table={table}
                caption="Pictures you can use"
                height={288}
                loading={isLoading}
                onEndReached={hasMore ? loadMore : undefined}
            />
            <Text variant="small">
                {table.rows.length} of {pictures.length} pictures
            </Text>
        </div>
    );
}
