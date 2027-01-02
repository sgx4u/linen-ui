import type { JSX } from "react";

import { Slot } from "@/components/ui/slot";

const look = "flex h-12 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground";

const results = [
    { child: "", text: "All from the Slot" },
    { child: "rounded-none", text: "Own corners" },
    { child: "bg-secondary", text: "Own color" },
];

export function SlotClassesDemo(): JSX.Element {
    return (
        <ul className="grid w-full max-w-2xl gap-4 mobile:grid-cols-3">
            {results.map(({ child, text }) => (
                <li key={text} className="space-y-1.5 text-center">
                    <Slot className={look}>
                        <div className={child}>{text}</div>
                    </Slot>
                    <code className="block text-xs text-muted-foreground">
                        {child || "no class of its own"}
                    </code>
                </li>
            ))}
        </ul>
    );
}
