"use client";

import type { JSX } from "react";
import { MessageSquareIcon, PaperclipIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
    Kanban,
    KanbanCard,
    KanbanCards,
    KanbanColumn,
    KanbanColumnHeader,
} from "@/components/ui/kanban";

type CardType = {
    title: string;
    tag: string;
    notes?: number;
    files?: number;
};

const CARDS: Record<string, CardType> = {
    theme: { title: "Pick the colors of the theme", tag: "Design", notes: 2 },
    blog: { title: "Add a blog to the website", tag: "Content" },
    search: { title: "Search over every page", tag: "Build", notes: 1 },
    home: { title: "Build the home page", tag: "Build", notes: 4, files: 2 },
    docs: { title: "Write the installation page", tag: "Content", files: 1 },
    setup: { title: "Add linen-ui to the project", tag: "Build" },
    domain: { title: "Name the website", tag: "Content", notes: 3 },
};

const COLUMNS = [
    { value: "ideas", title: "Ideas" },
    { value: "doing", title: "In progress" },
    { value: "done", title: "Done" },
];

export function KanbanDefaultDemo(): JSX.Element {
    return (
        <div className="w-full">
            <Kanban
                label="Website board"
                defaultValues={{
                    ideas: ["theme", "blog", "search"],
                    doing: ["home", "docs"],
                    done: ["setup", "domain"],
                }}
            >
                {COLUMNS.map(({ value, title }) => (
                    <KanbanColumn key={value} value={value} title={title}>
                        <KanbanColumnHeader />
                        <KanbanCards>
                            {(cards) =>
                                cards.map((id) => <Card key={id} id={id} />)
                            }
                        </KanbanCards>
                    </KanbanColumn>
                ))}
            </Kanban>
        </div>
    );
}

function Card({ id }: { id: string }): JSX.Element {
    const { title, tag, notes, files } = CARDS[id] as CardType;

    return (
        <KanbanCard value={id}>
            <p className="font-medium">{title}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Badge size="sm" variant="primary-light">
                    {tag}
                </Badge>
                {notes !== undefined && (
                    <span className="ms-auto flex items-center gap-1.5">
                        <MessageSquareIcon
                            className="size-3.5"
                            role="img"
                            aria-label="Comments"
                        />
                        {notes}
                    </span>
                )}
                {files !== undefined && (
                    <span className="flex items-center gap-1.5 first:ms-auto">
                        <PaperclipIcon
                            className="size-3.5"
                            role="img"
                            aria-label="Files"
                        />
                        {files}
                    </span>
                )}
            </div>
        </KanbanCard>
    );
}
