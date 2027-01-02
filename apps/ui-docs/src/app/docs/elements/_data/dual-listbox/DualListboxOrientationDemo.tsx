"use client";

import { type JSX, useState } from "react";

import {
    DualListbox,
    DualListboxActions,
    DualListboxHeading,
    DualListboxList,
    DualListboxPanel,
} from "@/components/ui/dual-listbox";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { value: "71", label: "Hexagon over a city" },
    { value: "53", label: "Mossy forest floor" },
    { value: "93", label: "Tower in white" },
    { value: "74", label: "Half open laptop" },
    { value: "119", label: "Blue hydrangea" },
    { value: "42", label: "Seedling in the moss" },
    { value: "58", label: "Autumn path" },
    { value: "127", label: "Leaves with raindrops" },
];

export function DualListboxOrientationDemo(): JSX.Element {
    const [chosen, setChosen] = useState<readonly string[]>([
        "71",
        "53",
        "93",
        "119",
        "42",
        "58",
    ]);

    return (
        <div className="grid w-full max-w-2xl grid-cols-1 gap-6 mobile:grid-cols-2">
            <DualListbox
                label="Pictures of the gallery"
                options={PICTURES}
                value={chosen}
                onValueChange={setChosen}
                orientation="vertical"
            >
                <DualListboxPanel side="source">
                    <DualListboxHeading>Pictures</DualListboxHeading>
                    <DualListboxList label="Pictures" className="h-40" />
                </DualListboxPanel>
                <DualListboxActions />
                <DualListboxPanel side="destination">
                    <DualListboxHeading>In the gallery</DualListboxHeading>
                    <DualListboxList label="In the gallery" className="h-40" />
                </DualListboxPanel>
            </DualListbox>

            <ul className="grid grid-cols-2 content-start gap-6 rounded-xl bg-muted-accent p-4">
                {PICTURES.filter(({ value }) => chosen.includes(value)).map(
                    ({ value, label }) => (
                        <li key={value}>
                            <Image
                                src={`${URLS.IMAGE_URLS.NATURE}/${value}.webp`}
                                alt={label}
                                className="aspect-4/3 w-full rounded-md object-cover"
                            />
                        </li>
                    ),
                )}
                {chosen.length === 0 && (
                    <li className="col-span-2 py-6 text-center text-sm text-muted-foreground">
                        Add a picture to see it here.
                    </li>
                )}
            </ul>
        </div>
    );
}
