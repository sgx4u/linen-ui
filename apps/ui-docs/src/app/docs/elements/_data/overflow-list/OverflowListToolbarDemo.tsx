"use client";

import { type JSX, useState } from "react";
import {
    CopyIcon,
    DownloadIcon,
    PencilIcon,
    PrinterIcon,
    Share2Icon,
    StarIcon,
    Trash2Icon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { OverflowList } from "@/components/ui/overflow-list";

const ACTIONS = [
    { name: "Edit", icon: PencilIcon },
    { name: "Duplicate", icon: CopyIcon },
    { name: "Share", icon: Share2Icon },
    { name: "Download", icon: DownloadIcon },
    { name: "Print", icon: PrinterIcon },
    { name: "Favorite", icon: StarIcon },
    { name: "Delete", icon: Trash2Icon },
];

export function OverflowListToolbarDemo(): JSX.Element {
    const [done, setDone] = useState("Choose an action");

    return (
        <div className="flex w-full max-w-sm flex-col gap-3">
            <div className="rounded-xl border p-1">
                <OverflowList
                    gap="xs"
                    minVisible={1}
                    items={ACTIONS}
                    getKey={({ name }) => name}
                    labels={{ panel: "More actions" }}
                    moreProps={{ variant: "ghost" }}
                    renderItem={({ name, icon: Icon }) => (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setDone(`${name} pressed`);
                            }}
                        >
                            <Icon aria-hidden="true" />
                            {name}
                        </Button>
                    )}
                    renderOverflow={(actions, close) => (
                        <div className="flex w-40 flex-col">
                            {actions.map(({ name, icon: Icon }) => (
                                <Button
                                    key={name}
                                    variant="ghost"
                                    size="sm"
                                    className="justify-start px-2"
                                    onClick={() => {
                                        setDone(`${name} pressed`);
                                        close();
                                    }}
                                >
                                    <Icon aria-hidden="true" />
                                    {name}
                                </Button>
                            ))}
                        </div>
                    )}
                />
            </div>
            <p aria-live="polite" className="text-sm text-muted-foreground">
                {done}
            </p>
        </div>
    );
}
