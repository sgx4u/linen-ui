import type { JSX } from "react";
import Link from "next/link";
import {
    BlocksIcon,
    HandshakeIcon,
    PaletteIcon,
    SettingsIcon,
} from "lucide-react";

import { IMAGES } from "@/constants/image.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Badge } from "@/components/ui/badge";
import {
    Popover,
    PopoverClose,
    PopoverContent,
    PopoverDescription,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover";

const PAGES = [
    { icon: BlocksIcon, name: "Components", href: "/docs/components" },
    { icon: PaletteIcon, name: "Theme colors", href: "/docs/styling" },
    { icon: SettingsIcon, name: "Configuration", href: "/docs/configuration" },
    { icon: HandshakeIcon, name: "Contributing", href: "/docs/contributing" },
];

export function PopoverDefaultDemo(): JSX.Element {
    return (
        <Popover>
            <PopoverTrigger>My project</PopoverTrigger>
            <PopoverContent className="w-72 p-0">
                <div className="flex items-center gap-2 border-b p-4">
                    <AvatarModule
                        name="SGX4U"
                        src={IMAGES.USER[0]}
                        size="lg"
                        aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                        <PopoverTitle className="truncate">SGX4U</PopoverTitle>
                        <PopoverDescription className="truncate">
                            linen-ui.com
                        </PopoverDescription>
                    </div>
                    <Badge variant="success-light" size="sm">
                        Owner
                    </Badge>
                </div>
                <ul className="p-1">
                    {PAGES.map(({ icon: Icon, name, href }) => (
                        <li key={name}>
                            <PopoverClose
                                asChild
                                variant="ghost"
                                className="w-full justify-start gap-2 rounded-[calc(var(--radius-xl)-5px)] px-3 font-normal hover:bg-muted-accent"
                            >
                                <Link href={href}>
                                    <Icon
                                        className="text-muted-foreground"
                                        aria-hidden="true"
                                    />
                                    {name}
                                </Link>
                            </PopoverClose>
                        </li>
                    ))}
                </ul>
            </PopoverContent>
        </Popover>
    );
}
