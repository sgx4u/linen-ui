import type { JSX } from "react";
import { cn } from "linen-ui";

import { Icon } from "@/components/ui/icon";

import { Cursor, FLOAT_SHADOW, Plane, Scene } from "../frame";

const NAMES = [
    "arrow-up",
    "chevron-right",
    "eye",
    "arrow-big-up",
    "check",
    "move-down-right",
    "chevrons-left",
    "arrow-down-left",
    "eye-off",
    "chevron-up",
    "arrow-right",
    "chevrons-down",
    "move-up-left",
] as const;

const ROWS = 5;
const COLUMNS = 11;

export default function IconScene(): JSX.Element {
    return (
        <Scene tone={5} toneEnd={10}>
            <Plane x={600} y={338} scale={1.75} rotate={10}>
                <div className="flex flex-col gap-3">
                    {Array.from({ length: ROWS }, (_, row) => (
                        <div
                            key={row}
                            className={cn(
                                "flex gap-3",
                                row % 2 === 1 && "ms-10",
                            )}
                        >
                            {Array.from({ length: COLUMNS }, (_, column) => (
                                <span
                                    key={column}
                                    className="grid size-18 place-items-center rounded-2xl border bg-card"
                                >
                                    <Icon
                                        name={
                                            NAMES[
                                                (row * 4 + column) %
                                                    NAMES.length
                                            ]!
                                        }
                                        className="size-8"
                                    />
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </Plane>
            <Plane x={600} y={338} scale={2.2}>
                <div
                    className={`flex w-48 flex-col items-center gap-3 rounded-3xl bg-primary p-6 text-primary-foreground ${FLOAT_SHADOW}`}
                >
                    <Icon
                        name="arrow-up-right"
                        className="size-20"
                        strokeWidth={1.75}
                    />
                    <p className="font-mono text-sm">arrow-up-right</p>
                </div>
            </Plane>
            <Cursor x={730} y={460} size={60} />
        </Scene>
    );
}
