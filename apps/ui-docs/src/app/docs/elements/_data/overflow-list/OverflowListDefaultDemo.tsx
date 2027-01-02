"use client";

import type { JSX } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { OverflowList } from "@/components/ui/overflow-list";

const TAGS = [
    "Button",
    "Card",
    "Dialog",
    "Dropdown Menu",
    "Popover",
    "Tabs",
    "Tooltip",
    "Table",
    "Date Time Picker",
    "Command",
];

export function OverflowListDefaultDemo(): JSX.Element {
    return (
        <Card className="w-full max-w-sm">
            <CardTitle>My docs site</CardTitle>
            <CardDescription>
                The components this project is built with.
            </CardDescription>
            <OverflowList
                items={TAGS}
                moreProps={{ size: "xs", className: "rounded-full" }}
                renderItem={(tag) => <Badge variant="outline">{tag}</Badge>}
            />
        </Card>
    );
}
