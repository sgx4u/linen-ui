import type { JSX } from "react";
import {
    AccessibilityIcon,
    BlocksIcon,
    BracesIcon,
    LanguagesIcon,
    MoonIcon,
    PaletteIcon,
    SmartphoneIcon,
    SparklesIcon,
} from "lucide-react";

import { Marquee } from "@/components/ui/marquee";

import { FLOAT_SHADOW, nature, Plane, Scene } from "../frame";

const CHIPS = [
    { name: "Your own theme", icon: PaletteIcon },
    { name: "Light and dark", icon: MoonIcon },
    { name: "Keyboard ready", icon: AccessibilityIcon },
    { name: "Typed", icon: BracesIcon },
    { name: "Right to left", icon: LanguagesIcon },
    { name: "Made for phones", icon: SmartphoneIcon },
    { name: "Modules", icon: BlocksIcon },
    { name: "Soft motion", icon: SparklesIcon },
];

function Chips({ from }: { from: number }): JSX.Element {
    return (
        <Marquee label="Features" className="w-200 scrollbar-none">
            {[...CHIPS.slice(from), ...CHIPS.slice(0, from)].map(
                ({ name, icon: Icon }) => (
                    <span
                        key={name}
                        className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 font-medium whitespace-nowrap"
                    >
                        <Icon className="size-4" />
                        {name}
                    </span>
                ),
            )}
        </Marquee>
    );
}

export default function MarqueeScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={2}>
            <Plane x={600} y={338} scale={2} rotate={-10}>
                <div className="flex flex-col gap-4">
                    <Chips from={0} />
                    <Marquee
                        label="Pictures"
                        gap="sm"
                        className="w-200 scrollbar-none"
                    >
                        {[5, 117, 124, 25, 46].map((number) => (
                            <img
                                key={number}
                                src={nature(number)}
                                alt=""
                                className={`h-32 w-52 rounded-xl object-cover ${FLOAT_SHADOW}`}
                            />
                        ))}
                    </Marquee>
                    <Chips from={4} />
                </div>
            </Plane>
        </Scene>
    );
}
