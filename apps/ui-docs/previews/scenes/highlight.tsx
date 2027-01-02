import type { JSX } from "react";
import { SearchIcon } from "lucide-react";

import { Highlight } from "@/components/ui/highlight";
import { Input } from "@/components/ui/input";

import { Panel, Plane, Scene } from "../frame";

const RESULTS = [
    { title: "Change the theme", text: "One theme file for every page." },
    { title: "Theme builder", text: "Pick the theme colors and corners." },
];

export default function HighlightScene(): JSX.Element {
    return (
        <Scene tone={6} toneEnd={8} pattern="dots">
            <Plane x={600} y={338} scale={2.4}>
                <Panel className="w-105 space-y-4">
                    <div className="flex items-center gap-3">
                        <SearchIcon className="size-5 shrink-0 text-muted-foreground" />
                        <Input
                            aria-label="Search the docs"
                            defaultValue="theme"
                        />
                    </div>
                    {RESULTS.map(({ title, text }) => (
                        <div key={title} className="border-t pbs-3">
                            <p className="text-lg font-semibold">
                                <Highlight text={title} query="theme" />
                            </p>
                            <p className="text-muted-foreground">
                                <Highlight text={text} query="theme" />
                            </p>
                        </div>
                    ))}
                </Panel>
            </Plane>
        </Scene>
    );
}
