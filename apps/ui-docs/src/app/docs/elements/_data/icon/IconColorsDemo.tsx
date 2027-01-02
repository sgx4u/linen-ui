import type { JSX } from "react";

import { Icon } from "@/components/ui/icon";

const CHANGES = [
    {
        name: "arrow-up",
        text: "Two elements added to the project",
        color: "text-success-dark",
    },
    {
        name: "arrow-down",
        text: "One element taken out",
        color: "text-danger-dark",
    },
    {
        name: "move-right",
        text: "The theme file moved to a new folder",
        color: "text-secondary-dark",
    },
    {
        name: "eye-off",
        text: "One page is hidden from the menu",
        color: "text-muted-foreground",
    },
] as const;

export function IconColorsDemo(): JSX.Element {
    return (
        <ul className="w-full max-w-sm space-y-2 text-sm">
            {CHANGES.map(({ name, text, color }) => (
                <li key={name} className="flex items-center gap-1.5">
                    <Icon name={name} className={color} />
                    {text}
                </li>
            ))}
        </ul>
    );
}
