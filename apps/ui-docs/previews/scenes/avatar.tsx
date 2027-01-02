import type { JSX } from "react";
import { BotIcon, PaletteIcon, TerminalIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { nature, Plane, Scene } from "../frame";

const PEOPLE = [
    { name: "Page Builder", src: nature(89) },
    { name: "Code Reviewer" },
    { name: "Docs website", src: nature(102) },
    { name: "Theme Designer", src: nature(128) },
    { name: "SGX4U Agent", icon: <BotIcon />, color: "bg-primary" },
    { name: "Docs Writer", src: nature(149) },
    { name: "Test Runner", icon: <TerminalIcon />, color: "bg-tone-4" },
    { name: "Release Notes", src: nature(62) },
    { name: "Color Picker", icon: <PaletteIcon />, color: "bg-tone-8" },
    { name: "Library", src: nature(21) },
    { name: "Search Index" },
    { name: "Gallery", src: nature(26) },
    { name: "Page Editor", src: nature(111) },
] as const;

const MARKS = ["bg-success", "bg-warn", undefined] as const;

export default function AvatarScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={1} pattern="dots">
            <Plane x={600} y={338} rotate={-10} scale={3}>
                <div className="flex flex-col items-center gap-4">
                    {[0, 5, 9].map((start, row) => (
                        <div key={start} className="flex gap-4">
                            {Array.from({ length: 9 }, (_, index) => {
                                const person =
                                    PEOPLE[(start + index) % PEOPLE.length]!;
                                const mark =
                                    MARKS[(row + index) % MARKS.length];

                                return (
                                    <span key={index} className="relative flex">
                                        <Avatar size="lg" label={person.name}>
                                            {"src" in person && (
                                                <AvatarImage
                                                    src={person.src}
                                                    alt=""
                                                />
                                            )}
                                            <AvatarFallback
                                                colors={
                                                    "color" in person
                                                        ? [person.color]
                                                        : undefined
                                                }
                                            >
                                                {"icon" in person
                                                    ? person.icon
                                                    : person.name}
                                            </AvatarFallback>
                                        </Avatar>
                                        {mark && (
                                            <span
                                                className={`absolute end-0 bottom-0 size-3 rounded-full ring-2 ring-background ${mark}`}
                                            />
                                        )}
                                    </span>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </Plane>
        </Scene>
    );
}
