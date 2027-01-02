"use client";

import { type JSX, useState } from "react";
import {
    BookOpenIcon,
    DownloadIcon,
    LayoutGridIcon,
    MenuIcon,
    PaletteIcon,
    XIcon,
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { FocusTrap } from "@/components/ui/focus-trap";
import { Image } from "@/components/ui/image";
import { URLS } from "@/constants/url.constant";

const LINKS = [
    { title: "Docs", href: "/docs", icon: BookOpenIcon },
    { title: "Installation", href: "/docs/installation", icon: DownloadIcon },
    { title: "Components", href: "/docs/components", icon: LayoutGridIcon },
    { title: "Styling", href: "/docs/styling", icon: PaletteIcon },
];

export function FocusTrapMenuDemo(): JSX.Element {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative h-112 w-full max-w-72 overflow-hidden rounded-xl border">
            <div className="flex items-center justify-between p-3 ps-6">
                <p className="text-sm font-semibold">Linen UI</p>
                <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Open the menu"
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen(true)}
                >
                    <MenuIcon aria-hidden="true" />
                </Button>
            </div>
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/140.webp`}
                alt="A white flower about to open"
                className="h-48 w-full object-cover"
            />
            <div className="space-y-3 p-6">
                <div>
                    <p className="text-lg leading-6 font-semibold">
                        Grow your own page
                    </p>
                    <p className="text-sm text-muted-foreground">
                        Open the menu, then press Tab. The page behind it waits.
                    </p>
                </div>
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsOpen(true)}
                >
                    Look around
                </Button>
            </div>
            {isOpen && (
                <FocusTrap
                    role="dialog"
                    aria-modal="true"
                    aria-label="Menu"
                    className="absolute inset-0 flex flex-col bg-background p-3"
                    onKeyDown={(event) => {
                        if (event.key === "Escape") setIsOpen(false);
                    }}
                >
                    <div className="flex items-center justify-between ps-2">
                        <p className="text-sm font-semibold">Menu</p>
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Close the menu"
                            onClick={() => setIsOpen(false)}
                        >
                            <XIcon aria-hidden="true" />
                        </Button>
                    </div>
                    <nav
                        aria-label="Phone"
                        className="mbs-3 flex flex-col gap-0.5"
                    >
                        {LINKS.map(({ title, href, icon: Icon }) => (
                            <Link
                                key={href}
                                href={href}
                                className="flex min-h-10 items-center gap-2 rounded-md px-2 py-1 font-medium hover:bg-muted-accent"
                            >
                                <Icon
                                    className="size-5 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                {title}
                            </Link>
                        ))}
                    </nav>
                </FocusTrap>
            )}
        </div>
    );
}
