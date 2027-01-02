import type { JSX } from "react";
import {
    AlignCenterIcon,
    AlignLeftIcon,
    AlignRightIcon,
    BoldIcon,
    ItalicIcon,
    StrikethroughIcon,
    UnderlineIcon,
} from "lucide-react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { Cursor, Panel, Plane, Scene } from "../frame";

const FORMATS = [
    { value: "Bold", icon: BoldIcon },
    { value: "Italic", icon: ItalicIcon },
    { value: "Underline", icon: UnderlineIcon },
    { value: "Strikethrough", icon: StrikethroughIcon },
];

const ALIGNMENTS = [
    { value: "Left", icon: AlignLeftIcon },
    { value: "Center", icon: AlignCenterIcon },
    { value: "Right", icon: AlignRightIcon },
];

export default function ToggleGroupScene(): JSX.Element {
    return (
        <Scene tone={8} toneEnd={1} pattern="lines">
            <Plane x={555} y={215} scale={3.3} rotate={4}>
                <Panel className="p-2">
                    <ToggleGroup
                        multiple
                        label="Text formatting"
                        defaultValue={["Bold", "Underline"]}
                    >
                        {FORMATS.map(({ value, icon: Icon }) => (
                            <ToggleGroupItem
                                key={value}
                                value={value}
                                aria-label={value}
                            >
                                <Icon className="size-4" />
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </Panel>
            </Plane>
            <Plane x={660} y={465} scale={2.7} rotate={4}>
                <Panel className="p-2">
                    <ToggleGroup
                        label="Topic"
                        options={["All", "Forms", "Layers", "Layout"]}
                        defaultValue={["Forms"]}
                    />
                </Panel>
            </Plane>
            <Plane x={1085} y={270} scale={2.4} rotate={4}>
                <Panel className="p-2">
                    <ToggleGroup
                        label="Alignment"
                        orientation="vertical"
                        defaultValue={["Center"]}
                    >
                        {ALIGNMENTS.map(({ value, icon: Icon }) => (
                            <ToggleGroupItem
                                key={value}
                                value={value}
                                aria-label={value}
                            >
                                <Icon className="size-4" />
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </Panel>
            </Plane>
            <Cursor x={650} y={254} />
        </Scene>
    );
}
