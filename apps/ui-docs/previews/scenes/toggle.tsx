import type { JSX } from "react";
import {
    BellIcon,
    BookmarkIcon,
    ContrastIcon,
    EyeIcon,
    Grid3x3Icon,
    HeartIcon,
    PinIcon,
    StarIcon,
    ZoomInIcon,
} from "lucide-react";

import { Toggle } from "@/components/ui/toggle";

import { Cursor, FLOAT_SHADOW, Panel, Plane, Scene } from "../frame";

const ITEMS = [
    { name: "Grid", icon: Grid3x3Icon, variant: "outline" },
    { name: "Pin", icon: PinIcon, variant: "primary-outline" },
    { name: "Like", icon: HeartIcon, variant: "danger-outline" },
    { name: "Save", icon: BookmarkIcon, variant: "success-outline" },
    { name: "Star", icon: StarIcon, variant: "warn-outline" },
    { name: "Gray", icon: ContrastIcon, variant: "outline" },
    { name: "Watch", icon: EyeIcon, variant: "secondary-outline" },
    { name: "Notify", icon: BellIcon, variant: "primary-light" },
    { name: "Zoom", icon: ZoomInIcon, variant: "muted-outline" },
] as const;

export default function ToggleScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={7}>
            <Plane x={600} y={338} rotate={-10} scale={2}>
                <div className="flex flex-col gap-4">
                    {[0, 1, 2, 3, 4, 5, 6].map((row) => (
                        <div
                            key={row}
                            className={
                                row % 2 === 0
                                    ? "flex gap-3"
                                    : "flex translate-x-14 gap-3"
                            }
                        >
                            {[...ITEMS, ...ITEMS]
                                .slice(row * 2, row * 2 + 8)
                                .map(({ name, icon: Icon, variant }, index) => (
                                    <Toggle
                                        key={index}
                                        variant={variant}
                                        size="md"
                                        defaultPressed={(row + index) % 3 === 0}
                                    >
                                        <Icon className="size-4" />
                                        {name}
                                    </Toggle>
                                ))}
                        </div>
                    ))}
                </div>
            </Plane>
            <Plane x={600} y={338} scale={3.4}>
                <Panel className="flex gap-3 p-4">
                    <Toggle variant="primary-outline" size="lg" defaultPressed>
                        <PinIcon className="size-4" />
                        Pinned
                    </Toggle>
                    <Toggle
                        variant="outline"
                        size="lg"
                        className={FLOAT_SHADOW}
                    >
                        <StarIcon className="size-4" />
                        Star
                    </Toggle>
                </Panel>
            </Plane>
            <Cursor x={764} y={374} size={64} />
        </Scene>
    );
}
