import type { JSX } from "react";
import { useState } from "react";
import { FileTextIcon, LinkIcon, RocketIcon } from "lucide-react";

import { Timer } from "@/components/ui/timer";

import { Panel, Plane, Scene } from "../frame";

const HOUR = 3_600_000;

/** A moment that far from now. The script stops the clock for a picture. */
function later(milliseconds: number): string {
    return new Date(Date.now() + milliseconds).toISOString();
}

export default function TimerScene(): JSX.Element {
    const [ends] = useState(() => ({
        release: later(62 * HOUR + 36 * 60_000 + 24_000),
        preview: later(31 * HOUR + 12 * 60_000 + 8_000),
        page: later(28 * 24 * HOUR + 5 * HOUR + 40 * 60_000 + 16_000),
    }));
    const rows = [
        {
            name: "Shared preview",
            icon: LinkIcon,
            endsAt: ends.preview,
            x: 370,
            rotate: -5,
        },
        {
            name: "Deleted page",
            icon: FileTextIcon,
            endsAt: ends.page,
            x: 830,
            rotate: 5,
        },
    ];

    return (
        <Scene photo={140} photoBlur={3}>
            <Plane x={600} y={262} scale={2.3}>
                <Panel className="flex w-110 flex-col items-center gap-3 px-8 py-6">
                    <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                        <RocketIcon className="size-4" />
                        Next release starts in
                    </p>
                    <Timer
                        endsAt={ends.release}
                        label="Next release starts in"
                        className="text-5xl font-bold whitespace-nowrap tabular-nums"
                    />
                </Panel>
            </Plane>
            {rows.map(({ name, icon: Icon, endsAt, x, rotate }) => (
                <Plane key={name} x={x} y={535} scale={1.8} rotate={rotate}>
                    <Panel className="flex w-56 items-center gap-3 p-3">
                        <span className="grid size-10 place-items-center rounded-lg bg-muted-accent">
                            <Icon className="size-5" />
                        </span>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                {name}
                            </p>
                            <Timer
                                endsAt={endsAt}
                                label={name}
                                className="font-semibold whitespace-nowrap tabular-nums"
                            />
                        </div>
                    </Panel>
                </Plane>
            ))}
        </Scene>
    );
}
