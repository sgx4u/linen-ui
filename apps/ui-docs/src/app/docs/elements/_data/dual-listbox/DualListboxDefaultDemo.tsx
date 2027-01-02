"use client";

import { type JSX, type ReactNode, useState } from "react";

import {
    DualListbox,
    DualListboxActions,
    DualListboxHeading,
    DualListboxList,
    DualListboxPanel,
} from "@/components/ui/dual-listbox";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

/** The sections of a page, from top to bottom, each with a small drawing. */
const SECTIONS: { value: string; label: string; drawing: ReactNode }[] = [
    {
        value: "header",
        label: "Header",
        drawing: (
            <div className="flex items-center gap-1.5">
                <span className="size-3 rounded-full bg-primary" />
                <span className="ms-auto h-1 w-4 rounded-full bg-muted" />
                <span className="h-1 w-4 rounded-full bg-muted" />
                <span className="h-1 w-4 rounded-full bg-muted" />
            </div>
        ),
    },
    {
        value: "cover",
        label: "Cover picture",
        drawing: (
            <div className="relative h-20 overflow-hidden rounded-md">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/114.webp`}
                    alt=""
                    className="size-full object-cover"
                />
                <div className="absolute inset-0 flex flex-col justify-end gap-1 bg-linear-to-t from-dark to-transparent p-2">
                    <span className="h-1.5 w-20 rounded-full bg-light" />
                    <span className="h-1 w-12 rounded-full bg-light" />
                </div>
            </div>
        ),
    },
    {
        value: "features",
        label: "Features",
        drawing: (
            <div className="grid grid-cols-3 gap-1.5">
                {["one", "two", "three"].map((name) => (
                    <div
                        key={name}
                        className="space-y-1 rounded-md bg-muted-accent p-1.5"
                    >
                        <span className="block size-2.5 rounded-[calc(var(--radius-md)/2)] bg-secondary" />
                        <span className="block h-1 rounded-full bg-muted" />
                    </div>
                ))}
            </div>
        ),
    },
    {
        value: "gallery",
        label: "Gallery",
        drawing: (
            <div className="grid grid-cols-4 gap-1.5">
                {[31, 116, 96, 39].map((picture) => (
                    <Image
                        key={picture}
                        src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                        alt=""
                        className="h-8 w-full rounded-md object-cover"
                    />
                ))}
            </div>
        ),
    },
    {
        value: "questions",
        label: "Questions",
        drawing: (
            <div className="space-y-1.5">
                <span className="block h-2.5 rounded-[calc(var(--radius-md)/2)] border" />
                <span className="block h-2.5 rounded-[calc(var(--radius-md)/2)] border" />
            </div>
        ),
    },
    {
        value: "newsletter",
        label: "Newsletter",
        drawing: (
            <div className="flex gap-1.5">
                <span className="h-4 flex-1 rounded-[calc(var(--radius-md)/2)] border" />
                <span className="h-4 w-8 rounded-[calc(var(--radius-md)/2)] bg-primary" />
            </div>
        ),
    },
    {
        value: "footer",
        label: "Footer",
        drawing: (
            <div className="flex justify-between rounded-md bg-muted-light p-1.5">
                <span className="h-1 w-8 rounded-full bg-muted" />
                <span className="h-1 w-5 rounded-full bg-muted" />
            </div>
        ),
    },
];

export function DualListboxDefaultDemo(): JSX.Element {
    const [chosen, setChosen] = useState<readonly string[]>([
        "header",
        "cover",
        "gallery",
        "footer",
    ]);
    const sections = SECTIONS.filter(({ value }) => chosen.includes(value));

    return (
        <div className="grid w-full max-w-3xl grid-cols-1 gap-6 tablet:grid-cols-[1fr_13rem]">
            <DualListbox
                label="Sections of your page"
                options={SECTIONS}
                value={chosen}
                onValueChange={setChosen}
            >
                <DualListboxPanel side="source">
                    <DualListboxHeading>Sections</DualListboxHeading>
                    <DualListboxList
                        label="Sections"
                        className="h-40 tablet:h-72"
                    />
                </DualListboxPanel>
                <DualListboxActions />
                <DualListboxPanel side="destination">
                    <DualListboxHeading>Your page</DualListboxHeading>
                    <DualListboxList
                        label="Your page"
                        className="h-40 tablet:h-72"
                    />
                </DualListboxPanel>
            </DualListbox>

            <div className="flex flex-col gap-1.5">
                <p className="text-sm font-medium">Preview</p>
                <div
                    aria-hidden="true"
                    className="h-72 space-y-2 overflow-hidden rounded-xl border p-3 shadow-sm"
                >
                    {sections.map(({ value, drawing }) => (
                        <div
                            key={value}
                            className="transition duration-300 motion-reduce:transition-none starting:-translate-y-2 starting:opacity-0"
                        >
                            {drawing}
                        </div>
                    ))}
                    {sections.length === 0 && (
                        <p className="flex h-full items-center justify-center text-center text-xs text-muted-foreground">
                            Add a section to start your page.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
