import type { JSX } from "react";

import { Background } from "@/components/ui/background";

const VARIANTS = [
    { variant: "bg-gradient", look: "Three colors that flow into the next" },
    { variant: "pulse", look: "Blurred circles that glow" },
    { variant: "static", look: "Blurred shapes that stand still" },
    { variant: "animated", look: "An effect that moves" },
] as const;

export function BackgroundVariantsDemo(): JSX.Element {
    return (
        <div className="grid w-full grid-cols-1 gap-4 tablet:grid-cols-2">
            {VARIANTS.map(({ variant, look }) => (
                <div
                    key={variant}
                    className="relative flex h-72 items-end overflow-hidden rounded-xl border p-6"
                >
                    <Background
                        variant={variant}
                        className="absolute inset-0"
                    />
                    <div className="relative">
                        <p className="text-lg leading-6 font-semibold">
                            {variant}
                        </p>
                        <p className="text-sm">{look}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}
