import type { JSX } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";

import { RadioGroup, RadioGroupCard } from "@/components/ui/radio-group";

import { Cursor, Panel, Plane, Scene } from "../frame";

const MODES = [
    { value: "light", name: "Light", icon: SunIcon },
    { value: "dark", name: "Dark", icon: MoonIcon },
    { value: "system", name: "System", icon: MonitorIcon },
];

export default function RadioGroupScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={4} pattern="lines">
            <Plane x={600} y={338} scale={2.6} tiltX={14}>
                <Panel className="w-96">
                    <RadioGroup
                        label="Appearance"
                        variant="card"
                        orientation="horizontal"
                        defaultValue="dark"
                        className="grid grid-cols-3"
                    >
                        {MODES.map(({ value, name, icon: Icon }) => (
                            <RadioGroupCard
                                key={value}
                                value={value}
                                className="flex-col gap-2 py-6"
                            >
                                <Icon className="size-6" />
                                {name}
                            </RadioGroupCard>
                        ))}
                    </RadioGroup>
                </Panel>
            </Plane>
            <Cursor x={620} y={425} />
        </Scene>
    );
}
