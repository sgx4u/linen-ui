import type { JSX } from "react";
import {
    BlocksIcon,
    ChevronDownIcon,
    DownloadIcon,
    MapIcon,
    PaletteIcon,
    Settings2Icon,
    TagIcon,
    TerminalIcon,
} from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PAGES = [
    { icon: DownloadIcon, name: "Installation", href: "/docs/installation" },
    { icon: BlocksIcon, name: "Components", href: "/docs/components" },
    { icon: PaletteIcon, name: "Styling", href: "/docs/styling" },
    { icon: Settings2Icon, name: "Configuration", href: "/docs/configuration" },
    { icon: TerminalIcon, name: "Commands", href: "/docs/commands" },
    { icon: MapIcon, name: "Roadmap", href: "/docs/roadmap" },
    { icon: TagIcon, name: "Releases", href: "/docs/releases" },
];

export function DropdownMenuEffectsDemo(): JSX.Element {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger>
                Explore the docs
                <ChevronDownIcon aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent effects={["stagger"]} className="w-56">
                {PAGES.map(({ icon: Icon, name, href }) => (
                    <DropdownMenuItem key={href} href={href}>
                        <Icon aria-hidden="true" className="size-4" />
                        {name}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
