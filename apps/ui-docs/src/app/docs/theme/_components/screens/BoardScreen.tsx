"use client";

import type { JSX } from "react";
import { FilterIcon, MessageSquareIcon, PlusIcon } from "lucide-react";

import { IMAGES } from "@/constants/image.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Badge } from "@/components/ui/badge";
import { BreadcrumbModule } from "@/components/ui/breadcrumb-module";
import { Button } from "@/components/ui/button";
import {
    Kanban,
    KanbanCard,
    KanbanCards,
    KanbanColumn,
    KanbanColumnHeader,
} from "@/components/ui/kanban";
import { Progress } from "@/components/ui/progress";

type CardType = {
    title: string;
    tag: string;
    variant: "primary-light" | "secondary-light" | "warn-light";
    person: number;
    notes: number;
    progress?: number;
};

const CARDS: Record<string, CardType> = {
    blog: {
        title: "Add a blog to the website",
        tag: "Content",
        variant: "secondary-light",
        person: 4,
        notes: 1,
    },
    search: {
        title: "Search over every page",
        tag: "Build",
        variant: "primary-light",
        person: 3,
        notes: 3,
    },
    contrast: {
        title: "Check the contrast of the links",
        tag: "Soon due",
        variant: "warn-light",
        person: 1,
        notes: 0,
    },
    home: {
        title: "Build the home page",
        tag: "Build",
        variant: "primary-light",
        person: 3,
        notes: 4,
        progress: 70,
    },
    guide: {
        title: "Write the installation page",
        tag: "Content",
        variant: "secondary-light",
        person: 4,
        notes: 2,
        progress: 35,
    },
    setup: {
        title: "Add linen-ui to the project",
        tag: "Build",
        variant: "primary-light",
        person: 3,
        notes: 0,
    },
    theme: {
        title: "Pick the colors of the theme",
        tag: "Design",
        variant: "secondary-light",
        person: 1,
        notes: 5,
    },
};

const COLUMNS = [
    { value: "ideas", title: "Ideas" },
    { value: "doing", title: "In progress" },
    { value: "done", title: "Done" },
];

const TEAM = ["Theme Designer", "Page Builder", "Docs Writer"];

/** The picture of each person of the team, in the order of `TEAM`. */
const TEAM_IMAGES = [1, 3, 4];

/** Renders one task of the board. */
function BoardCard({ id }: { id: string }): JSX.Element {
    const { title, tag, variant, person, notes, progress } = CARDS[
        id
    ] as CardType;

    return (
        <KanbanCard value={id}>
            <Badge size="sm" variant={variant} className="w-fit">
                {tag}
            </Badge>
            <p className="text-sm font-semibold">{title}</p>
            {progress !== undefined && (
                <Progress
                    size="sm"
                    value={progress}
                    aria-label={`Progress of ${title}`}
                />
            )}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                    <MessageSquareIcon
                        className="size-3.5"
                        aria-label="Comments"
                    />
                    {notes}
                </span>
                <AvatarModule
                    name={TEAM[TEAM_IMAGES.indexOf(person)] ?? ""}
                    src={IMAGES.USER[person]}
                    size="xs"
                />
            </div>
        </KanbanCard>
    );
}

/** Renders a board with tasks that can be moved. */
export function BoardScreen(): JSX.Element {
    return (
        <div className="p-4 @xl:p-6">
            <BreadcrumbModule
                items={[
                    { label: "Docs", href: "/docs" },
                    { label: "Components", href: "/docs/components" },
                    { label: "Website board", current: true },
                ]}
            />
            <div className="mbs-3 mbe-4 flex flex-wrap items-center gap-2">
                <h3 className="me-auto text-lg leading-6 font-semibold">
                    Website board
                </h3>
                <div className="flex -space-x-2">
                    {TEAM.map((name, index) => (
                        <AvatarModule
                            key={name}
                            name={name}
                            src={IMAGES.USER[TEAM_IMAGES[index] ?? 0]}
                            size="sm"
                            className="ring-2 ring-background"
                        />
                    ))}
                </div>
                <Button variant="outline" size="sm">
                    <FilterIcon aria-hidden="true" />
                    Filter
                </Button>
                <Button size="sm">
                    <PlusIcon aria-hidden="true" />
                    Add a task
                </Button>
            </div>
            <Kanban
                label="Website board"
                defaultValues={{
                    ideas: ["blog", "search", "contrast"],
                    doing: ["home", "guide"],
                    done: ["setup", "theme"],
                }}
            >
                {COLUMNS.map(({ value, title }) => (
                    <KanbanColumn key={value} value={value} title={title}>
                        <KanbanColumnHeader />
                        <KanbanCards>
                            {(cards) =>
                                cards.map((id) => (
                                    <BoardCard key={id} id={id} />
                                ))
                            }
                        </KanbanCards>
                    </KanbanColumn>
                ))}
            </Kanban>
        </div>
    );
}
