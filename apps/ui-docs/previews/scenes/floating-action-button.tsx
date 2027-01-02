import type { JSX } from "react";
import { PlusIcon } from "lucide-react";

import { FloatingActionButton } from "@/components/ui/floating-action-button";
import { Image } from "@/components/ui/image";

import { Cursor, FLOAT_SHADOW, nature, Plane, Scene } from "../frame";

const PICTURES = [
    { name: "Meadow", picture: 9 },
    { name: "Sprout", picture: 40 },
    { name: "Roses", picture: 34 },
    { name: "Autumn path", picture: 58 },
];

export default function FloatingActionButtonScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={2} pattern="rings">
            <Plane x={590} y={348} scale={1.75} rotate={7}>
                {/* The transform keeps the button in this box. */}
                <div
                    className={`w-96 transform-gpu overflow-hidden rounded-2xl border bg-card ${FLOAT_SHADOW}`}
                >
                    <p className="border-b px-4 py-3 font-semibold">
                        Pictures of your page
                    </p>
                    <ul className="grid grid-cols-2 gap-3 p-4">
                        {PICTURES.map(({ name, picture }) => (
                            <li key={name}>
                                <Image
                                    src={nature(picture)}
                                    alt=""
                                    loading="eager"
                                    className="aspect-16/10 w-full rounded-lg"
                                />
                                <p className="mbs-1.5 text-sm">{name}</p>
                            </li>
                        ))}
                    </ul>
                    <FloatingActionButton
                        aria-label="Add a picture"
                        rootProps={{ className: "bottom-5" }}
                        className={`size-16 ${FLOAT_SHADOW}`}
                    >
                        <PlusIcon className="size-8" />
                    </FloatingActionButton>
                </div>
            </Plane>
            <Cursor x={832} y={592} size={68} />
        </Scene>
    );
}
