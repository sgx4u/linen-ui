import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Backdrop } from "@/components/ui/backdrop";
import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";

const VARIANTS = [
    { variant: "dark", label: "Dark" },
    { variant: "light", label: "Light" },
    { variant: "transparent", label: "Transparent" },
] as const;

export function BackdropVariantsDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-3xl gap-4 tablet:grid-cols-3">
            {VARIANTS.map(({ variant, label }) => (
                <div
                    key={variant}
                    className="relative isolate aspect-video overflow-hidden rounded-xl"
                >
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/107.webp`}
                        alt="A tall tower against pink clouds"
                        className="size-full object-cover"
                    />
                    {/* Covers half of the picture, to compare with the rest. */}
                    <Backdrop
                        variant={variant}
                        className="absolute start-1/2"
                    />
                    <Badge
                        size="lg"
                        className="absolute inset-0 z-60 m-auto size-fit bg-light text-dark"
                    >
                        {label}
                    </Badge>
                </div>
            ))}
        </div>
    );
}
