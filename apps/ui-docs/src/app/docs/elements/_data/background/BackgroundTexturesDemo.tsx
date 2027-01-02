import type { JSX } from "react";

import { Background } from "@/components/ui/background";

const TEXTURES = [
    "smooth",
    "grain",
    "watercolor",
    "brushed",
    "dots",
    "lines",
] as const;

export function BackgroundTexturesDemo(): JSX.Element {
    return (
        <div className="grid w-full grid-cols-2 gap-4">
            {TEXTURES.map((texture) => (
                <div
                    key={texture}
                    className="relative flex h-40 items-end overflow-hidden rounded-xl border p-4 mobile:h-60 mobile:p-6"
                >
                    <Background
                        variant="static"
                        className="absolute inset-0"
                        texture={texture}
                        colors={["bg-tone-10-light", "bg-tone-9-light"]}
                        itemShapes={["crescent", "petal"]}
                        itemPositions={[
                            "-right-[5%] -bottom-1/4 h-[130%] w-4/5",
                            "-top-1/3 -left-[12%] h-3/5 w-1/2",
                        ]}
                    />
                    <p className="relative text-lg leading-6 font-semibold">
                        {texture}
                    </p>
                </div>
            ))}
        </div>
    );
}
