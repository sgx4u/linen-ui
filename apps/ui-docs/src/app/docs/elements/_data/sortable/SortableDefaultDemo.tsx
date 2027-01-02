"use client";

import { type JSX, useState } from "react";
import {
    BlocksIcon,
    BookOpenIcon,
    DownloadIcon,
    PaletteIcon,
    TerminalIcon,
} from "lucide-react";

import {
    Sortable,
    SortableHandle,
    SortableItem,
} from "@/components/ui/sortable";

const SECTIONS = {
    intro: { title: "Introduction", icon: BookOpenIcon },
    install: { title: "Installation", icon: DownloadIcon },
    components: { title: "Components", icon: BlocksIcon },
    styling: { title: "Styling", icon: PaletteIcon },
    commands: { title: "Commands", icon: TerminalIcon },
};

export function SortableDefaultDemo(): JSX.Element {
    const [order, setOrder] = useState<readonly string[]>(
        Object.keys(SECTIONS),
    );

    return (
        <div className="w-full max-w-sm space-y-3">
            <p className="text-sm font-semibold">Sections of this docs page</p>
            <Sortable
                label="Sections of this docs page"
                values={order}
                onValuesChange={setOrder}
            >
                {order.map((id) => {
                    const { title, icon: Icon } =
                        SECTIONS[id as keyof typeof SECTIONS];

                    return (
                        <SortableItem
                            key={id}
                            value={id}
                            className="flex items-center gap-2 border bg-card p-1.5 ps-3 text-sm"
                        >
                            <Icon
                                className="size-4 shrink-0 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 truncate">
                                {title}
                            </span>
                            <SortableHandle label={`Move ${title}`} />
                        </SortableItem>
                    );
                })}
            </Sortable>
        </div>
    );
}
