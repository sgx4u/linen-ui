import type { JSX } from "react";
import { PaletteIcon, TerminalIcon } from "lucide-react";
import { cn } from "linen-ui";

import { Grid } from "@/components/ui/grid";

import { FLOAT_SHADOW, nature, Plane, Scene } from "../frame";

const CELL = `rounded-xl ${FLOAT_SHADOW}`;

/** A cell of the wall: a picture, or what stands between the pictures. */
const CELLS = [
    { picture: 78, className: "col-span-2 row-span-2" },
    { picture: 28 },
    { picture: 133, className: "row-span-2" },
    { picture: 44 },
    { kind: "command" },
    { picture: 137 },
    { picture: 148, className: "col-span-2" },
    { picture: 84, className: "row-span-2" },
    { kind: "colors" },
    { picture: 88 },
    { picture: 56, className: "col-span-2" },
    { picture: 21 },
    { picture: 23 },
] as const;

export default function GridScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={1}>
            <Plane x={600} y={345} width={920} scale={1.5} rotate={-7}>
                <Grid columns="4" className="auto-rows-[7.5rem] grid-cols-5!">
                    {CELLS.map((cell, index) =>
                        "picture" in cell ? (
                            <img
                                key={index}
                                src={nature(cell.picture)}
                                alt=""
                                className={cn(
                                    "size-full min-h-0 object-cover",
                                    CELL,
                                    "className" in cell && cell.className,
                                )}
                            />
                        ) : cell.kind === "command" ? (
                            <div
                                key={index}
                                className={cn(
                                    "flex flex-col justify-between bg-primary p-4 text-primary-foreground",
                                    CELL,
                                )}
                            >
                                <TerminalIcon className="size-7" />
                                <span className="font-semibold">
                                    One command
                                </span>
                            </div>
                        ) : (
                            <div
                                key={index}
                                className={cn(
                                    "flex flex-col justify-between border bg-card p-4",
                                    CELL,
                                )}
                            >
                                <PaletteIcon className="size-7" />
                                <span className="flex gap-2">
                                    <span className="size-7 rounded-full bg-tone-1" />
                                    <span className="size-7 rounded-full bg-tone-6" />
                                    <span className="size-7 rounded-full bg-tone-8" />
                                </span>
                            </div>
                        ),
                    )}
                </Grid>
            </Plane>
        </Scene>
    );
}
