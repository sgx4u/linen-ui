import type { JSX } from "react";

import { Icon } from "@/components/ui/icon";

const SIZES = [
    { size: "xs", use: "In a badge" },
    { size: "sm", use: "In a button" },
    { size: "md", use: "In a menu" },
    { size: "lg", use: "By a title" },
    { size: "xl", use: "On its own" },
] as const;

export function IconSizesDemo(): JSX.Element {
    return (
        <ul className="grid w-full max-w-2xl grid-cols-2 gap-4 mobile:grid-cols-5">
            {SIZES.map(({ size, use }) => (
                <li
                    key={size}
                    className="flex flex-col items-center gap-1.5 text-center text-sm max-mobile:last:col-span-2"
                >
                    <span className="flex size-16 items-center justify-center rounded-full bg-muted-accent">
                        <Icon name="arrow-big-up" size={size} />
                    </span>
                    <span>
                        <span className="block font-medium">{size}</span>
                        <span className="block text-muted-foreground">
                            {use}
                        </span>
                    </span>
                </li>
            ))}
        </ul>
    );
}
