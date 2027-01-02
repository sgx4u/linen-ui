import type { JSX } from "react";
import { ContrastIcon, DropletIcon, SunIcon } from "lucide-react";

import { Slider } from "@/components/ui/slider";

import { Cursor, nature, Panel, Plane, Scene } from "../frame";

const CONTROLS = [
    { name: "Brightness", icon: SunIcon, value: 72 },
    { name: "Contrast", icon: ContrastIcon, value: 46 },
    { name: "Blur", icon: DropletIcon, value: 18 },
];

export default function SliderScene(): JSX.Element {
    return (
        <Scene photo={77} photoBlur={3}>
            <Plane x={600} y={340} width={360} scale={2.25} rotate={7}>
                <Panel className="space-y-6 px-6 py-6">
                    {CONTROLS.map(({ name, icon: Icon, value }) => (
                        <div key={name} className="space-y-2">
                            <p className="flex items-center gap-2 text-sm font-medium">
                                <Icon className="size-4" />
                                <span className="flex-1">{name}</span>
                                <span className="text-muted-foreground tabular-nums">
                                    {value}%
                                </span>
                            </p>
                            <Slider
                                label={name}
                                labelHidden
                                defaultValue={value}
                            />
                        </div>
                    ))}
                </Panel>
            </Plane>
            <Cursor x={775} y={233} />
        </Scene>
    );
}
