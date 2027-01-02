import type { JSX } from "react";
import {
    CircleCheckIcon,
    FileCodeIcon,
    PackageIcon,
    TriangleAlertIcon,
} from "lucide-react";

import { AutoScroller } from "@/components/ui/auto-scroller";

import { AppWindow, Live, Plane, Scene } from "../frame";

const icons = {
    start: <PackageIcon className="text-tone-2-dark" />,
    page: <FileCodeIcon className="text-secondary-dark" />,
    done: <CircleCheckIcon className="text-success-dark" />,
    warn: <TriangleAlertIcon className="text-warn-dark" />,
};

const LINES: readonly (readonly [keyof typeof icons, string])[] = [
    ["start", "Installing the packages"],
    ["done", "Installed the packages"],
    ["done", "Checked the types"],
    ["page", "Built /docs/installation"],
    ["page", "Built /docs/commands"],
    ["page", "Built /docs/styling"],
    ["page", "Built /docs/elements/accordion"],
    ["page", "Built /docs/elements/button"],
    ["warn", "A picture has no alt text"],
    ["page", "Built /docs/elements/calendar"],
    ["page", "Built /docs/elements/chart"],
    ["page", "Built /docs/elements/dialog"],
    ["page", "Built /docs/elements/gallery"],
    ["page", "Built /docs/elements/select"],
    ["page", "Built /docs/elements/sidebar"],
    ["done", "Built every page"],
];

function Log(): JSX.Element {
    return (
        <div className="h-screen p-4">
            <AutoScroller label="Build log">
                <ol className="space-y-3 font-mono text-sm">
                    {LINES.map(([kind, text]) => (
                        <li
                            key={text}
                            className="flex items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0"
                        >
                            {icons[kind]}
                            {text}
                        </li>
                    ))}
                </ol>
            </AutoScroller>
        </div>
    );
}

export const live = { log: Log };

export const actions = [
    { type: "click", target: "[role=region]", live: "log" },
    { type: "press", target: "[role=region]", live: "log", value: "PageUp" },
    { type: "press", target: "[role=region]", live: "log", value: "Tab" },
    { type: "wait", value: "500" },
] as const;

export default function AutoScrollerScene(): JSX.Element {
    return (
        <Scene tone={5} toneEnd={10} pattern="lines">
            <Plane x={600} y={338} scale={1.75} rotate={6}>
                <AppWindow>
                    <Live name="log" width={600} height={320} />
                </AppWindow>
            </Plane>
        </Scene>
    );
}
