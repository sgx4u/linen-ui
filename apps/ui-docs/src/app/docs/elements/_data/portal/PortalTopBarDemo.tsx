"use client";

import { type JSX, useState } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Portal } from "@/components/ui/portal";
import { Tab, TabList, TabPanel, Tabs } from "@/components/ui/tabs";

const PAGES = [
    {
        name: "Components",
        text: "Every piece you can add to your app.",
        action: "Browse all",
        href: "/docs/components",
    },
    {
        name: "Themes",
        text: "Colors, radius and shadows in one file.",
        action: "See variables",
        href: "/docs/styling#variables",
    },
    {
        name: "Releases",
        text: "What is new in each version.",
        action: "Read notes",
        href: "/docs/releases",
    },
];

export function PortalTopBarDemo(): JSX.Element {
    const [actions, setActions] = useState<HTMLDivElement | null>(null);

    return (
        <div className="w-full max-w-md overflow-hidden rounded-xl border">
            <div className="flex h-14 items-center justify-between gap-2 border-be bg-muted-accent px-3">
                <span className="font-medium">Linen UI</span>
                <div ref={setActions} />
            </div>

            <Tabs defaultValue="Components" className="p-3">
                <TabList label="Pages">
                    {PAGES.map(({ name }) => (
                        <Tab key={name} value={name}>
                            {name}
                        </Tab>
                    ))}
                </TabList>
                {PAGES.map(({ name, text, action, href }) => (
                    <TabPanel key={name} value={name} className="text-sm">
                        {text}
                        {/* The page owns this button, the bar only shows it. */}
                        {actions && (
                            <Portal container={actions}>
                                <Button asChild size="sm">
                                    <Link href={href}>{action}</Link>
                                </Button>
                            </Portal>
                        )}
                    </TabPanel>
                ))}
            </Tabs>
        </div>
    );
}
