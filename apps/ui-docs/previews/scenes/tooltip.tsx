import type { JSX } from "react";
import { CopyIcon, PencilIcon, ShareIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

import { Cursor, Live, Plane, Scene } from "../frame";

const TOOLS = [
    { name: "Edit", icon: PencilIcon, text: "Edit this page" },
    { name: "Copy", icon: CopyIcon, text: "Make a copy" },
    { name: "Share", icon: ShareIcon, text: "Share with a link" },
    { name: "Delete", icon: Trash2Icon, text: "Delete this page" },
];

function Tools(): JSX.Element {
    return (
        <div className="flex justify-center pbs-20">
            <div className="flex gap-2 rounded-2xl border bg-card p-2 shadow-lg">
                {TOOLS.map(({ name, icon: Icon, text }) => (
                    <Tooltip key={name} openDelay={0}>
                        <TooltipTrigger>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label={name}
                            >
                                <Icon />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent variant="primary">
                            {text}
                        </TooltipContent>
                    </Tooltip>
                ))}
            </div>
        </div>
    );
}

export const live = { tools: Tools };

export const actions = [
    { type: "hover", target: "button >> nth=2", live: "tools" },
    { type: "wait", value: "400" },
] as const;

export default function TooltipScene(): JSX.Element {
    // The third button is 26 pixels right of the middle of the window.
    return (
        <Scene tone={3} toneEnd={10} pattern="rings">
            <Plane x={520} y={300} scale={3.6}>
                <Live name="tools" width={260} height={160} />
            </Plane>
            <Cursor x={640} y={422} size={64} />
        </Scene>
    );
}
