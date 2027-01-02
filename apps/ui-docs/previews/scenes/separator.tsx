import type { JSX } from "react";
import { BlocksIcon, TerminalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { Panel, Plane, Scene } from "../frame";

export default function SeparatorScene(): JSX.Element {
    return (
        <Scene tone={9} toneEnd={3} pattern="lines">
            <Plane x={360} y={338} width={270} scale={2.05}>
                <Panel className="space-y-4">
                    <div>
                        <p className="font-semibold">Linen UI</p>
                        <p className="text-sm text-muted-foreground">
                            Yours to change.
                        </p>
                    </div>
                    <Separator />
                    <div className="flex h-5 items-center justify-between text-sm font-medium">
                        Components
                        <Separator orientation="vertical" decorative />
                        Styling
                        <Separator orientation="vertical" decorative />
                        Releases
                    </div>
                    <Separator variant="dashed" />
                    <Button className="w-full">
                        <TerminalIcon /> Install
                    </Button>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <Separator decorative className="w-auto flex-1" />
                        or
                        <Separator decorative className="w-auto flex-1" />
                    </div>
                    <Button variant="outline" className="w-full">
                        <BlocksIcon /> Browse
                    </Button>
                </Panel>
            </Plane>
            <Plane x={920} y={338} width={220} scale={2}>
                <Panel className="space-y-4 py-6 text-center text-sm font-medium">
                    <Separator />
                    <p>Solid</p>
                    <Separator variant="dashed" />
                    <p>Dashed</p>
                    <Separator variant="gradient" />
                    <p>Gradient</p>
                </Panel>
            </Plane>
        </Scene>
    );
}
