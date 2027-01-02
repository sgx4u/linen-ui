"use client";

import type { JSX } from "react";

import { URLS } from "@/constants/url.constant";

import { Image } from "@/components/ui/image";
import {
    Kanban,
    KanbanCard,
    KanbanCards,
    KanbanColumn,
    KanbanColumnHeader,
} from "@/components/ui/kanban";

const PICTURES: Record<string, { picture: number; title: string }> = {
    lake: { picture: 45, title: "Pier on a calm lake" },
    ridge: { picture: 11, title: "Mountain ridge at dusk" },
    fog: { picture: 10, title: "Fog over pines" },
    rose: { picture: 7, title: "Red rose" },
};

const COLUMNS = [
    { value: "choose", title: "To choose" },
    { value: "used", title: "On the website" },
];

export function KanbanPicturesDemo(): JSX.Element {
    return (
        <div className="w-full max-w-lg">
            <Kanban
                label="Pictures for the website"
                defaultValues={{
                    choose: ["lake", "fog"],
                    used: ["ridge", "rose"],
                }}
            >
                {COLUMNS.map(({ value, title }) => (
                    <KanbanColumn key={value} value={value} title={title}>
                        <KanbanColumnHeader />
                        <KanbanCards height={420}>
                            {(cards) =>
                                cards.map((id) => (
                                    <KanbanCard
                                        key={id}
                                        value={id}
                                        className="gap-1.5 p-3"
                                    >
                                        <Image
                                            src={`${URLS.IMAGE_URLS.NATURE}/${PICTURES[id]?.picture}.webp`}
                                            alt=""
                                            className="pointer-events-none aspect-video w-full rounded-[calc(var(--radius-md)/2)]"
                                        />
                                        <p>{PICTURES[id]?.title}</p>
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
