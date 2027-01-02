import type { JSX } from "react";

import { Indicators } from "@/components/ui/indicators";

const FIELDS = [
    { name: "Title", color: undefined },
    { name: "Author", color: "text-warn-dark" },
    { name: "Topic", color: "text-secondary-dark" },
    { name: "Language", color: "text-muted-foreground" },
];

export function IndicatorsColorsDemo(): JSX.Element {
    return (
        <ul className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium">
            {FIELDS.map(({ name, color }) => (
                <li key={name}>
                    {name} <Indicators className={color} />
                </li>
            ))}
        </ul>
    );
}
