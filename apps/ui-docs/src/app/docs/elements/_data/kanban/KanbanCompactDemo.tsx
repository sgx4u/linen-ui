"use client";

import type { JSX } from "react";

import {
    Kanban,
    KanbanCard,
    KanbanCards,
    KanbanColumn,
    KanbanColumnHeader,
} from "@/components/ui/kanban";

const ELEMENTS = [
    "Avatar",
    "Badge",
    "Button",
    "Card",
    "Dialog",
    "Field",
    "Input",
    "Select",
    "Tabs",
    "Toast",
];

const COLUMNS = [
    { value: "all", title: "Elements" },
    { value: "added", title: "In my project" },
];

export function KanbanCompactDemo(): JSX.Element {
    return (
        <div className="w-full max-w-lg">
            <Kanban
                label="Elements to add"
                defaultValues={{
                    all: ELEMENTS.slice(0, 7),
                    added: ELEMENTS.slice(7),
                }}
            >
                {COLUMNS.map(({ value, title }) => (
                    <KanbanColumn key={value} value={value} title={title}>
                        <KanbanColumnHeader />
                        <KanbanCards height={232} gap="xs">
                            {(cards) =>
                                cards.map((name) => (
                                    <KanbanCard
                                        key={name}
                                        value={name}
                                        className="px-2 py-1.5 text-xs"
                                    >
                                        {name}
                                    </KanbanCard>
                                ))
                            }
                        </KanbanCards>
                    </KanbanColumn>
                ))}
            </Kanban>
        </div>
    );
}
