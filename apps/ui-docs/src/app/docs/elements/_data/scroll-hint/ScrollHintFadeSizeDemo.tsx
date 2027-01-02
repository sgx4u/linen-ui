import type { JSX } from "react";

import { ScrollHint } from "@/components/ui/scroll-hint";

const ELEMENTS = [
    "Avatar",
    "Badge",
    "Button",
    "Card",
    "Chart",
    "Dialog",
    "Field",
    "Grid",
    "Input",
    "Link",
    "Select",
    "Tabs",
    "Toast",
];

export function ScrollHintFadeSizeDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-lg grid-cols-3 gap-4">
            {(["xs", "md", "xl"] as const).map((fadeSize) => (
                <div key={fadeSize} className="space-y-1.5 text-center text-sm">
                    <p className="font-medium">{fadeSize}</p>
                    <ScrollHint
                        label={`Component list with the fade ${fadeSize}`}
                        fadeSize={fadeSize}
                        className="h-52 rounded-xl border"
                    >
                        <ul className="space-y-2 p-3 text-start">
                            {ELEMENTS.map((name) => (
                                <li key={name}>{name}</li>
                            ))}
                        </ul>
                    </ScrollHint>
                </div>
            ))}
        </div>
    );
}
