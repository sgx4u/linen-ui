import type { JSX } from "react";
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

import { Cursor, Live, Plane, Scene } from "../frame";

const SECTIONS = [
    { title: "Introduction", icon: BookOpenIcon },
    { title: "Installation", icon: DownloadIcon },
    { title: "Components", icon: BlocksIcon },
    { title: "Styling", icon: PaletteIcon },
    { title: "Commands", icon: TerminalIcon },
];

function List(): JSX.Element {
    return (
        <div className="p-6">
            <Sortable
                label="Sections of this docs page"
                defaultValues={SECTIONS.map(({ title }) => title)}
                gap="lg"
            >
                {SECTIONS.map(({ title, icon: Icon }) => (
                    <SortableItem
                        key={title}
                        value={title}
                        className="flex items-center gap-3 border bg-card p-2 ps-4 text-base font-medium shadow-sm"
                    >
                        <Icon className="size-5 shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1">{title}</span>
                        <SortableHandle label={`Move ${title}`} />
                    </SortableItem>
                ))}
            </Sortable>
        </div>
    );
}

export const live = { list: List };

export const actions = [
    {
        type: "drag",
        target: "[aria-label='Move Styling']",
        live: "list",
        by: [70, -176],
    },
] as const;

export default function SortableScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={3} pattern="lines">
            <Plane x={575} y={345} scale={1.9}>
                <Live name="list" width={380} height={380} />
            </Plane>
            <Cursor x={930} y={270} />
        </Scene>
    );
}
