import type { JSX } from "react";
import {
    BoldIcon,
    HighlighterIcon,
    ItalicIcon,
    StrikethroughIcon,
    UnderlineIcon,
} from "lucide-react";

import { Text } from "@/components/ui/text";
import { TextFormat } from "@/components/ui/text-format";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { Cursor, nature, Panel, Plane, Scene } from "../frame";

const FORMATS = [
    { value: "Bold", icon: BoldIcon },
    { value: "Italic", icon: ItalicIcon },
    { value: "Underline", icon: UnderlineIcon },
    { value: "Strikethrough", icon: StrikethroughIcon },
    { value: "Highlight", icon: HighlighterIcon },
];

export default function TextFormatScene(): JSX.Element {
    return (
        <Scene tone={6} toneEnd={3} pattern="dots">
            <Plane x={600} y={352} width={480} scale={2.1} rotate={-3}>
                <Panel className="overflow-hidden p-0">
                    <img
                        src={nature(84)}
                        alt=""
                        className="h-32 w-full object-cover"
                    />
                    <div className="p-6 pt-10">
                        <Text className="text-2xl/10">
                            Pick a part, then{" "}
                            <TextFormat as="mark">
                                <TextFormat as="bold">make it yours</TextFormat>
                            </TextFormat>
                            . Change{" "}
                            <TextFormat as="emphasis">every</TextFormat> line.
                            The colors are{" "}
                            <TextFormat
                                as="delete"
                                className="text-danger-dark"
                            >
                                in many files
                            </TextFormat>{" "}
                            <TextFormat
                                as="insert"
                                className="text-success-dark"
                            >
                                in one file
                            </TextFormat>
                            .
                        </Text>
                    </div>
                </Panel>
            </Plane>
            <Plane x={800} y={318} scale={2.1} rotate={-3}>
                <Panel className="rounded-xl p-1">
                    <ToggleGroup
                        multiple
                        label="Format of the words"
                        variant="ghost"
                        defaultValue={["Bold", "Highlight"]}
                    >
                        {FORMATS.map(({ value, icon: Icon }) => (
                            <ToggleGroupItem
                                key={value}
                                value={value}
                                aria-label={value}
                            >
                                <Icon />
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </Panel>
            </Plane>
            <Cursor x={985} y={330} size={60} />
        </Scene>
    );
}
