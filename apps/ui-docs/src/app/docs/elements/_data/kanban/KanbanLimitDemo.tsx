"use client";

import type { JSX } from "react";

import {
    Kanban,
    KanbanCard,
    KanbanCards,
    KanbanColumn,
    KanbanColumnHeader,
} from "@/components/ui/kanban";

const TASKS: Record<string, string> = {
    footer: "Draw the footer",
    icons: "Choose the icons",
    forms: "Build the contact form",
    menu: "Build the menu",
    dark: "Check the dark theme",
    phone: "Check the phone layout",
};

const COLUMNS = [
    { value: "next", title: "Next", limit: 4 },
    { value: "doing", title: "Doing", limit: 3 },
    { value: "review", title: "Review", limit: 2 },
];

export function KanbanLimitDemo(): JSX.Element {
    return (
        <div className="w-full">
            <Kanban
                label="Tasks with limits"
                defaultValues={{
                    next: ["footer", "icons"],
                    doing: ["forms", "menu", "dark"],
                    review: ["phone"],
                }}
            >
                {COLUMNS.map(({ value, title, limit }) => (
                    <KanbanColumn
                        key={value}
                        value={value}
                        title={title}
                        limit={limit}
                    >
                        <KanbanColumnHeader />
                        <KanbanCards>
                            {(cards) =>
                                cards.map((id) => (
                                    <KanbanCard key={id} value={id}>
                                        {TASKS[id]}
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
