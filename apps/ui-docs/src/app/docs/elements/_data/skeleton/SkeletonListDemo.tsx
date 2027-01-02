"use client";

import { type JSX, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRightIcon, RefreshCwIcon } from "lucide-react";

import { URLS } from "@/constants/url.constant";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const guides = [
    {
        name: "Installation",
        text: "Set up your project",
        file: 40,
        href: "/docs/installation",
    },
    {
        name: "Commands",
        text: "Add and update files",
        file: 74,
        href: "/docs/commands",
    },
    {
        name: "Configuration",
        text: "Folders and options",
        file: 96,
        href: "/docs/configuration",
    },
    {
        name: "Contributing",
        text: "Help with the code",
        file: 34,
        href: "/docs/contributing",
    },
];

export function SkeletonListDemo(): JSX.Element {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!loading) return;
        const timer = setTimeout(() => setLoading(false), 2500);
        return () => clearTimeout(timer);
    }, [loading]);

    return (
        <section aria-label="Guides" className="w-full max-w-md">
            <div className="flex items-center justify-between pb-3">
                <h3 className="text-sm font-semibold">Guides</h3>
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setLoading(true)}
                >
                    <RefreshCwIcon aria-hidden="true" />
                    Reload
                </Button>
            </div>
            <ul aria-busy={loading} className="divide-y divide-border border-y">
                {guides.map(({ name, text, file, href }) => (
                    <li
                        key={name}
                        className="group relative flex items-center gap-2 py-3"
                    >
                        <Skeleton
                            loading={loading}
                            shape="block"
                            className="h-14 w-20 rounded-md"
                        >
                            <img
                                src={`${URLS.IMAGE_URLS.NATURE}/${file}.webp`}
                                alt=""
                                className="h-14 w-20 rounded-md object-cover"
                            />
                        </Skeleton>
                        <div className="min-w-0 flex-1 space-y-1 text-sm">
                            <Skeleton loading={loading} className="h-5 w-28">
                                <Link
                                    href={href}
                                    className="font-medium group-hover:underline after:absolute after:inset-0"
                                >
                                    {name}
                                </Link>
                            </Skeleton>
                            <Skeleton loading={loading} className="h-5 w-40">
                                <p className="text-muted-foreground">{text}</p>
                            </Skeleton>
                        </div>
                        <ChevronRightIcon
                            className="size-4 text-muted-foreground"
                            aria-hidden="true"
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
}
