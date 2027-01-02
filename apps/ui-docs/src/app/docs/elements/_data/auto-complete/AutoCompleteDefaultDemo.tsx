import type { JSX } from "react";
import {
    CalendarDaysIcon,
    ChartColumnIcon,
    ImagesIcon,
    MessagesSquareIcon,
    MousePointerClickIcon,
    PanelLeftIcon,
    SearchIcon,
    TableIcon,
} from "lucide-react";

import {
    AutoComplete,
    AutoCompleteContent,
    AutoCompleteInput,
    AutoCompleteItem,
} from "@/components/ui/auto-complete";

const elements = [
    {
        name: "Button",
        text: "An action to press",
        icon: MousePointerClickIcon,
        // Other words that find it.
        keywords: ["click", "submit"],
    },
    {
        name: "Calendar",
        text: "A day or a range",
        icon: CalendarDaysIcon,
        keywords: ["date", "month"],
    },
    {
        name: "Chart",
        text: "Numbers you can see",
        icon: ChartColumnIcon,
        keywords: ["graph", "bar", "line"],
    },
    {
        name: "Chat",
        text: "Messages and tools",
        icon: MessagesSquareIcon,
        keywords: ["agent", "ai"],
    },
    {
        name: "Gallery",
        text: "Pictures that open large",
        icon: ImagesIcon,
        keywords: ["image", "photo"],
    },
    {
        name: "Sidebar",
        text: "The pages of an app",
        icon: PanelLeftIcon,
        keywords: ["navigation", "menu"],
    },
    {
        name: "Table",
        text: "Rows and columns",
        icon: TableIcon,
        keywords: ["grid", "list"],
    },
];

export function AutoCompleteDefaultDemo(): JSX.Element {
    return (
        <AutoComplete className="max-w-xs">
            <SearchIcon
                className="absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
            />
            <AutoCompleteInput
                name="element"
                placeholder="Try “date” or “photo”"
                aria-label="Search elements"
                className="ps-9"
            />
            <AutoCompleteContent aria-label="Elements">
                {elements.map(({ name, text, icon: Icon, keywords }) => (
                    <AutoCompleteItem
                        key={name}
                        value={name}
                        textValue={name}
                        keywords={keywords}
                    >
                        <Icon
                            className="size-4 text-secondary-dark"
                            aria-hidden="true"
                        />
                        <div className="min-w-0 grow">
                            <p className="font-medium">{name}</p>
                            <p className="text-xs text-muted-foreground">
                                {text}
                            </p>
                        </div>
                    </AutoCompleteItem>
                ))}
            </AutoCompleteContent>
        </AutoComplete>
    );
}
