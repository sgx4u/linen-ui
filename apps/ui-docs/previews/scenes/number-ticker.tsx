import type { JSX } from "react";
import { FileTextIcon, GitPullRequestIcon, ListChecksIcon } from "lucide-react";

import { NumberTicker } from "@/components/ui/number-ticker";

import { Panel, Plane, Scene } from "../frame";

const SMALL = [
    { name: "Pages", value: 48, icon: FileTextIcon, x: 260 },
    { name: "Tasks done", value: 317, icon: ListChecksIcon, x: 600 },
    { name: "Reviews", value: 26, icon: GitPullRequestIcon, x: 940 },
];

export default function NumberTickerScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={8} pattern="rings">
            <Plane x={600} y={225} scale={2.6}>
                <Panel className="w-90 py-4 text-center">
                    <p className="text-sm text-muted-foreground">
                        Words in your docs
                    </p>
                    <NumberTicker
                        value={128_450}
                        className="text-7xl/tight font-semibold"
                    />
                </Panel>
            </Plane>
            {SMALL.map(({ name, value, icon: Icon, x }) => (
                <Plane key={name} x={x} y={530} scale={2}>
                    <Panel className="w-38 p-4">
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Icon className="size-4" />
                            {name}
                        </p>
                        <NumberTicker
                            value={value}
                            className="text-4xl/tight font-semibold"
                        />
                    </Panel>
                </Plane>
            ))}
        </Scene>
    );
}
