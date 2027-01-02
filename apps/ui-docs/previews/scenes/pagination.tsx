import type { JSX } from "react";
import { FileTextIcon } from "lucide-react";

import { PaginationModule } from "@/components/ui/pagination-module";

import { Cursor, Panel, Plane, Scene } from "../frame";

const PAGES = ["Installation", "Theme colors", "Dark mode", "Forms"];

export default function PaginationScene(): JSX.Element {
    return (
        <Scene tone={1} toneEnd={4} pattern="dots">
            <Plane x={600} y={170} scale={2.1} blur={1.5}>
                <Panel className="w-90 divide-y py-1">
                    {PAGES.map((name) => (
                        <p
                            key={name}
                            className="flex items-center gap-3 py-3 text-sm"
                        >
                            <FileTextIcon className="size-4 text-muted-foreground" />
                            {name}
                        </p>
                    ))}
                </Panel>
            </Plane>
            <Plane x={600} y={465} scale={2.75} rotate={-3}>
                <Panel className="px-4 py-3">
                    <PaginationModule count={20} defaultPage={8} />
                </Panel>
            </Plane>
            <Cursor x={1050} y={468} />
        </Scene>
    );
}
