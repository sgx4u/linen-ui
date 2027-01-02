import type { JSX } from "react";
import Link from "next/link";
import {
    AppWindowIcon,
    BellIcon,
    CalendarIcon,
    ChevronsUpDownIcon,
    Columns2Icon,
    CommandIcon,
    LayoutGridIcon,
    MenuIcon,
    MessageSquareIcon,
    PanelLeftIcon,
    SquareCheckIcon,
    TextCursorInputIcon,
} from "lucide-react";

import { ScrollArea } from "@/components/ui/scroll-area";

const GROUPS = [
    {
        title: "Forms",
        elements: [
            { name: "Calendar", slug: "calendar", icon: CalendarIcon },
            { name: "Checkbox", slug: "checkbox", icon: SquareCheckIcon },
            { name: "Input", slug: "input", icon: TextCursorInputIcon },
            { name: "Select", slug: "select", icon: ChevronsUpDownIcon },
        ],
    },
    {
        title: "Overlays",
        elements: [
            { name: "Command", slug: "command", icon: CommandIcon },
            { name: "Dialog", slug: "dialog", icon: AppWindowIcon },
            { name: "Popover", slug: "popover", icon: MessageSquareIcon },
            { name: "Toast", slug: "toast", icon: BellIcon },
        ],
    },
    {
        title: "Layout",
        elements: [
            { name: "Grid", slug: "grid", icon: LayoutGridIcon },
            { name: "Menubar", slug: "menubar", icon: MenuIcon },
            { name: "Resizable", slug: "resizable", icon: Columns2Icon },
            { name: "Sidebar", slug: "sidebar", icon: PanelLeftIcon },
        ],
    },
];

export function ScrollAreaDefaultDemo(): JSX.Element {
    return (
        // The focus ring is on this box, so the titles do not cover it.
        <div className="h-72 w-full max-w-xs overflow-hidden rounded-xl border outline-primary has-[[role=region]:focus-visible]:outline-2">
            <ScrollArea
                label="Components"
                orientation="vertical"
                className="focus-visible:outline-none"
            >
                {GROUPS.map(({ title, elements }) => (
                    <section
                        key={title}
                        aria-label={title}
                        className="not-first:border-t"
                    >
                        {/* The title stays in view while its group scrolls. */}
                        <h3 className="sticky top-0 z-10 border-b bg-muted-accent px-4 py-1 text-xs font-medium">
                            {title}
                        </h3>
                        <div className="p-2">
                            {elements.map(({ name, slug, icon: Icon }) => (
                                <Link
                                    key={slug}
                                    href={`/docs/elements/${slug}`}
                                    className="flex min-h-8 items-center gap-2 rounded-md px-2 py-1 text-sm -outline-offset-2 hover:bg-muted-accent"
                                >
                                    <Icon
                                        className="size-4 shrink-0"
                                        aria-hidden="true"
                                    />
                                    {name}
                                </Link>
                            ))}
                        </div>
                    </section>
                ))}
            </ScrollArea>
        </div>
    );
}
