import type { JSX } from "react";
import {
    ArrowUpIcon,
    BlocksIcon,
    BookOpenIcon,
    PaletteIcon,
} from "lucide-react";

import { Reveal } from "@/components/ui/reveal";

import { FLOAT_SHADOW, nature, Panel, Plane, Scene } from "../frame";

const CARDS = [
    { name: "Components", icon: BlocksIcon, picture: 118, shift: 0, shown: 1 },
    { name: "Themes", icon: PaletteIcon, picture: 2, shift: 60, shown: 0.7 },
    {
        name: "Guides",
        icon: BookOpenIcon,
        picture: 33,
        shift: 120,
        shown: 0.35,
    },
];

export default function RevealScene(): JSX.Element {
    return (
        <Scene tone={5} toneEnd={2} pattern="dots">
            <Plane x={600} y={110} scale={2.6}>
                <Reveal className="text-center">
                    <p className="text-xl font-semibold">
                        Pages that arrive softly
                    </p>
                </Reveal>
            </Plane>
            <Plane x={600} y={370} width={620} scale={1.75}>
                <Reveal stagger={120} className="grid grid-cols-3 gap-4">
                    {CARDS.map(
                        ({ name, icon: Icon, picture, shift, shown }) => (
                            <div
                                key={name}
                                style={{
                                    translate: `0 ${shift / 1.75}px`,
                                    opacity: shown,
                                }}
                            >
                                <Panel className="space-y-3 p-3">
                                    <img
                                        src={nature(picture)}
                                        alt=""
                                        className="h-28 w-full rounded-lg object-cover"
                                    />
                                    <p className="flex items-center gap-2 text-base font-medium">
                                        <Icon className="size-4" />
                                        {name}
                                    </p>
                                </Panel>
                                <span
                                    className={`mx-auto mt-3 grid size-9 place-items-center rounded-full border bg-card ${FLOAT_SHADOW}`}
                                >
                                    <ArrowUpIcon className="size-5" />
                                </span>
                            </div>
                        ),
                    )}
                </Reveal>
            </Plane>
        </Scene>
    );
}
