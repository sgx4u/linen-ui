import type { JSX } from "react";
import { MessageSquareIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
    Kanban,
    KanbanCard,
    KanbanCards,
    KanbanColumn,
    KanbanColumnHeader,
} from "@/components/ui/kanban";

import { Cursor, Live, Plane, Scene } from "../frame";

const CARDS = {
    colors: { title: "Pick theme colors", tag: "Design", notes: 2 },
    search: { title: "Search every page", tag: "Build", notes: 1 },
    blog: { title: "Plan the guides", tag: "Docs", notes: 3 },
    home: { title: "Build the home page", tag: "Build", notes: 4 },
    docs: { title: "Write install steps", tag: "Docs", notes: 2 },
    setup: { title: "Add linen-ui", tag: "Build", notes: 1 },
    name: { title: "Name the website", tag: "Docs", notes: 2 },
} as const;

const COLUMNS = [
    { value: "ideas", title: "Ideas" },
    { value: "doing", title: "In progress" },
    { value: "done", title: "Done" },
];

function Board(): JSX.Element {
    return (
        <div className="p-3">
            <Kanban
                label="Website board"
                defaultValues={{
                    ideas: ["colors", "search", "blog"],
                    doing: ["home", "docs"],
                    done: ["setup", "name"],
                }}
            >
                {COLUMNS.map(({ value, title }) => (
                    <KanbanColumn key={value} value={value} title={title}>
                        <KanbanColumnHeader />
                        <KanbanCards>
                            {(cards) =>
                                cards.map((id) => {
                                    const card =
                                        CARDS[id as keyof typeof CARDS];
                                    return (
                                        <KanbanCard key={id} value={id}>
                                            <p className="font-medium">
                                                {card.title}
                                            </p>
                                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                                <Badge
                                                    size="sm"
                                                    variant="primary-light"
                                                >
                                                    {card.tag}
                                                </Badge>
                                                <span className="flex items-center gap-1">
                                                    <MessageSquareIcon className="size-3.5" />
                                                    {card.notes}
                                                </span>
                                            </div>
                                        </KanbanCard>
                                    );
                                })
                            }
                        </KanbanCards>
                    </KanbanColumn>
                ))}
            </Kanban>
        </div>
    );
}

export const live = { board: Board };

export const actions = [
    { type: "drag", target: "li >> nth=1", live: "board", by: [345, 130] },
] as const;

export default function KanbanScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={2} pattern="dots">
            <Plane x={610} y={380} scale={1.85}>
                <Live name="board" width={620} height={370} />
            </Plane>
            <Cursor x={650} y={490} />
        </Scene>
    );
}
