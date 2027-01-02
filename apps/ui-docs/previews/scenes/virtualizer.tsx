import type { JSX } from "react";
import { useEffect, useRef } from "react";
import { FileCodeIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
    Virtualizer,
    type VirtualizerHandleType,
} from "@/components/ui/virtualizer";

import { Panel, Plane, Scene } from "../frame";

const NAMES = [
    "button",
    "calendar",
    "dialog",
    "input",
    "select",
    "slider",
    "tooltip",
];

/** An empty place for a row that is not drawn. */
function Ghost({ y, opacity }: { y: number; opacity: number }): JSX.Element {
    return (
        <Plane x={600} y={y} scale={1.8} opacity={opacity}>
            <div className="h-11 w-100 rounded-lg border border-dashed border-muted-dark" />
        </Plane>
    );
}

export default function VirtualizerScene(): JSX.Element {
    const list = useRef<VirtualizerHandleType>(null);

    useEffect(() => {
        list.current?.scrollToIndex(411);
    }, []);

    return (
        <Scene tone={1} toneEnd={5} pattern="grid">
            <Ghost y={28} opacity={0.5} />
            <Ghost y={108} opacity={1} />
            <Ghost y={568} opacity={1} />
            <Ghost y={648} opacity={0.5} />
            <Plane x={600} y={338} scale={2}>
                <Panel className="h-55 w-110 overflow-hidden p-0">
                    <Virtualizer
                        ref={list}
                        count={1000}
                        itemSize={44}
                        aria-label="Files"
                    >
                        {(index) => (
                            <div className="flex h-11 items-center gap-3 border-b px-4 text-sm">
                                <FileCodeIcon className="size-4 text-muted-foreground" />
                                <span className="flex-1 font-medium">
                                    {NAMES[index % NAMES.length]}.tsx
                                </span>
                                <Badge variant="muted-light">
                                    {index + 1} of 1000
                                </Badge>
                            </div>
                        )}
                    </Virtualizer>
                </Panel>
            </Plane>
        </Scene>
    );
}
