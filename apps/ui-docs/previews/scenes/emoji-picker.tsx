import type { JSX } from "react";

import {
    EmojiPicker,
    EmojiPickerGroups,
    EmojiPickerList,
    EmojiPickerPreview,
    EmojiPickerSearch,
} from "@/components/ui/emoji-picker";
import { Toggle } from "@/components/ui/toggle";

import { Panel, Plane, Scene } from "../frame";

const REACTIONS = [
    { emoji: "🎉", count: 4, x: 175, y: 190, rotate: -10 },
    { emoji: "🚀", count: 2, x: 1005, y: 260, rotate: 8 },
    { emoji: "👀", count: 1, x: 200, y: 490, rotate: 7 },
    { emoji: "👍", count: 3, x: 1000, y: 510, rotate: -7 },
];

export const actions = [
    { type: "hover", target: "[role=gridcell] >> nth=10" },
] as const;

export default function EmojiPickerScene(): JSX.Element {
    return (
        <Scene tone={6} toneEnd={8} pattern="rings">
            <Plane x={595} y={340} scale={1.62}>
                <Panel className="p-3">
                    <EmojiPicker onSelect={() => undefined}>
                        <EmojiPickerSearch />
                        <EmojiPickerGroups />
                        <EmojiPickerList />
                        <EmojiPickerPreview />
                    </EmojiPicker>
                </Panel>
            </Plane>
            {REACTIONS.map(({ emoji, count, x, y, rotate }) => (
                <Plane key={emoji} x={x} y={y} scale={2.8} rotate={rotate}>
                    <Panel className="rounded-full p-1">
                        <Toggle
                            variant="outline"
                            size="sm"
                            className="rounded-full text-base"
                            defaultPressed={count > 2}
                        >
                            {emoji}
                            <span className="text-xs tabular-nums">
                                {count}
                            </span>
                        </Toggle>
                    </Panel>
                </Plane>
            ))}
        </Scene>
    );
}
