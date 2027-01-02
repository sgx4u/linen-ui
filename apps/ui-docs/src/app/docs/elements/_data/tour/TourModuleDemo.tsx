"use client";

import {
    ArrowRightIcon,
    BlocksIcon,
    CompassIcon,
    DownloadIcon,
    RocketIcon,
} from "lucide-react";
import Link from "next/link";
import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { TourModule, type TourStepType } from "@/components/ui/tour-module";

const PAGES = [
    {
        id: "tour-module-installation",
        name: "Installation",
        icon: DownloadIcon,
        href: "/docs/installation",
        text: "Start here. One command sets up your project.",
    },
    {
        id: "tour-module-components",
        name: "Components",
        icon: BlocksIcon,
        href: "/docs/components",
        text: "Then look for the parts your page needs.",
    },
    {
        id: "tour-module-releases",
        name: "Releases",
        icon: RocketIcon,
        href: "/docs/releases",
        text: "Come back here to see what is new.",
    },
];

const STEPS: readonly TourStepType[] = PAGES.map(({ id, name, text }) => ({
    target: `#${id}`,
    title: name,
    content: text,
}));

export function TourModuleDemo(): JSX.Element {
    const [open, setOpen] = useState(false);

    return (
        <div className="mx-auto grid w-full max-w-lg justify-items-center gap-3">
            <div className="grid w-full gap-4 mobile:grid-cols-3">
                {PAGES.map(({ id, name, icon: PageIcon, href }) => (
                    <Link
                        key={id}
                        id={id}
                        href={href}
                        className="flex items-center gap-1.5 rounded-xl bg-muted-accent p-4 text-sm font-medium hover:bg-muted-light mobile:flex-col mobile:items-start"
                    >
                        <PageIcon aria-hidden="true" className="size-5" />
                        {name}
                        <ArrowRightIcon
                            aria-hidden="true"
                            className="ms-auto size-4 text-muted-foreground mobile:hidden"
                        />
                    </Link>
                ))}
            </div>
            <Button
                variant="outline"
                onClick={() => {
                    setOpen(true);
                }}
            >
                <CompassIcon aria-hidden="true" />
                Show me around
            </Button>

            <TourModule steps={STEPS} open={open} onOpenChange={setOpen} />
        </div>
    );
}
