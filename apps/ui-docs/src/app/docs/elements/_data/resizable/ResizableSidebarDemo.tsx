import type { JSX } from "react";
import Link from "next/link";
import {
    BlocksIcon,
    BookOpenIcon,
    PaletteIcon,
    RocketIcon,
} from "lucide-react";

import {
    Resizable,
    ResizableHandle,
    ResizablePanel,
} from "@/components/ui/resizable";
import { Text } from "@/components/ui/text";

const PAGES = [
    { name: "Get started", icon: BookOpenIcon, href: "/docs" },
    { name: "Components", icon: BlocksIcon, href: "/docs/components" },
    { name: "Styling", icon: PaletteIcon, href: "/docs/styling" },
    { name: "Releases", icon: RocketIcon, href: "/docs/releases" },
];

export function ResizableSidebarDemo(): JSX.Element {
    return (
        <Resizable
            size={40}
            min={18}
            max={60}
            className="h-56 w-full max-w-xl overflow-hidden rounded-xl border"
        >
            {/* The names hide when the panel itself gets narrow. */}
            <ResizablePanel className="@container bg-muted-accent">
                <nav aria-label="Docs pages" className="space-y-0.5 p-1">
                    {PAGES.map(({ name, icon: Icon, href }) => (
                        <Link
                            key={name}
                            href={href}
                            title={name}
                            className="flex min-h-8 items-center justify-center gap-2 rounded-[calc(var(--radius-xl)-5px)] px-2 py-1 text-sm -outline-offset-2 hover:bg-muted-light @[7.5rem]:justify-start"
                        >
                            <Icon
                                className="size-4 shrink-0"
                                aria-hidden="true"
                            />
                            <span className="sr-only truncate @[7.5rem]:not-sr-only">
                                {name}
                            </span>
                        </Link>
                    ))}
                </nav>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize the sidebar" />
            <ResizablePanel className="flex items-center justify-center p-3 text-center">
                <Text variant="small">Make the sidebar narrow.</Text>
            </ResizablePanel>
        </Resizable>
    );
}
