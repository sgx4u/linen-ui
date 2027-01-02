import type { JSX } from "react";

import { Text } from "@/components/ui/text";

import { Panel, Plane, Scene } from "../frame";

const SAMPLES = [
    { variant: "display", text: "Build a page" },
    { variant: "title", text: "Pick a component" },
    { variant: "subtitle", text: "A short line below a heading" },
    { variant: "body", text: "The words people read the most." },
    { variant: "tag", text: "New" },
] as const;

export default function TextScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={2} pattern="lines">
            <Plane x={640} y={340} width={500} scale={2.1} rotate={4}>
                <Panel className="divide-y divide-border px-6 py-2">
                    {SAMPLES.map(({ variant, text }) => (
                        <div
                            key={variant}
                            className="flex items-baseline gap-4 py-3"
                        >
                            <Text
                                as="span"
                                color="muted"
                                className="w-18 shrink-0 font-mono text-xs"
                            >
                                {variant}
                            </Text>
                            <Text
                                variant={variant}
                                color={
                                    variant === "tag" ? "primary" : "default"
                                }
                            >
                                {text}
                            </Text>
                        </div>
                    ))}
                </Panel>
            </Plane>
        </Scene>
    );
}
