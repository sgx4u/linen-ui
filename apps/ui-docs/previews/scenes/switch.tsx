import type { JSX } from "react";
import { BellIcon, MoonIcon, SparklesIcon } from "lucide-react";

import { Switch } from "@/components/ui/switch";

import { Cursor, Panel, Plane, Scene } from "../frame";

const SETTINGS = [
    { name: "Dark mode", icon: MoonIcon, on: true },
    { name: "Motion", icon: SparklesIcon, on: true },
    { name: "Release news", icon: BellIcon, on: false },
];

export default function SwitchScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={4} pattern="dots">
            <Plane x={600} y={338} width={270} scale={2.8} rotate={-11}>
                <Panel className="divide-y divide-border px-6 py-1">
                    {SETTINGS.map(({ name, icon: Icon, on }) => (
                        <div
                            key={name}
                            className="flex items-center gap-3 py-4 text-base font-semibold"
                        >
                            <Icon className="size-5 text-muted-foreground" />
                            <span className="flex-1">{name}</span>
                            <Switch
                                aria-label={name}
                                size="xl"
                                defaultChecked={on}
                                onText="On"
                                offText="Off"
                            />
                        </div>
                    ))}
                </Panel>
            </Plane>
            <Cursor x={915} y={500} />
        </Scene>
    );
}
