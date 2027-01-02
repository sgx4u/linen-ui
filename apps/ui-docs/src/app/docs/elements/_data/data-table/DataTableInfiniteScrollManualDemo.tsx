"use client";

import { type JSX, useState } from "react";
import {
    BotIcon,
    FilePlus2Icon,
    ImagePlusIcon,
    type LucideIcon,
    PaletteIcon,
    RocketIcon,
} from "lucide-react";

import { ButtonModule } from "@/components/ui/button-module";
import { DataTable, useDataTable } from "@/components/ui/data-table";

type EventType = {
    readonly what: string;
    readonly icon: LucideIcon;
    readonly who: string;
    readonly when: string;
};

const events: readonly EventType[] = [
    {
        what: "Published the home page",
        icon: RocketIcon,
        who: "Page Builder",
        when: "Today, 16:40",
    },
    {
        what: "Changed the primary color",
        icon: PaletteIcon,
        who: "Theme Designer",
        when: "Today, 15:12",
    },
    {
        what: "Added a picture to the Card",
        icon: ImagePlusIcon,
        who: "Page Builder",
        when: "Today, 14:55",
    },
    {
        what: "Built the settings page",
        icon: BotIcon,
        who: "Agent",
        when: "Today, 11:30",
    },
    {
        what: "Added the install guide",
        icon: FilePlus2Icon,
        who: "Docs Writer",
        when: "Today, 10:05",
    },
    {
        what: "Made the corners rounder",
        icon: PaletteIcon,
        who: "Theme Designer",
        when: "Yesterday, 17:48",
    },
    {
        what: "Built the sign-up form",
        icon: BotIcon,
        who: "Agent",
        when: "Yesterday, 16:20",
    },
    {
        what: "Added a guide about colors",
        icon: FilePlus2Icon,
        who: "Docs Writer",
        when: "Yesterday, 13:02",
    },
    {
        what: "Published the docs",
        icon: RocketIcon,
        who: "Page Builder",
        when: "Yesterday, 11:15",
    },
    {
        what: "Added three pictures",
        icon: ImagePlusIcon,
        who: "Page Builder",
        when: "Monday, 18:09",
    },
    {
        what: "Built the sidebar",
        icon: BotIcon,
        who: "Agent",
        when: "Monday, 15:33",
    },
    {
        what: "Set up the dark theme",
        icon: PaletteIcon,
        who: "Theme Designer",
        when: "Monday, 12:26",
    },
    {
        what: "Added the first page",
        icon: FilePlus2Icon,
        who: "Page Builder",
        when: "Monday, 09:41",
    },
];

export function DataTableInfiniteScrollManualDemo(): JSX.Element {
    const [count, setCount] = useState(5);
    const [isLoading, setIsLoading] = useState(false);
    const hasMore = count < events.length;
    const table = useDataTable({
        rows: events.slice(0, count),
        idOf: (event) => event.when,
        columns: [
            {
                id: "what",
                header: "Activity",
                draw: ({ what, icon: Icon }) => (
                    <span className="flex items-center gap-1.5 font-medium">
                        <Icon
                            aria-hidden="true"
                            className="size-4 text-muted-foreground"
                        />
                        {what}
                    </span>
                ),
            },
            { id: "who", header: "By", text: (event) => event.who },
            { id: "when", header: "When", text: (event) => event.when },
        ],
    });

    /** Waits as a request would, then shows five more rows. */
    const loadMore = (): void => {
        setIsLoading(true);
        window.setTimeout(() => {
            setCount((now) => now + 5);
            setIsLoading(false);
        }, 400);
    };

    return (
        <div className="flex w-full flex-col gap-3">
            <DataTable
                table={table}
                caption="Activity in your project"
                height={256}
                scrollHint
                loading={isLoading}
            />
            {hasMore && (
                <ButtonModule
                    buttonVariant="outline"
                    size="sm"
                    className="self-center"
                    loading={isLoading}
                    onClick={loadMore}
                >
                    Load more
                </ButtonModule>
            )}
        </div>
    );
}
