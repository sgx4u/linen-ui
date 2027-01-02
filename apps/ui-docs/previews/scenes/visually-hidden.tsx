import type { JSX } from "react";
import { DownloadIcon, HeartIcon, Trash2Icon, Volume2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { VisuallyHidden } from "@/components/ui/visually-hidden";

import { Panel, Plane, Scene } from "../frame";

const ACTIONS = [
    { words: "Save the page", icon: HeartIcon, x: 270 },
    { words: "Download the file", icon: DownloadIcon, x: 600 },
    { words: "Delete the draft", icon: Trash2Icon, x: 930 },
];

export default function VisuallyHiddenScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={8} pattern="dots">
            {ACTIONS.map(({ words, icon: Icon, x }) => (
                <Plane key={words} x={x} y={338} scale={2.1}>
                    <div className="flex flex-col items-center">
                        <Panel className="p-4">
                            <Button variant="outline" size="icon-xl">
                                <Icon />
                                {/* Shown here only, to picture what is read. */}
                                <span className="absolute inset-s-1/2 top-40 -translate-x-1/2">
                                    <VisuallyHidden className="not-sr-only flex items-center gap-1.5 rounded-full border border-dashed border-primary bg-card px-3 py-1.5 text-xs font-medium whitespace-nowrap">
                                        <Volume2Icon className="size-3.5 text-primary" />
                                        {words}
                                    </VisuallyHidden>
                                </span>
                            </Button>
                        </Panel>
                        <span className="h-14 w-0 border-s border-dashed border-primary" />
                        <span className="h-9" />
                    </div>
                </Plane>
            ))}
        </Scene>
    );
}
