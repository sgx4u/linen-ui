"use client";

import { type JSX, useEffect, useState } from "react";
import {
    BellIcon,
    CalendarIcon,
    ChartColumnIcon,
    ImageIcon,
    ListIcon,
    RefreshCwIcon,
    TableIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSkeleton,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

const components = [
    { name: "Calendar", icon: CalendarIcon, href: "/docs/elements/calendar" },
    { name: "Chart", icon: ChartColumnIcon, href: "/docs/elements/chart" },
    { name: "Image", icon: ImageIcon, href: "/docs/elements/image" },
    { name: "List", icon: ListIcon, href: "/docs/elements/list" },
    { name: "Table", icon: TableIcon, href: "/docs/elements/table" },
    { name: "Toast", icon: BellIcon, href: "/docs/elements/toast" },
];

export function SidebarLoadingDemo(): JSX.Element {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!loading) return;
        const timer = setTimeout(() => setLoading(false), 4000);
        return () => clearTimeout(timer);
    }, [loading]);

    return (
        <div className="h-80 w-full overflow-hidden rounded-xl border">
            <SidebarProvider
                shortcut=""
                breakpoint={0}
                width="clamp(8.75rem, 40vw, 13rem)"
            >
                <Sidebar label="Components">
                    <SidebarContent aria-busy={loading}>
                        <SidebarGroup label="Components">
                            <SidebarMenu>
                                {components.map(
                                    ({ name, icon: Icon, href }) => (
                                        <SidebarMenuItem key={name}>
                                            {loading ? (
                                                <SidebarMenuSkeleton />
                                            ) : (
                                                <SidebarMenuButton href={href}>
                                                    <Icon aria-hidden="true" />
                                                    <span>{name}</span>
                                                </SidebarMenuButton>
                                            )}
                                        </SidebarMenuItem>
                                    ),
                                )}
                            </SidebarMenu>
                        </SidebarGroup>
                    </SidebarContent>
                </Sidebar>
                <SidebarInset>
                    <header className="flex items-center justify-between gap-2 border-b p-3">
                        <SidebarTrigger />
                        <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label="Load again"
                            disabled={loading}
                            focusableWhenDisabled
                            onClick={() => setLoading(true)}
                        >
                            <RefreshCwIcon aria-hidden="true" />
                        </Button>
                    </header>
                    {loading ? (
                        <div
                            aria-hidden="true"
                            className="flex flex-1 flex-col gap-3 p-4"
                        >
                            <Skeleton className="min-h-0 w-full flex-1" />
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-4 w-4/5" />
                        </div>
                    ) : (
                        <div className="flex flex-1 flex-col items-center justify-center p-4 text-center text-sm">
                            <p className="font-semibold">The list is ready</p>
                            <p className="text-muted-foreground">
                                Pick a component to open its page.
                            </p>
                        </div>
                    )}
                </SidebarInset>
            </SidebarProvider>
        </div>
    );
}
