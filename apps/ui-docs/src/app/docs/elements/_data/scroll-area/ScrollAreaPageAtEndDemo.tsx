import type { JSX } from "react";
import Link from "next/link";
import {
    BlocksIcon,
    BookOpenIcon,
    DownloadIcon,
    PaletteIcon,
    RocketIcon,
    TerminalIcon,
} from "lucide-react";

import { ScrollArea } from "@/components/ui/scroll-area";

const PAGES = [
    { name: "Get started", icon: BookOpenIcon, href: "/docs" },
    { name: "Installation", icon: DownloadIcon, href: "/docs/installation" },
    { name: "Components", icon: BlocksIcon, href: "/docs/components" },
    { name: "Styling", icon: PaletteIcon, href: "/docs/styling" },
    { name: "Commands", icon: TerminalIcon, href: "/docs/commands" },
    { name: "Releases", icon: RocketIcon, href: "/docs/releases" },
];

export function ScrollAreaPageAtEndDemo(): JSX.Element {
    return (
        <div className="w-full max-w-md overflow-hidden rounded-xl border">
            <ScrollArea
                label="Docs pages"
                orientation="horizontal"
                scrollPageAtEnd
                className="p-2"
            >
                <div className="flex w-max gap-2">
                    {PAGES.map(({ name, icon: Icon, href }) => (
                        <Link
                            key={name}
                            href={href}
                            className="flex w-32 flex-col items-center gap-1.5 rounded-md bg-muted-accent p-3 text-sm -outline-offset-2 hover:bg-muted-light"
                        >
                            <Icon className="size-5" aria-hidden="true" />
                            {name}
                        </Link>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}
