import type { JSX } from "react";

import { Background } from "@/components/ui/background";

const EFFECTS = [
    { effect: "silk", look: "Folds of satin" },
    { effect: "waves", look: "Hills of light along the bottom" },
    { effect: "ribbon", look: "Thin bands that turn" },
    { effect: "mesh", look: "Colors that melt into each other" },
    { effect: "aurora", look: "Curtains that sway" },
    { effect: "beams", look: "Rays from a corner" },
    { effect: "horizon", look: "A glow behind a round edge" },
] as const;

export function BackgroundEffectsDemo(): JSX.Element {
    return (
        <div className="grid w-full grid-cols-1 gap-4 tablet:grid-cols-2">
            {EFFECTS.map(({ effect, look }) => (
                <div
                    key={effect}
                    className="relative flex h-60 items-end overflow-hidden rounded-xl border p-6 tablet:last:col-span-2"
                >
                    <Background
                        variant="animated"
                        effect={effect}
                        className="absolute inset-0"
                    />
                    <div className="relative">
                        <p className="text-lg leading-6 font-semibold">
                            {effect}
                        </p>
                        <p className="text-sm">{look}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}
