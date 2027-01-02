import type { JSX } from "react";
import {
    CalendarDaysIcon,
    PaletteIcon,
    RocketIcon,
    SquareIcon,
    TableIcon,
    TerminalIcon,
} from "lucide-react";

import { AutoCompleteModule } from "@/components/ui/auto-complete-module";

const options = [
    {
        value: "installation",
        label: "Installation",
        description: "Add the library to your app",
        icon: <RocketIcon className="size-4" aria-hidden="true" />,
        group: "Guides",
    },
    {
        value: "commands",
        label: "Commands",
        description: "Add, update and remove",
        icon: <TerminalIcon className="size-4" aria-hidden="true" />,
        group: "Guides",
    },
    {
        value: "styling",
        label: "Styling",
        description: "Colors, corners and dark mode",
        icon: <PaletteIcon className="size-4" aria-hidden="true" />,
        group: "Guides",
    },
    {
        value: "card",
        label: "Card",
        icon: <SquareIcon className="size-4" aria-hidden="true" />,
        group: "Elements",
    },
    {
        value: "calendar",
        label: "Calendar",
        icon: <CalendarDaysIcon className="size-4" aria-hidden="true" />,
        group: "Elements",
    },
    {
        value: "table",
        label: "Table",
        icon: <TableIcon className="size-4" aria-hidden="true" />,
        group: "Elements",
    },
];

export function AutoCompleteModuleDemo(): JSX.Element {
    return (
        <div className="w-full max-w-xs">
            <AutoCompleteModule
                label="Go to a docs page"
                placeholder="Search the docs..."
                options={options}
            />
        </div>
    );
}
