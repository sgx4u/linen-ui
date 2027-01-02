"use client";

import { type JSX, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    DirectionProvider,
    useDirection,
} from "@/components/ui/direction-provider";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const PICTURES = [
    { id: 84, name: "Bright soap colors" },
    { id: 81, name: "Lake at sunrise" },
    { id: 15, name: "Dark leaf with drops" },
];

/** Shows one picture at a time. The arrows point the way the page reads. */
function Pictures({
    previous,
    next,
}: {
    readonly previous: string;
    readonly next: string;
}): JSX.Element {
    const isRtl = useDirection() === "rtl";
    const [at, setAt] = useState(0);
    const picture = PICTURES[at]!;
    const Previous = isRtl ? ChevronRightIcon : ChevronLeftIcon;
    const Next = isRtl ? ChevronLeftIcon : ChevronRightIcon;

    return (
        <div className="relative overflow-hidden rounded-xl">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/${picture.id}.webp`}
                alt={picture.name}
                className="aspect-video w-full object-cover"
            />
            <span className="absolute inset-s-3 top-3 rounded-full bg-light px-2 py-0.5 text-xs font-medium text-dark tabular-nums">
                <bdi dir="ltr">
                    {at + 1} / {PICTURES.length}
                </bdi>
            </span>
            <div className="absolute inset-e-3 bottom-3 flex gap-2">
                <Button
                    size="icon-sm"
                    aria-label={previous}
                    focusableWhenDisabled
                    disabled={at === 0}
                    className="rounded-full bg-light text-dark hover:bg-light hover:brightness-95"
                    onClick={() => setAt(at - 1)}
                >
                    <Previous aria-hidden="true" />
                </Button>
                <Button
                    size="icon-sm"
                    aria-label={next}
                    focusableWhenDisabled
                    disabled={at === PICTURES.length - 1}
                    className="rounded-full bg-light text-dark hover:bg-light hover:brightness-95"
                    onClick={() => setAt(at + 1)}
                >
                    <Next aria-hidden="true" />
                </Button>
            </div>
        </div>
    );
}

export function DirectionProviderHookDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-4 mobile:grid-cols-2">
            <DirectionProvider dir="ltr">
                <Pictures previous="Previous picture" next="Next picture" />
            </DirectionProvider>
            <DirectionProvider dir="rtl">
                <Pictures previous="الصورة السابقة" next="الصورة التالية" />
            </DirectionProvider>
        </div>
    );
}
