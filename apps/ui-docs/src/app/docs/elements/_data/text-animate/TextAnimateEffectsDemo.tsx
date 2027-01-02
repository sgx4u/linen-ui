import type { JSX } from "react";

import { TextAnimate } from "@/components/ui/text-animate";

const EFFECTS = ["fade", "rise", "drop", "blur", "zoom", "type"] as const;

export function TextAnimateEffectsDemo(): JSX.Element {
    return (
        <dl className="grid w-full max-w-2xl grid-cols-1 gap-6 mobile:grid-cols-2">
            {EFFECTS.map((effect) => (
                <div key={effect} className="space-y-1.5">
                    <dt className="text-sm text-muted-foreground">{effect}</dt>
                    <dd className="text-2xl font-semibold">
                        <TextAnimate
                            effect={effect}
                            text={["Read every file", "Change what you like"]}
                        />
                    </dd>
                </div>
            ))}
        </dl>
    );
}
