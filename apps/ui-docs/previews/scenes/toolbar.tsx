import type { JSX } from "react";
import {
    AlignCenterIcon,
    AlignLeftIcon,
    BoldIcon,
    ItalicIcon,
    Link2Icon,
    MinusIcon,
    PlusIcon,
    ScanIcon,
    UnderlineIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Toolbar, ToolbarSeparator } from "@/components/ui/toolbar";

import { Cursor, nature, Panel, Plane, Scene } from "../frame";

const MARKS = [
    { value: "Bold", icon: BoldIcon },
    { value: "Italic", icon: ItalicIcon },
    { value: "Underline", icon: UnderlineIcon },
];

const ALIGNMENTS = [
    { value: "Left", icon: AlignLeftIcon },
    { value: "Center", icon: AlignCenterIcon },
];

export default function ToolbarScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={6} pattern="dots">
            <Plane x={600} y={480} width={420} scale={1.9}>
                <Panel className="space-y-3 p-4">
                    <img
                        src={nature(1)}
                        alt=""
                        className="h-52 w-full rounded-lg object-cover"
                    />
                </Panel>
            </Plane>
            <Plane x={600} y={165} scale={2.5}>
                <Toolbar label="Text format" variant="floating">
                    {[MARKS, ALIGNMENTS].map((items, group) => (
                        <ToggleGroup
                            key={group}
                            multiple={group === 0}
                            label={group === 0 ? "Marks" : "Alignment"}
                            variant="ghost"
                            size="icon-sm"
                            defaultValue={[group === 0 ? "Bold" : "Left"]}
                        >
                            {items.map(({ value, icon: Icon }) => (
                                <ToggleGroupItem
                                    key={value}
                                    value={value}
                                    aria-label={value}
                                >
                                    <Icon className="size-4" />
                                </ToggleGroupItem>
                            ))}
                        </ToggleGroup>
                    ))}
                    <ToolbarSeparator />
                    <Button variant="ghost" size="sm">
                        <Link2Icon />
                        Link
                    </Button>
                    <ToolbarSeparator />
                    <Button size="sm">Publish</Button>
                </Toolbar>
            </Plane>
            <Plane x={600} y={575} scale={2.2}>
                <Toolbar label="Zoom" variant="floating" size="sm">
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Zoom out"
                    >
                        <MinusIcon />
                    </Button>
                    <span className="w-12 text-center text-sm font-medium tabular-nums">
                        100%
                    </span>
                    <Button variant="ghost" size="icon-sm" aria-label="Zoom in">
                        <PlusIcon />
                    </Button>
                    <ToolbarSeparator />
                    <Button variant="ghost" size="sm">
                        <ScanIcon />
                        Fit
                    </Button>
                </Toolbar>
            </Plane>
            <Cursor x={805} y={180} />
        </Scene>
    );
}
