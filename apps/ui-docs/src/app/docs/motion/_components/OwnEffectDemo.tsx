"use client";

import type { JSX } from "react";
import { beam } from "linen-ui/effects/beam";
import { spotlight } from "linen-ui/effects/spotlight";
import { useEffects } from "linen-ui/react";

const byName = { beam, spotlight };

export function OwnEffectDemo(): JSX.Element {
    const ref = useEffects<keyof typeof byName, HTMLDivElement>({
        effects: ["beam", "spotlight"],
        byName,
        ref: undefined,
    });

    return (
        <div
            ref={ref}
            className="w-full max-w-sm rounded-xl border bg-card p-6"
        >
            <p className="text-lg leading-6 font-semibold">A box of your own</p>
            <p className="text-sm text-muted-foreground">
                It is a plain div with two effects of the library.
            </p>
        </div>
    );
}
