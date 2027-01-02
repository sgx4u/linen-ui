import type { JSX } from "react";
import { ListFilterIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ClickAwayListener } from "@/components/ui/click-away-listener";

import { Cursor, Panel, Plane, Scene } from "../frame";

const GROUPS = ["Forms", "Navigation", "Overlays", "Pictures"];

export default function ClickAwayListenerScene(): JSX.Element {
    return (
        <Scene tone={6} toneEnd={9} pattern="dots">
            <Plane x={400} y={338} scale={2}>
                <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-primary p-6">
                    <Button variant="outline" aria-expanded>
                        <ListFilterIcon />
                        Filters
                        <Badge size="xs">2</Badge>
                    </Button>
                    <ClickAwayListener onClickAway={() => {}}>
                        <Panel className="flex w-52 flex-col gap-3 p-4">
                            {GROUPS.map((group, index) => (
                                <Checkbox
                                    key={group}
                                    label={group}
                                    defaultChecked={index % 2 === 0}
                                />
                            ))}
                        </Panel>
                    </ClickAwayListener>
                </div>
            </Plane>
            {/* The press outside, as rings around the tip of the pointer. */}
            {[190, 120, 56].map((size) => (
                <span
                    key={size}
                    className="absolute rounded-full border-4 border-primary"
                    style={{
                        width: size,
                        height: size,
                        left: 895 - size / 2,
                        top: 300 - size / 2,
                    }}
                />
            ))}
            <Cursor x={895} y={300} size={90} />
            <Plane x={920} y={470} scale={2}>
                <Badge size="lg">Click outside closes</Badge>
            </Plane>
        </Scene>
    );
}
