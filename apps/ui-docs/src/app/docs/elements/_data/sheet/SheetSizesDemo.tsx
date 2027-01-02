import type { JSX } from "react";
import Link from "next/link";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import {
    DialogClose,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Sheet, SheetContent } from "@/components/ui/sheet";

const SIZES = [
    { size: "xs", width: "Up to 256px wide" },
    { size: "sm", width: "Up to 320px wide" },
    { size: "md", width: "Up to 416px wide" },
    { size: "lg", width: "Up to 576px wide" },
    { size: "xl", width: "Up to 768px wide" },
    { size: "fit", width: "As wide as its content" },
    { size: "full", width: "As wide as the window" },
] as const;

const PICTURES = [
    { id: 71, alt: "A hexagon drawn over a gray city" },
    { id: 131, alt: "City lights through a wet window" },
    { id: 28, alt: "A butterfly on orange marigolds" },
];

const DETAILS = [
    ["Mood", "Calm"],
    ["Main color", "Blue"],
    ["Second color", "Yellow"],
    ["Good for", "A top banner"],
    ["Size", "800 × 450"],
    ["Format", "WebP"],
];

export function SheetSizesDemo(): JSX.Element {
    return (
        <div className="grid grid-cols-4 gap-2 tablet:flex">
            {SIZES.map(({ size, width }) => (
                <Sheet key={size}>
                    <DialogTrigger variant="outline" className="px-3">
                        {size}
                    </DialogTrigger>
                    <SheetContent
                        size={size}
                        padding="none"
                        className="flex-col open:flex"
                    >
                        <header className="relative border-b p-6 pe-14">
                            <DialogTitle>Size {size}</DialogTitle>
                            <DialogDescription>{width}</DialogDescription>
                            <DialogClose
                                variant="ghost"
                                size="icon-sm"
                                className="absolute inset-e-3 top-3"
                            />
                        </header>

                        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-6">
                            <p className="max-w-prose text-sm">
                                A picture for the top of your page, with its
                                details.
                            </p>
                            {/* Wide Sheets put the two parts side by side. */}
                            <div className="@container">
                                <div className="grid gap-6 @2xl:grid-cols-[3fr_2fr]">
                                    <div className="space-y-4">
                                        <img
                                            src={`${URLS.IMAGE_URLS.NATURE}/81.webp`}
                                            alt="A deer by a mountain lake at sunrise"
                                            className="aspect-video w-full rounded-xl object-cover"
                                        />
                                        <ul className="grid grid-cols-3 gap-4">
                                            {PICTURES.map(({ id, alt }) => (
                                                <li key={id}>
                                                    <img
                                                        src={`${URLS.IMAGE_URLS.NATURE}/${id}.webp`}
                                                        alt={alt}
                                                        className="aspect-video w-full rounded-md object-cover"
                                                    />
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="space-y-3 text-sm">
                                        <div>
                                            <h3 className="font-semibold">
                                                Mountain lake
                                            </h3>
                                            <p className="text-muted-foreground">
                                                The sky at the top is quiet, so
                                                a title stays easy to read on
                                                it.
                                            </p>
                                        </div>
                                        <dl className="divide-y divide-border border-y">
                                            {DETAILS.map(([name, value]) => (
                                                <div
                                                    key={name}
                                                    className="flex justify-between gap-2 py-2"
                                                >
                                                    <dt className="text-muted-foreground">
                                                        {name}
                                                    </dt>
                                                    <dd className="text-end font-medium">
                                                        {value}
                                                    </dd>
                                                </div>
                                            ))}
                                        </dl>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <footer className="flex flex-wrap gap-2 border-t p-6 *:flex-1">
                            <Button asChild variant="outline">
                                <Link href="/docs/elements/image">
                                    Image docs
                                </Link>
                            </Button>
                            <DialogClose>Use it</DialogClose>
                        </footer>
                    </SheetContent>
                </Sheet>
            ))}
        </div>
    );
}
