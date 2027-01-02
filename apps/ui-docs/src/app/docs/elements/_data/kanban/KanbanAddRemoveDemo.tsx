"use client";

import { type JSX, useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Kanban,
    KanbanCard,
    KanbanCards,
    KanbanColumn,
    KanbanColumnHeader,
} from "@/components/ui/kanban";

const COLUMNS = [
    { value: "write", title: "To write" },
    { value: "written", title: "Written" },
];

export function KanbanAddRemoveDemo(): JSX.Element {
    const [titles, setTitles] = useState<Record<string, string>>({
        buttons: "Page about buttons",
        forms: "Page about forms",
        theming: "Page about theming",
    });
    const [board, setBoard] = useState<
        Readonly<Record<string, readonly string[]>>
    >({ write: ["buttons", "forms"], written: ["theming"] });
    const [count, setCount] = useState(1);

    const add = (column: string): void => {
        const id = `page-${count}`;
        setCount(count + 1);
        setTitles({ ...titles, [id]: `New page ${count}` });
        setBoard({ ...board, [column]: [...(board[column] ?? []), id] });
    };
    const remove = (id: string, button: HTMLButtonElement): void => {
        // The button goes with its card, so focus moves to the one after it, or
        // to the one before, which is at least the add button of the column.
        const column = button.closest("[data-slot=kanban-column]");
        const buttons = [...(column?.querySelectorAll("button") ?? [])];
        const at = buttons.indexOf(button);
        (buttons[at + 1] ?? buttons[at - 1])?.focus();
        setBoard(
            Object.fromEntries(
                Object.entries(board).map(([column, cards]) => [
                    column,
                    cards.filter((card) => card !== id),
                ]),
            ),
        );
    };

    return (
        <div className="w-full max-w-lg">
            <Kanban
                label="Pages to write"
                values={board}
                onValuesChange={setBoard}
            >
                {COLUMNS.map(({ value, title }) => (
                    <KanbanColumn key={value} value={value} title={title}>
                        <KanbanColumnHeader>
                            <Button
                                variant="ghost"
                                size="icon-xs"
                                aria-label={`Add a page to ${title}`}
                                onClick={() => add(value)}
                            >
                                <PlusIcon />
                            </Button>
                        </KanbanColumnHeader>
                        <KanbanCards height={240}>
                            {(cards) =>
                                cards.map((id) => (
                                    <KanbanCard
                                        key={id}
                                        value={id}
                                        className="flex-row items-center justify-between py-2 pe-2 [--button-corner:calc(var(--radius-md)/2)]"
                                    >
                                        {titles[id]}
                                        <Button
                                            variant="ghost"
                                            size="icon-xs"
                                            aria-label={`Remove ${titles[id]}`}
                                            onClick={(event) =>
                                                remove(id, event.currentTarget)
                                            }
                                        >
                                            <XIcon />
                                        </Button>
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
