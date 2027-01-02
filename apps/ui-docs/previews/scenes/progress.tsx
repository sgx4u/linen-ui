import type { JSX } from "react";

import { Progress } from "@/components/ui/progress";

import { Panel, Plane, Scene } from "../frame";

const BARS = [
    { text: "Building the theme", value: 45, variant: "secondary" },
    { text: "All checks passed", value: 100, variant: "success" },
    { text: "Almost out of space", value: 82, variant: "warn" },
] as const;

export default function ProgressScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={4} pattern="lines">
            <Plane x={600} y={338} scale={1.8} tiltY={-18}>
                <Panel className="w-100 space-y-4 text-sm">
                    <div className="flex items-center gap-4">
                        <Progress
                            shape="ring"
                            size="lg"
                            value={72}
                            label="Publishing docs"
                            className="size-16 shrink-0"
                        />
                        <div className="flex-1">
                            <p className="font-medium">Publishing docs</p>
                            <p className="text-muted-foreground">72%</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <p className="flex justify-between font-medium">
                            <span>Adding Data Table…</span>
                            <span className="tabular-nums">12 of 20</span>
                        </p>
                        <Progress
                            value={12}
                            max={20}
                            size="lg"
                            fill="striped"
                            label="Adding components"
                        />
                    </div>
                    {BARS.map(({ text, value, variant }) => (
                        <div key={text} className="space-y-2">
                            <p>{text}</p>
                            <Progress
                                value={value}
                                variant={variant}
                                label={text}
                            />
                        </div>
                    ))}
                </Panel>
            </Plane>
        </Scene>
    );
}
