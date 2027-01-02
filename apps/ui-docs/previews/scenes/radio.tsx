import type { JSX } from "react";
import { FlaskConicalIcon, MoonStarIcon, ShieldCheckIcon } from "lucide-react";

import { Radio } from "@/components/ui/radio";

import { Cursor, Panel, Plane, Scene } from "../frame";

const CHANNELS = [
    { name: "Stable", text: "Tested and ready.", icon: ShieldCheckIcon },
    { name: "Beta", text: "New components, early.", icon: FlaskConicalIcon },
    { name: "Nightly", text: "New every day.", icon: MoonStarIcon },
];

export default function RadioScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={8} pattern="dots">
            <Plane x={600} y={338} scale={2.6} rotate={-10}>
                <Panel className="w-90 divide-y overflow-hidden p-0">
                    {CHANNELS.map(({ name, text, icon: Icon }) => (
                        <label
                            key={name}
                            className="flex items-center gap-4 p-4 has-checked:bg-muted-light"
                        >
                            <Radio
                                name="channel"
                                value={name}
                                size="xl"
                                defaultChecked={name === "Beta"}
                            />
                            <span className="flex-1 text-sm">
                                <span className="block text-base font-medium">
                                    {name}
                                </span>
                                {text}
                            </span>
                            <Icon className="size-5 text-muted-foreground" />
                        </label>
                    ))}
                </Panel>
            </Plane>
            <Cursor x={241} y={416} />
        </Scene>
    );
}
