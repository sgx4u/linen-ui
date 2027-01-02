import type { JSX } from "react";
import {
    ComponentIcon,
    FileTextIcon,
    PaletteIcon,
    RocketIcon,
} from "lucide-react";

import { RelativeTime } from "@/components/ui/relative-time";

import { Cursor, Live, Panel, Plane, Scene } from "../frame";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const EVENTS = [
    { text: "Changed the colors", icon: PaletteIcon, passed: 20_000 },
    {
        text: "Added the Kanban board",
        icon: ComponentIcon,
        passed: 12 * MINUTE,
    },
    { text: "Rewrote the install page", icon: FileTextIcon, passed: 5 * HOUR },
    { text: "Released 1.0", icon: RocketIcon, passed: 72 * HOUR },
];

function Feed(): JSX.Element {
    const now = Date.now();

    return (
        <div className="p-10">
            <Panel className="w-120 divide-y divide-border py-2">
                {EVENTS.map(({ text, icon: Icon, passed }) => (
                    <div key={text} className="flex items-center gap-3 py-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-muted-accent">
                            <Icon className="size-5" />
                        </span>
                        <p className="flex-1 font-medium">{text}</p>
                        <RelativeTime
                            date={now - passed}
                            className="text-muted-foreground"
                        />
                    </div>
                ))}
            </Panel>
        </div>
    );
}

export const live = { feed: Feed };

export const actions = [
    { type: "hover", target: "time >> nth=1", live: "feed" },
    { type: "wait", value: "900" },
] as const;

export default function RelativeTimeScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={5} pattern="dots">
            <Plane x={600} y={345} scale={1.8}>
                <Live name="feed" width={560} height={390} />
            </Plane>
            <Cursor x={900} y={275} />
        </Scene>
    );
}
