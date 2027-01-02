import type { JSX } from "react";
import Link from "next/link";
import {
    BlocksIcon,
    BookOpenIcon,
    DownloadIcon,
    HeartHandshakeIcon,
    MapIcon,
    PaletteIcon,
    RocketIcon,
    SettingsIcon,
    TerminalIcon,
} from "lucide-react";

import { ScrollHint } from "@/components/ui/scroll-hint";

const PAGES = [
    { name: "Get started", icon: BookOpenIcon, href: "/docs" },
    { name: "Installation", icon: DownloadIcon, href: "/docs/installation" },
    { name: "Components", icon: BlocksIcon, href: "/docs/components" },
    { name: "Styling", icon: PaletteIcon, href: "/docs/styling" },
    { name: "Configuration", icon: SettingsIcon, href: "/docs/configuration" },
    { name: "Commands", icon: TerminalIcon, href: "/docs/commands" },
    { name: "Releases", icon: RocketIcon, href: "/docs/releases" },
    { name: "Roadmap", icon: MapIcon, href: "/docs/roadmap" },
    {
        name: "Contributing",
        icon: HeartHandshakeIcon,
        href: "/docs/contributing",
    },
];

export function ScrollHintDefaultDemo(): JSX.Element {
    return (
        <ScrollHint
            label="Docs pages"
            className="h-60 w-full max-w-xs rounded-xl border"
        >
            <div className="p-2">
                {PAGES.map(({ name, icon: Icon, href }) => (
                    <Link
                        key={name}
                        href={href}
                        className="flex min-h-8 items-center gap-2 rounded-md px-2 py-1 text-sm -outline-offset-2 hover:bg-muted-accent"
                    >
                        <Icon className="size-4 shrink-0" aria-hidden="true" />
                        {name}
                    </Link>
                ))}
            </div>
        </ScrollHint>
    );
}
