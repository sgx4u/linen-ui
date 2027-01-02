import type { JSX } from "react";
import { BookOpenIcon, HeartIcon, SquareCheckIcon } from "lucide-react";

import { Slot } from "@/components/ui/slot";

import { FLOAT_SHADOW, Plane, Scene } from "../frame";

const LOOK = `flex h-14 w-52 items-center justify-center gap-2 rounded-full bg-primary text-base font-medium text-primary-foreground ${FLOAT_SHADOW}`;

const TILES = [
    { tag: "<a>", x: 210 },
    { tag: "<button>", x: 600 },
    { tag: "<label>", x: 990 },
];

export default function SlotScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={8} pattern="grid">
            <svg
                viewBox="0 0 1200 675"
                className="absolute inset-0 fill-none stroke-muted-foreground"
                strokeWidth="3"
                strokeDasharray="9 9"
            >
                <path d="M600 200V390M600 200C600 310 210 280 210 390M600 200C600 310 990 280 990 390" />
            </svg>
            <Plane x={600} y={160} scale={2}>
                <div
                    className={`rounded-xl border border-dashed bg-card px-6 py-3 text-center font-mono ${FLOAT_SHADOW}`}
                >
                    <p className="text-lg font-semibold">{"<Slot>"}</p>
                    <p className="text-sm text-muted-foreground">one look</p>
                </div>
            </Plane>
            <Plane x={210} y={450} scale={1.6}>
                <Slot className={LOOK}>
                    <a href="#docs">
                        <BookOpenIcon className="size-5" /> Read the docs
                    </a>
                </Slot>
            </Plane>
            <Plane x={600} y={450} scale={1.6}>
                <Slot className={LOOK}>
                    <button type="button">
                        <HeartIcon className="size-5" /> Like it
                    </button>
                </Slot>
            </Plane>
            <Plane x={990} y={450} scale={1.6}>
                <Slot className={LOOK}>
                    <label>
                        <SquareCheckIcon className="size-5" /> Pick it
                    </label>
                </Slot>
            </Plane>
            {TILES.map(({ tag, x }) => (
                <Plane key={tag} x={x} y={555} scale={1.8}>
                    <code className="rounded-md border bg-card px-3 py-1 text-base">
                        {tag}
                    </code>
                </Plane>
            ))}
        </Scene>
    );
}
