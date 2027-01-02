import type { JSX } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

const GUIDES = [
    {
        title: "Installation",
        text: "Add the library to your project.",
        href: "/docs/installation",
    },
    {
        title: "Styling",
        text: "Give every element your own colors.",
        href: "/docs/styling",
    },
    {
        title: "Commands",
        text: "Add elements and see what changed.",
        href: "/docs/commands",
    },
];

export function IconLinksDemo(): JSX.Element {
    return (
        <div className="w-full max-w-md space-y-3">
            <ul className="space-y-0.5">
                {GUIDES.map(({ title, text, href }) => (
                    <li key={href}>
                        <Link
                            href={href}
                            className="group flex items-center gap-2 rounded-xl p-3 hover:bg-muted-accent"
                        >
                            <span className="min-w-0 flex-1 text-sm">
                                <span className="block font-medium">
                                    {title}
                                </span>
                                <span className="block text-muted-foreground">
                                    {text}
                                </span>
                            </span>
                            <Icon
                                name="arrow-right"
                                className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none rtl:group-hover:-translate-x-1"
                            />
                        </Link>
                    </li>
                ))}
            </ul>
            <div className="flex justify-between gap-2 px-3">
                <Button asChild variant="outline">
                    <Link href="/docs">
                        <Icon name="chevron-left" size="sm" />
                        Back
                    </Link>
                </Button>
                <Button asChild>
                    <Link href="/docs/components">
                        See the elements
                        <Icon name="arrow-up-right" size="sm" />
                    </Link>
                </Button>
            </div>
        </div>
    );
}
