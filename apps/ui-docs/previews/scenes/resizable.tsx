import type { JSX } from "react";

import { Button } from "@/components/ui/button";
import {
    Resizable,
    ResizableHandle,
    ResizablePanel,
} from "@/components/ui/resizable";

import {
    AppWindow,
    Cursor,
    FLOAT_SHADOW,
    Live,
    nature,
    Plane,
    Scene,
} from "../frame";

/** The stripes of the room the page left. */
const STRIPES = {
    backgroundImage: "repeating-linear-gradient(135deg, var(--border) 0 1px, transparent 1px 10px)",
};

function Page(): JSX.Element {
    return (
        <Resizable size={64} min={30} max={80} className="h-80 w-150">
            <ResizablePanel>
                <div className="flex h-full flex-col">
                    <img
                        src={nature(56)}
                        alt=""
                        className="h-42 w-full object-cover"
                    />
                    <div className="flex flex-col items-start gap-3 p-4">
                        <div>
                            <p className="text-lg leading-6 font-semibold">
                                It fits every width
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Drag the line, and the page follows.
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Button>Get started</Button>
                            <Button variant="outline">Docs</Button>
                        </div>
                    </div>
                </div>
            </ResizablePanel>
            <ResizableHandle aria-label="Resize the page" />
            <ResizablePanel>
                <div
                    className="size-full bg-background-light"
                    style={STRIPES}
                />
            </ResizablePanel>
        </Resizable>
    );
}

export const live = { page: Page };

export const actions = [
    { type: "hover", target: "[aria-label='Resize the page']", live: "page" },
] as const;

export default function ResizableScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={9} pattern="grid">
            <Plane x={600} y={350} scale={1.75} rotate={-2}>
                <AppWindow>
                    <Live name="page" width={600} height={320} />
                </AppWindow>
            </Plane>
            <Plane x={950} y={245} scale={2.2} rotate={-2}>
                <span
                    className={`block rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground tabular-nums ${FLOAT_SHADOW}`}
                >
                    384 px
                </span>
            </Plane>
            <Cursor x={752} y={375} size={72} />
        </Scene>
    );
}
